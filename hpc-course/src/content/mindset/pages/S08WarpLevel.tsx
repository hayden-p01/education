import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import '../mindset.css'

export default function S08WarpLevel() {
  return (
    <div className="mnd">
      <Refresher>
        <p>Page 05 showed that a warp issues one instruction for all lanes, and <Link to="/deep/mindset/05-lockstep-divergence#independent-thread-scheduling-and-why-syncwarp-exists">why <code>__syncwarp</code> exists</Link>. Page 06 covered <Link to="/deep/mindset/06-memory-spaces#registers-local-memory-and-spills">registers</Link>, the private storage that shuffles now read across. The reduction in <Link to="/deep/mindset/07-patterns">page 07</Link> used shuffles without explaining them. This page does.</p>
      </Refresher>
      <p>A thread's registers are private, but the <Term id="warp">warp</Term> can read across them. <strong><Term id="warp-shuffle">Shuffles</Term></strong> let a lane read another lane's register in the same instruction. <strong>Votes</strong> collapse a per-lane predicate into one warp-wide answer. Both avoid shared memory, avoid barriers, and take a few cycles.</p>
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
      <p>The <Term id="cooperative-groups"><code>cooperative_groups</code></Term> library wraps these scopes as objects: <code>this_thread_block()</code>, <code>tiled_partition&lt;32&gt;(block)</code> for a warp, or <code>tiled_partition&lt;8&gt;</code> for a sub-warp tile. Each group has <code>.sync()</code>, <code>.shfl_down(v, d)</code>, <code>.thread_rank()</code>, and library collectives such as <code>cg::reduce(group, v, cg::plus&lt;float&gt;())</code>. The group carries the mask for you, so code reads as "synchronize this group" rather than passing <code>0xffffffff</code> around, and a helper that takes a group argument works unchanged at warp, sub-warp or block scope. The cost is nothing at run time. It is the same mental model with fewer ways to name the wrong lanes.</p>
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
      <GoesWrong title="An early return before a full-mask shuffle"
        symptom={<>A block-sum kernel is right when <code>n</code> is a multiple of the block size and wrong, or hangs, only in the last block. Different runs give different sums for that block.</>}
        cause={<>The kernel starts with <code>if (i &gt;= n) return;</code> and then calls <code>__shfl_down_sync(0xffffffffu, v, 16)</code>. The mask names all 32 lanes, but some have already exited. The CUDA guide makes the result undefined unless every non-exited thread named in the mask runs the same call with the same mask.</>}
        fix={<>Do not return early. Load <code>v = (i &lt; n) ? in[i] : 0.0f</code> so every lane reaches the shuffle and contributes the identity value, and guard only the final store. If lanes must really drop out, build the mask from a ballot taken before the branch.</>} />
      <GoesWrong title="Deriving the mask from __activemask"
        symptom={<>A warp reduction inside an <code>if</code> returns partial sums that change with unrelated code edits or compiler flags. It looks fine on Pascal and breaks on Volta or newer.</>}
        cause={<><code>__activemask()</code> only reports which lanes happen to be converged at that instant. The programming model does not promise that the lanes inside the branch reach it together, so the mask can miss lanes that belong to the group.</>}
        fix={<>Compute the participant mask with <code>__ballot_sync(0xffffffffu, pred)</code> before the branch, and pass that mask to the shuffles inside it. NVIDIA's warp-primitives post walks through this exact bug.</>} />
      <H3>Tensor Cores make you think in warps</H3>
      <p>Matrix instructions are the clearest case of "the warp is the unit". A <Term id="tensor-core">Tensor Core</Term> multiply-accumulate such as <code>mma.sync.m16n8k16</code> (and the WMMA API built on it) is issued by <em>all 32 lanes together</em>: the 16×16 A fragment, the B fragment and the accumulator are spread across the lanes' registers in a fixed layout, and no single thread holds a full tile. On Hopper, <code>wgmma</code> goes one level up: a <strong>warpgroup</strong> of 4 warps (128 threads) issues one asynchronous MMA that reads operands from shared memory. So writing Tensor Core code means deciding which warp owns which output tile, how the tile is staged to feed the MMA, and when warps wait for each other, exactly the three decisions at warp and warpgroup scope. It is also the reason Triton exists: <code>tl.dot</code> hides those layouts.</p>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>Wrong or partial masks in <code>*_sync</code> calls are the most common source of hangs and garbage in warp code. In doubt, use the full mask and make sure all 32 lanes reach the call (compute the predicate, do not skip the call).</li>
          <li>Shuffles work on 32-bit values. For <code>double</code> or 64-bit values the intrinsic handles the pair, for larger structs shuffle each 32-bit field.</li>
          <li>Warp size is 32 on NVIDIA. Code that hard-codes it breaks on AMD (64 lanes on CDNA). Use <code>warpSize</code> where portability matters.</li>
        </ul>
      </Note>
      <InTheWild title="CUB hides the shuffles behind a type">
        <p>NVIDIA's CUB library (part of CCCL) ships <code>cub::WarpReduce&lt;T, LOGICAL_WARP_THREADS&gt;</code> and <code>cub::WarpScan</code>. The template argument is the number of lanes in a logical warp, between 1 and 32 and fixed at compile time. For a power of two, the warp splits into independent sub-warps and the implementation uses shuffles. For other sizes it falls back to shared memory. This is the page's scan and reduction, written once and tested for you.</p>
      </InTheWild>
      <InPractice>
        <p>Reach for a warp primitive when 32 lanes need to combine values and no other warp is involved: a row sum for one row per warp, a compaction counter, a leader election. It costs registers and a few cycles, with no shared memory and no barrier. Prefer <code>cub::WarpReduce</code> or <code>cg::reduce</code> to hand-written shuffle loops, and never pass a mask you did not compute from program logic.</p>
      </InPractice>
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
      <FurtherReading items={[
        { title: 'Using CUDA Warp-Level Primitives (NVIDIA Technical Blog)', href: 'https://developer.nvidia.com/blog/using-cuda-warp-level-primitives/', why: 'Explains the mask argument and the __activemask trap, with before and after code.' },
        { title: 'CUDA C++ Programming Guide', href: 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html', why: 'The reference for shuffle, vote and cooperative groups semantics. Search for "warp shuffle functions".' },
      ]} />
    </div>
  )
}
