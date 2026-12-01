import { Check, Checks, Code, H3, Note, Table, TryIt, Walk } from '../../../components'
import '../mindset.css'

export default function S08WarpLevel() {
  return (
    <div className="mnd">
      <p>A thread's registers are private, but the warp can read across them. <strong>Shuffles</strong> let a lane read another lane's register in the same instruction. <strong>Votes</strong> collapse a per-lane predicate into one warp-wide answer. Both avoid shared memory, avoid barriers, and take a few cycles.</p>
      <Table>
        <thead>
          <tr><th>Intrinsic</th><th>What lane <code>i</code> gets</th><th>Typical use</th></tr>
        </thead>
        <tbody>
          <tr><td><code>__shfl_sync(m, v, src)</code></td><td><code>v</code> from lane <code>src</code></td><td>Broadcast from one lane</td></tr>
          <tr><td><code>__shfl_up_sync(m, v, d)</code></td><td><code>v</code> from lane <code>i − d</code> (own value if out of range)</td><td>Prefix scan</td></tr>
          <tr><td><code>__shfl_down_sync(m, v, d)</code></td><td><code>v</code> from lane <code>i + d</code> (own value if out of range)</td><td>Reduction to lane 0</td></tr>
          <tr><td><code>__shfl_xor_sync(m, v, mask)</code></td><td><code>v</code> from lane <code>i ^ mask</code></td><td>All-reduce butterfly</td></tr>
          <tr><td><code>__ballot_sync(m, pred)</code></td><td>32-bit mask, bit <code>j</code> = lane <code>j</code>'s predicate</td><td>Compaction, counting, leader election</td></tr>
          <tr><td><code>__any_sync / __all_sync(m, pred)</code></td><td>True if any / all lanes' predicate holds</td><td>Early exit when the whole warp is done</td></tr>
          <tr><td><code>__match_any_sync(m, v)</code></td><td>Mask of lanes holding the same value as lane <code>i</code></td><td>Grouping, histogram conflict handling</td></tr>
        </tbody>
      </Table>
      <p>Two builders from these: a <strong>warp-wide inclusive scan</strong> (prefix sum) with <code>__shfl_up_sync</code>, and <strong>warp-aggregated atomics</strong> with <code>__ballot_sync</code>. The second is the key to stream compaction (keep the elements that pass a test, packed into an output array). Instead of 32 lanes each doing an atomic on the same counter, one lane does a single atomic for the whole warp, and every lane derives its own slot from the ballot mask.</p>
      <Code lang="cpp" file="warp_tools.cu">{String.raw`
__device__ __forceinline__ float warp_inclusive_scan(float v) {
    int lane = threadIdx.x & 31;
    for (int off = 1; off < 32; off <<= 1) {
        float up = __shfl_up_sync(0xffffffffu, v, off);   // value from lane - off
        if (lane >= off) v += up;                          // lanes below \`off\` keep their value
    }
    return v;                                              // lane i holds v[0] + ... + v[i]
}

// Stream compaction: keep in[i] > 0. Order across warps is not preserved.
// blockDim.x must be a multiple of 32. Zero *count before launching.
__global__ void filter_positive(const float* __restrict__ in, float* __restrict__ out,
                                int* __restrict__ count, size_t n) {
    size_t i = (size_t)blockIdx.x * blockDim.x + threadIdx.x;
    int lane = threadIdx.x & 31;
    bool keep = (i < n) && (in[i] > 0.0f);                 // do NOT return early: every lane must vote

    unsigned mask = __ballot_sync(0xffffffffu, keep);      // bit j set if lane j keeps its element
    if (mask != 0u) {                                      // warp-uniform: same mask in all lanes
        int leader = __ffs(mask) - 1;                      // lowest lane that keeps something
        int base = 0;
        if (lane == leader) base = atomicAdd(count, __popc(mask));   // one atomic per warp
        base = __shfl_sync(0xffffffffu, base, leader);     // broadcast the reserved start slot
        if (keep) {
            int rank = __popc(mask & ((1u << lane) - 1u)); // kept lanes below me
            out[base + rank] = in[i];
        }
    }
}
`}</Code>
      <Walk>
        <Walk.Step><strong>Scan.</strong> After step <code>off = 1</code> each lane holds a sum of 2 values, after <code>off = 2</code> a sum of up to 4, and so on. Five steps cover all 32 lanes. This is a Hillis-Steele scan, which does more additions than a work-optimal scan but needs only 5 steps, a good trade inside one warp.</Walk.Step>
        <Walk.Step><strong>Vote.</strong> <code>__ballot_sync</code> gives every lane the same 32-bit mask. <code>__popc</code> counts set bits, <code>__ffs</code> finds the lowest one (1-based, hence the <code>- 1</code>).</Walk.Step>
        <Walk.Step><strong>Reserve, then broadcast.</strong> The leader bumps the global counter by the number of kept elements in the warp and gets the start slot. A shuffle sends it to the others.</Walk.Step>
        <Walk.Step><strong>Rank.</strong> Each kept lane's offset is the number of kept lanes with a smaller lane id: mask off the bits at or above its own position and count the rest. <code>(1u &lt;&lt; lane) - 1</code> is valid for lane 0 to 31.</Walk.Step>
      </Walk>
      <H3>Cooperative groups, in one paragraph</H3>
      <p>The <code>cooperative_groups</code> library wraps these scopes as objects: <code>this_thread_block()</code>, <code>tiled_partition&lt;32&gt;(block)</code> for a warp, or <code>tiled_partition&lt;8&gt;</code> for a sub-warp tile. Each group has <code>.sync()</code>, <code>.shfl_down(v, d)</code>, <code>.thread_rank()</code>, and library collectives such as <code>cg::reduce(group, v, cg::plus&lt;float&gt;())</code>. The group carries the mask for you, so code reads as "synchronize this group" rather than passing <code>0xffffffff</code> around, and a helper that takes a group argument works unchanged at warp, sub-warp or block scope. The cost is nothing at run time. It is the same mental model with fewer ways to name the wrong lanes.</p>
      <Code lang="cpp" file="cg_reduce.cu">{String.raw`
#include <cooperative_groups.h>
#include <cooperative_groups/reduce.h>
namespace cg = cooperative_groups;

// One warp per block (blockDim.x == 32); writes one sum per block.
__global__ void warp_sum_cg(const float* __restrict__ in, float* __restrict__ out) {
    cg::thread_block block = cg::this_thread_block();
    cg::thread_block_tile<32> warp = cg::tiled_partition<32>(block);
    float v = in[blockIdx.x * 32 + warp.thread_rank()];
    float s = cg::reduce(warp, v, cg::plus<float>());      // all lanes receive the sum
    if (warp.thread_rank() == 0) out[blockIdx.x] = s;
}
`}</Code>
      <H3>Tensor Cores make you think in warps</H3>
      <p>Matrix instructions are the clearest case of "the warp is the unit". A Tensor Core multiply-accumulate such as <code>mma.sync.m16n8k16</code> (and the WMMA API built on it) is issued by <em>all 32 lanes together</em>: the 16×16 A fragment, the B fragment and the accumulator are spread across the lanes' registers in a fixed layout, and no single thread holds a full tile. On Hopper, <code>wgmma</code> goes one level up: a <strong>warpgroup</strong> of 4 warps (128 threads) issues one asynchronous MMA that reads operands from shared memory. So writing Tensor Core code means deciding which warp owns which output tile, how the tile is staged to feed the MMA, and when warps wait for each other, exactly the three decisions at warp and warpgroup scope. It is also the reason Triton exists: <code>tl.dot</code> hides those layouts.</p>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>Wrong or partial masks in <code>*_sync</code> calls are the most common source of hangs and garbage in warp code. In doubt, use the full mask and make sure all 32 lanes reach the call (compute the predicate, do not skip the call).</li>
          <li>Shuffles work on 32-bit values. For <code>double</code> or 64-bit values the intrinsic handles the pair, for larger structs shuffle each 32-bit field.</li>
          <li>Warp size is 32 on NVIDIA. Code that hard-codes it breaks on AMD (64 lanes on CDNA). Use <code>warpSize</code> where portability matters.</li>
        </ul>
      </Note>
      <Checks>
        <Check q={<>A warp's lanes hold 1, 2, 3, ..., 32. After <code>warp_inclusive_scan</code>, what does lane 5 hold? Lane 31?</>}>
            <p>Lane 5 holds 1 + 2 + 3 + 4 + 5 + 6 = 21. Lane 31 holds 1 + ... + 32 = 528.</p>
        </Check>
        <Check q={<>In <code>filter_positive</code>, lanes 2, 3 and 9 keep their element and <code>base</code> is 100. Where does lane 9 write?</>}>
            <p><code>mask</code> has bits 2, 3, 9 set. <code>mask &amp; ((1u &lt;&lt; 9) - 1)</code> keeps bits 2 and 3, so <code>rank</code> = 2 and lane 9 writes <code>out[102]</code>.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>Extend <code>warp_inclusive_scan</code> into a block-wide scan: scan each warp, write each warp's total to shared memory, scan those totals in warp 0, then add the preceding warps' total back.</li>
        <li>Use <code>__match_any_sync</code> to build a histogram kernel in which lanes holding the same bin value add once for the whole group.</li>
      </TryIt>
    </div>
  )
}
