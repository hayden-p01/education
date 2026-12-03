import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, InPractice, Note, RawSvg, Refresher, Term, TryIt, Walk } from '../../../components'
import { ReductionTree } from '../widgets/ReductionTree'
import '../mindset.css'

export default function S07Patterns() {
  return (
    <div className="mnd">
      <Refresher>
        <p>These patterns use everything before them: the <Link to="/deep/mindset/04-index-math#the-formulas">index formulas</Link>, the <Link to="/deep/mindset/03-hierarchy">scope ladder</Link>, <Link to="/deep/mindset/05-lockstep-divergence#what-is-cheap-and-what-is-not">warp-uniform control flow</Link> and the <Link to="/deep/mindset/06-memory-spaces#shared-memory-32-banks-and-conflicts">sector and bank rules</Link>. Module 06 has the <Link to="/course/06-cuda#the-memory-rules-that-matter">memory rules</Link> in outline.</p>
      </Refresher>
      <p>All listings assume the <code>CUDA_CHECK</code> macro from section 4 and compile with <code>nvcc -O3 -std=c++17</code>. Block sizes are multiples of 32. Where a kernel needs a power of two or a multiple of 32, the text says so.</p>
      <H3>7a. Map (elementwise)</H3>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>One thread per element, or per 4 elements with <code>float4</code>. A grid-stride loop keeps the launch size fixed.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>None. Global to register to global. Each byte is touched once.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p>None. Threads never read each other's outputs.</p>
        </div>
      </div>
      <p>SAXPY (<code>y = a·x + y</code>) reads 8 bytes and writes 4 per element for 2 FLOPs, so its arithmetic intensity is 1/6 FLOP per byte. For 100 million elements that is 1.2 GB of traffic, which at 3.35 TB/s takes at least 1.2e9 / 3.35e12 ≈ 358 µs, no matter how clever the arithmetic. The only goals are to keep every load coalesced and to have enough bytes in flight. Vectorized loads help the second goal: one <code>float4</code> load moves 16 bytes per thread, so fewer threads and fewer instructions are needed to hit the same bandwidth.</p>
      <Code lang="cpp" file="saxpy.cu">{String.raw`
#include <cuda_runtime.h>
#include <algorithm>

// Scalar version with a grid-stride loop.
__global__ void saxpy(size_t n, float a, const float* __restrict__ x, float* __restrict__ y) {
    size_t stride = (size_t)gridDim.x * blockDim.x;
    for (size_t i = (size_t)blockIdx.x * blockDim.x + threadIdx.x; i < n; i += stride)
        y[i] = a * x[i] + y[i];
}

// Vectorized version: each thread moves 16 bytes per access.
// x and y must be 16-byte aligned (cudaMalloc returns 256-byte aligned pointers;
// slices like x + 1 are not aligned and need the scalar kernel).
__global__ void saxpy_vec4(size_t n, float a, const float* __restrict__ x, float* __restrict__ y) {
    const float4* x4 = reinterpret_cast<const float4*>(x);
    float4*       y4 = reinterpret_cast<float4*>(y);
    size_t n4     = n / 4;                                   // full float4 groups
    size_t stride = (size_t)gridDim.x * blockDim.x;
    size_t tid    = (size_t)blockIdx.x * blockDim.x + threadIdx.x;

    for (size_t i = tid; i < n4; i += stride) {
        float4 xv = x4[i];
        float4 yv = y4[i];
        yv.x = a * xv.x + yv.x;
        yv.y = a * xv.y + yv.y;
        yv.z = a * xv.z + yv.z;
        yv.w = a * xv.w + yv.w;
        y4[i] = yv;
    }
    // Tail: the last n % 4 elements (at most 3).
    for (size_t i = n4 * 4 + tid; i < n; i += stride)
        y[i] = a * x[i] + y[i];
}

void launch_saxpy_vec4(size_t n, float a, const float* d_x, float* d_y) {
    int dev = 0, sms = 0;
    CUDA_CHECK(cudaGetDevice(&dev));
    CUDA_CHECK(cudaDeviceGetAttribute(&sms, cudaDevAttrMultiProcessorCount, dev));
    const int block = 256;
    size_t work_items = (n / 4 + block - 1) / block;                 // blocks for one pass
    int grid = (int)std::max<size_t>(1, std::min<size_t>(work_items, (size_t)sms * 8));
    saxpy_vec4<<<grid, block>>>(n, a, d_x, d_y);
    CUDA_CHECK(cudaGetLastError());
}
`}</Code>
      <Walk>
        <Walk.Step><code>stride</code> is the total number of launched threads. Thread <code>t</code> handles <code>t, t + stride, ...</code>, so a warp reads 32 consecutive elements on every iteration (section 4).</Walk.Step>
        <Walk.Step>The vector kernel reinterprets the arrays as <code>float4</code>. Index <code>i</code> now covers floats <code>4i .. 4i+3</code>, so the loop bound is <code>n / 4</code> and the leftover <code>n % 4</code> floats need the tail loop.</Walk.Step>
        <Walk.Step>The launch caps the grid at 8 blocks per SM. A few waves of blocks is enough because each thread loops; more blocks only add scheduling overhead.</Walk.Step>
      </Walk>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>Casting an unaligned pointer to <code>float4*</code> is undefined behaviour and faults with "misaligned address". Check <code>(uintptr_t)x % 16 == 0</code> or fall back to scalar.</li>
          <li>Without <code>__restrict__</code> the compiler must assume <code>x</code> and <code>y</code> may overlap and loses some load scheduling freedom.</li>
          <li><code>int</code> loop counters overflow at 2³¹ elements. Use <code>size_t</code> throughout.</li>
        </ul>
      </Note>
      <H3>7b. Reduction</H3>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>Each thread first sums a strided slice of the input into one register. Each <em>block</em> owns one partial sum. The grid owns the final scalar.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>Registers within a thread, then shuffles inside a warp, then one shared-memory slot per warp.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p>Warp scope with shuffles, block scope with <code>__syncthreads</code>, grid scope with <code>atomicAdd</code> or a second kernel.</p>
        </div>
      </div>
      <p>A sum has a dependency chain, so the work must be arranged as a <Term id="tree-reduction">tree</Term>. Each level combines pairs and halves the number of live values. The animation shows the two ways to build that tree inside one warp. In the <strong>shared-memory tree</strong>, threads below the current stride add their partner's slot and the rest sit idle. In the <strong>shuffle tree</strong> (<Term id="warp-shuffle">warp shuffle</Term>), every lane runs the same <code>v += __shfl_down_sync(mask, v, offset)</code> and only the low lanes hold meaningful values.</p>
      <ReductionTree />
      <p>Real kernels use blocks of 256 or 512 threads, so there are more steps, but the shape is the same. The cleanest structure follows the hierarchy exactly: reduce inside each warp with shuffles, let lane 0 of each warp write one value to shared memory, and have the first warp reduce those. Version 1 below is the textbook shared-memory tree. Version 2 is what you should write.</p>
      <Code lang="cpp" file="reduce_smem.cu">{String.raw`
// Version 1: shared-memory tree. blockDim.x must be a power of two.
// Launch: reduce_smem<<<grid, block, block * sizeof(float)>>>(in, out, n)  with *out zeroed first.
__global__ void reduce_smem(const float* __restrict__ in, float* __restrict__ out, size_t n) {
    extern __shared__ float s[];
    unsigned tid = threadIdx.x;

    // Each thread accumulates a grid-stride slice into a register.
    float v = 0.0f;
    size_t stride = (size_t)gridDim.x * blockDim.x;
    for (size_t i = (size_t)blockIdx.x * blockDim.x + tid; i < n; i += stride) v += in[i];

    s[tid] = v;
    __syncthreads();                              // every slot written before anyone reads

    for (unsigned half = blockDim.x / 2; half > 0; half >>= 1) {
        if (tid < half) s[tid] += s[tid + half];  // only the low half works
        __syncthreads();                          // OUTSIDE the if: every thread must reach it
    }
    if (tid == 0) atomicAdd(out, s[0]);           // grid scope: one atomic per block
}
`}</Code>
      <Code lang="cpp" file="reduce_shfl.cu">{String.raw`
// Version 2: warp shuffles + one shared slot per warp.
// blockDim.x must be a multiple of 32 and at most 1024.
// Final = true : atomicAdd the block's sum into *out  (out zeroed first, order of adds varies)
// Final = false: store the block's sum to out[blockIdx.x] (deterministic, needs a second pass)
__device__ __forceinline__ float warp_sum(float v) {
    for (int off = 16; off > 0; off >>= 1)
        v += __shfl_down_sync(0xffffffffu, v, off);   // lane i adds lane i+off
    return v;                                          // lane 0 holds the warp's total
}

template <bool Final>
__global__ void reduce_shfl(const float* __restrict__ in, float* __restrict__ out, size_t n) {
    __shared__ float partial[32];                      // at most 1024 / 32 warps
    unsigned tid = threadIdx.x, lane = tid & 31, warp = tid >> 5;

    float v = 0.0f;
    size_t stride = (size_t)gridDim.x * blockDim.x;
    for (size_t i = (size_t)blockIdx.x * blockDim.x + tid; i < n; i += stride) v += in[i];

    v = warp_sum(v);                                   // warp scope: no barrier needed
    if (lane == 0) partial[warp] = v;
    __syncthreads();                                   // block scope: all warps have written

    if (warp == 0) {                                   // first warp reduces the per-warp sums
        unsigned nwarps = blockDim.x >> 5;
        v = (lane < nwarps) ? partial[lane] : 0.0f;
        v = warp_sum(v);                               // all 32 lanes execute: full mask is legal
        if (lane == 0) {
            if (Final) atomicAdd(out, v);
            else       out[blockIdx.x] = v;
        }
    }
}

// Host: two-pass deterministic finish.
//   reduce_shfl<false><<<grid, 256>>>(d_in, d_partial, n);              // grid partials
//   reduce_shfl<true ><<<1,    256>>>(d_partial, d_out, grid);          // one block, one atomic
`}</Code>
      <Walk>
        <Walk.Step><strong>Register phase.</strong> Each thread sums its grid-stride slice in a register. This is the cheapest level, and it cuts the data from n values to (blocks × threads) values before any cooperation happens.</Walk.Step>
        <Walk.Step><strong>Warp phase.</strong> <code>warp_sum</code> takes 5 shuffle steps (offsets 16, 8, 4, 2, 1). Shuffles move values register to register inside the warp, with no shared memory and no barrier. Lane 0 ends up with the total, and lanes above 32 − offset add their own value to themselves harmlessly.</Walk.Step>
        <Walk.Step><strong>Block phase.</strong> Lane 0 of each warp stores to <code>partial[warp]</code>. After the barrier, warp 0 loads those up to 32 values (padding unused lanes with 0) and runs <code>warp_sum</code> again.</Walk.Step>
        <Walk.Step><strong>Grid phase.</strong> One <code>atomicAdd</code> per block merges the partials. The alternative is writing <code>out[blockIdx.x]</code> and launching a second one-block kernel, which gives the same answer every run.</Walk.Step>
      </Walk>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><strong>Floating-point addition is not associative.</strong> <code>atomicAdd</code> order varies between runs, so the last bits change. Use the two-pass version when you need bitwise reproducibility, and compare against a CPU reference with a relative tolerance.</li>
          <li>The <code>__syncthreads()</code> in the shared-memory loop must be outside the <code>if</code>. Placing it inside means only some threads reach the barrier, which hangs or is undefined.</li>
          <li>The version-1 loop assumes a power-of-two block size. A block of 192 silently drops elements.</li>
          <li>Summing a million floats into one float accumulates error. For accuracy, accumulate in <code>double</code> or use Kahan or pairwise sums (the tree is already pairwise within a block).</li>
        </ul>
      </Note>
      <GoesWrong title="Floating-point atomicAdd gives a different sum each run"
        symptom={<>The final sum from the grid-level <code>atomicAdd</code> step differs in the last few digits between runs on the same input, and a unit test with a tight tolerance fails now and then.</>}
        cause={<>Float addition is not associative, and blocks reach the atomic in whatever order the hardware runs them, so the order of the additions changes between runs.</>}
        fix={<>Compare with a relative tolerance such as 1e-5. If you need bitwise repeatability, write one partial per block and reduce the partials in a fixed order with a second kernel launch.</>} />
      <H3>7c. Matrix transpose</H3>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>One block owns a 32 × 32 tile of the input and the matching tile of the output. Each thread moves 4 elements (a 32 × 8 block).</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>Global to a shared tile (coalesced read), then shared to global (coalesced write) with the tile read transposed. The tile is padded to 33 columns.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p>Block scope: one <code>__syncthreads()</code> between filling and reading the tile.</p>
        </div>
      </div>
      <p>A transpose does no arithmetic, so it measures pure memory behaviour. The naive kernel reads rows (good) and writes columns (bad), or the reverse. Whichever side runs along the contiguous axis of one matrix runs along the strided axis of the other. The fix is to stage a tile through shared memory so that <em>both</em> global accesses are coalesced. The transposition happens in shared memory, where access patterns are cheap, provided the bank conflicts are avoided (section 6).</p>
      <Fig caption={<><strong>Both global accesses follow rows.</strong> The input tile at block (bx, by) lands in the output at the mirrored tile position (by, bx). The transposition itself happens when the block swaps <code>threadIdx.x</code> and <code>threadIdx.y</code> while reading the shared tile.</>}>
        <RawSvg markup={String.raw`
<svg viewBox="0 0 720 230" role="img" aria-label="Three stages: a 32 by 32 tile is read from the input matrix row by row into shared memory, the shared tile is read column by column, and the result is written row by row into the output matrix at the mirrored tile position.">
      <defs><marker id="s7a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah-acc" d="M0,0 L10,5 L0,10 z"></path></marker></defs>
      <text class="t t-b" x="20" y="22">input (rows × cols)</text>
      <rect class="s-box" x="20" y="32" width="170" height="130" rx="4"></rect>
      <rect class="s-heat" x="84" y="56" width="52" height="52" rx="2"></rect>
      <g id="s7-in"><rect class="s-accf" x="84" y="56" width="52" height="3.5"></rect><rect class="s-accf" x="84" y="62.5" width="52" height="3.5"></rect><rect class="s-accf" x="84" y="69" width="52" height="3.5"></rect><rect class="s-accf" x="84" y="75.5" width="52" height="3.5"></rect><rect class="s-accf" x="84" y="82" width="52" height="3.5"></rect><rect class="s-accf" x="84" y="88.5" width="52" height="3.5"></rect><rect class="s-accf" x="84" y="95" width="52" height="3.5"></rect><rect class="s-accf" x="84" y="101.5" width="52" height="3.5"></rect></g>
      <text class="t t-s" x="20" y="182">tile (bx, by) read as 32 coalesced</text>
      <text class="t t-s" x="20" y="196">row segments (warp = one row)</text>
      <line class="s-lineacc" x1="196" y1="82" x2="262" y2="82" marker-end="url(#s7a)"></line>
      <text class="t t-b" x="270" y="22">shared tile[32][33]</text>
      <rect class="s-acc" x="270" y="32" width="150" height="130" rx="4"></rect>
      <g id="s7-sh"><rect class="s-box" x="284" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="299.5" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="315" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="330.5" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="346" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-ok" x="361.5" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="377" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="392.5" y="40" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="284" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="299.5" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="315" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="330.5" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="346" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-ok" x="361.5" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="377" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="392.5" y="54" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="284" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="299.5" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="315" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="330.5" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="346" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="361.5" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="377" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-heat" x="392.5" y="68" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="284" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="299.5" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="315" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="330.5" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="346" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-ok" x="361.5" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="377" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="392.5" y="82" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="284" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="299.5" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="315" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="330.5" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="346" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-ok" x="361.5" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="377" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="392.5" y="96" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="284" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="299.5" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="315" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="330.5" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="346" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-ok" x="361.5" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="377" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="392.5" y="110" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="284" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="299.5" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="315" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="330.5" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="346" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-ok" x="361.5" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="377" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="392.5" y="124" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="284" y="138" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="299.5" y="138" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="315" y="138" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="330.5" y="138" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="346" y="138" width="14" height="12.5" rx="1.5"></rect><rect class="s-ok" x="361.5" y="138" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="377" y="138" width="14" height="12.5" rx="1.5"></rect><rect class="s-box" x="392.5" y="138" width="14" height="12.5" rx="1.5"></rect></g>
      <text class="t t-s" x="270" y="182">written row by row,</text>
      <text class="t t-s" x="270" y="196">read column by column (no conflicts</text>
      <text class="t t-s" x="270" y="210">because of the extra column)</text>
      <line class="s-lineacc" x1="426" y1="82" x2="492" y2="82" marker-end="url(#s7a)"></line>
      <text class="t t-b" x="500" y="22">output (cols × rows)</text>
      <rect class="s-box" x="500" y="32" width="130" height="170" rx="4"></rect>
      <rect class="s-heat" x="520" y="84" width="52" height="52" rx="2"></rect>
      <g id="s7-out"><rect class="s-accf" x="520" y="84" width="52" height="3.5"></rect><rect class="s-accf" x="520" y="90.5" width="52" height="3.5"></rect><rect class="s-accf" x="520" y="97" width="52" height="3.5"></rect><rect class="s-accf" x="520" y="103.5" width="52" height="3.5"></rect><rect class="s-accf" x="520" y="110" width="52" height="3.5"></rect><rect class="s-accf" x="520" y="116.5" width="52" height="3.5"></rect><rect class="s-accf" x="520" y="123" width="52" height="3.5"></rect><rect class="s-accf" x="520" y="129.5" width="52" height="3.5"></rect></g>
      <text class="t t-s" x="500" y="218">tile (by, bx) written as row segments</text>
    </svg>
`} />
      </Fig>
      <Code lang="cpp" file="transpose.cu">{String.raw`
constexpr int TILE = 32;
constexpr int BLOCK_ROWS = 8;           // block is (32, 8): each thread handles 4 rows of the tile

// Naive: reads are coalesced along columns of \`in\`, writes stride by \`rows\` floats.
// in is rows x cols (row-major), out is cols x rows (row-major).
__global__ void transpose_naive(const float* __restrict__ in, float* __restrict__ out,
                                int rows, int cols) {
    int col = blockIdx.x * blockDim.x + threadIdx.x;
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    if (row < rows && col < cols)
        out[(size_t)col * rows + row] = in[(size_t)row * cols + col];   // write is uncoalesced
}

// Tiled: both global accesses are coalesced; shared tile padded to avoid bank conflicts.
// Launch: dim3 block(TILE, BLOCK_ROWS); dim3 grid((cols + TILE - 1) / TILE, (rows + TILE - 1) / TILE);
__global__ void transpose_tiled(const float* __restrict__ in, float* __restrict__ out,
                                int rows, int cols) {
    __shared__ float tile[TILE][TILE + 1];            // +1 column: column reads hit 32 distinct banks

    // Phase 1: read tile (bx, by) of \`in\`, row by row.
    int x = blockIdx.x * TILE + threadIdx.x;          // input column
    int y = blockIdx.y * TILE + threadIdx.y;          // input row (first of 4)
    for (int j = 0; j < TILE; j += BLOCK_ROWS)
        if (x < cols && (y + j) < rows)
            tile[threadIdx.y + j][threadIdx.x] = in[(size_t)(y + j) * cols + x];

    __syncthreads();                                  // the whole tile is in shared memory

    // Phase 2: write tile (by, bx) of \`out\`, row by row. Swap the roles of the block indices.
    x = blockIdx.y * TILE + threadIdx.x;              // output column = input row
    y = blockIdx.x * TILE + threadIdx.y;              // output row    = input column (first of 4)
    for (int j = 0; j < TILE; j += BLOCK_ROWS)
        if (x < rows && (y + j) < cols)
            out[(size_t)(y + j) * rows + x] = tile[threadIdx.x][threadIdx.y + j];   // transposed read
}
`}</Code>
      <Walk>
        <Walk.Step><strong>Fill.</strong> Thread (tx, ty) copies <code>in[y+j][x]</code> to <code>tile[ty+j][tx]</code> for j = 0, 8, 16, 24. Lanes of a warp share <code>ty</code> and vary <code>tx</code>, so the global read is 32 adjacent floats and the shared write hits 32 different banks.</Walk.Step>
        <Walk.Step><strong>Barrier.</strong> Phase 2 reads elements written by other threads (the thread that wrote <code>tile[tx][ty+j]</code> had different indices). Without the barrier this is a race.</Walk.Step>
        <Walk.Step><strong>Drain.</strong> The roles of <code>blockIdx.x</code> and <code>blockIdx.y</code> swap, which places the tile at its mirrored position. Thread (tx, ty) writes <code>out[outRow = bx·32 + ty + j][outCol = by·32 + tx]</code>, so a warp writes 32 adjacent floats, and the value it writes is <code>tile[tx][ty+j]</code>, which is input element (row by·32 + tx, col bx·32 + ty + j), the transpose partner.</Walk.Step>
        <Walk.Step><strong>Bank check.</strong> Reading <code>tile[tx][ty+j]</code> across a warp touches word <code>tx·33 + ty + j</code>, bank <code>(tx + ty + j) % 32</code>, which takes 32 different values as tx runs over 0..31. With a 32-wide tile it would be bank <code>(ty + j) % 32</code> for every lane, a 32-way conflict.</Walk.Step>
      </Walk>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>Both bounds checks matter. The guard on the read stops out-of-range loads, the guard on the write stops stores into the next row. Edge tiles in non-multiple-of-32 matrices fail silently without them.</li>
          <li>A guarded-out thread leaves its <code>tile</code> slot stale, but the guard on the write side never reads a slot that was not written (the index pairs match), so this is safe.</li>
          <li>The barrier is outside the guards, so every thread of the block reaches it.</li>
        </ul>
      </Note>
      <H3>7d. Row-wise softmax</H3>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>One warp per row when rows are short (N ≤ ~1024). One block per row when rows are long. Each lane handles columns <code>lane, lane+32, ...</code>.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>The row is read from global memory three times (max, sum, write). For rows that fit in registers or shared memory, load once and reuse.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p>Two all-reduces per row (max, then sum). Warp version: shuffles only. Block version: shuffles plus one shared array.</p>
        </div>
      </div>
      <p>Softmax of a row is <code>exp(x − m) / Σ exp(x − m)</code> with <code>m = max(x)</code>. Subtracting the max keeps <code>exp</code> from overflowing. It needs two reductions, so it has two passes of cooperation per row. The ownership choice decides how that cooperation happens. With a warp per row, both reductions are shuffles, no shared memory, no barrier. With a block per row, you add a cross-warp step.</p>
      <Code lang="cpp" file="softmax.cu">{String.raw`
#include <cmath>   // INFINITY

__device__ __forceinline__ float warp_max(float v) {
    for (int off = 16; off > 0; off >>= 1)
        v = fmaxf(v, __shfl_xor_sync(0xffffffffu, v, off));
    return v;                                         // xor butterfly: every lane gets the result
}
__device__ __forceinline__ float warp_sum_all(float v) {
    for (int off = 16; off > 0; off >>= 1)
        v += __shfl_xor_sync(0xffffffffu, v, off);
    return v;
}

// One warp per row. blockDim.x must be a multiple of 32; one block holds blockDim.x/32 rows.
// Launch: softmax_warp<<<(rows + wpb - 1) / wpb, wpb * 32>>>(x, y, rows, cols), wpb = warps per block.
__global__ void softmax_warp(const float* __restrict__ x, float* __restrict__ y, int rows, int cols) {
    int lane = threadIdx.x & 31;
    int row  = blockIdx.x * (blockDim.x >> 5) + (threadIdx.x >> 5);
    if (row >= rows) return;                          // whole warp shares \`row\`, so the exit is warp-uniform

    const float* xr = x + (size_t)row * cols;
    float*       yr = y + (size_t)row * cols;

    float m = -INFINITY;
    for (int c = lane; c < cols; c += 32) m = fmaxf(m, xr[c]);
    m = warp_max(m);

    float s = 0.0f;
    for (int c = lane; c < cols; c += 32) s += expf(xr[c] - m);
    s = warp_sum_all(s);

    float inv = 1.0f / s;
    for (int c = lane; c < cols; c += 32) yr[c] = expf(xr[c] - m) * inv;
}

// One block per row, for long rows. blockDim.x must be a multiple of 32.
struct MaxOp { __device__ float operator()(float a, float b) const { return fmaxf(a, b); } };
struct SumOp { __device__ float operator()(float a, float b) const { return a + b; } };

template <typename Op>
__device__ float block_allreduce(float v, float identity, Op op) {
    __shared__ float red[32];
    int lane = threadIdx.x & 31, warp = threadIdx.x >> 5, nwarps = blockDim.x >> 5;
    for (int off = 16; off > 0; off >>= 1) v = op(v, __shfl_xor_sync(0xffffffffu, v, off));
    __syncthreads();                                  // protect \`red\` from the previous call's readers
    if (lane == 0) red[warp] = v;
    __syncthreads();
    v = (lane < nwarps) ? red[lane] : identity;       // every warp reads the nwarps values
    for (int off = 16; off > 0; off >>= 1) v = op(v, __shfl_xor_sync(0xffffffffu, v, off));
    return v;                                         // all threads hold the block-wide result
}

__global__ void softmax_block(const float* __restrict__ x, float* __restrict__ y, int rows, int cols) {
    int row = blockIdx.x;                             // grid = rows, so row < rows always
    const float* xr = x + (size_t)row * cols;
    float*       yr = y + (size_t)row * cols;

    float m = -INFINITY;
    for (int c = threadIdx.x; c < cols; c += blockDim.x) m = fmaxf(m, xr[c]);
    m = block_allreduce(m, -INFINITY, MaxOp());

    float s = 0.0f;
    for (int c = threadIdx.x; c < cols; c += blockDim.x) s += expf(xr[c] - m);
    s = block_allreduce(s, 0.0f, SumOp());

    float inv = 1.0f / s;
    for (int c = threadIdx.x; c < cols; c += blockDim.x) yr[c] = expf(xr[c] - m) * inv;
}
`}</Code>
      <Walk>
        <Walk.Step><strong>Row ownership.</strong> In <code>softmax_warp</code>, the warp index inside the block plus <code>blockIdx.x · warpsPerBlock</code> gives the row. Lanes stride across the row in steps of 32, so each load instruction reads 32 adjacent floats.</Walk.Step>
        <Walk.Step><strong>Butterfly all-reduce.</strong> <code>__shfl_xor_sync</code> with offsets 16, 8, 4, 2, 1 exchanges values between lane pairs. After five steps every lane holds the full result, so no broadcast is needed.</Walk.Step>
        <Walk.Step><strong>Block version.</strong> Each warp reduces with shuffles, one lane per warp writes to <code>red[warp]</code>, then every warp reads those values and reduces again. The first <code>__syncthreads()</code> inside the function protects <code>red</code> when the helper is called twice in a row.</Walk.Step>
        <Walk.Step><strong>Early return is legal here.</strong> In the warp kernel all 32 lanes of a warp have the same <code>row</code>, so they all return or none do. The block kernel has no early return, because <code>__syncthreads()</code> needs every thread.</Walk.Step>
      </Walk>
      <h4>Online softmax: one pass instead of two</h4>
      <p>The max and the sum can be computed in the same sweep by keeping a running pair (m, d), where d is the sum of <code>exp(x − m)</code> over the elements seen so far. When a new maximum appears, the old sum is rescaled by <code>exp(m_old − m_new)</code>. Two partial pairs combine with the same rule, so lanes and warps can merge them with a shuffle tree. This is the trick that FlashAttention uses to avoid ever materializing the full score matrix. The <Link to="/deep/flash/02-online-softmax">FlashAttention deep dive</Link> develops it step by step.</p>
      <Code lang="cpp" file="online_softmax_combine.cu">{String.raw`
struct MD { float m; float d; };                      // running max and sum of exp(x - m)

__device__ __forceinline__ MD md_combine(MD a, MD b) {
    float m = fmaxf(a.m, b.m);
    // If both maxima are -inf (nothing seen yet), avoid (-inf) - (-inf) = NaN.
    if (m == -INFINITY) return MD{-INFINITY, 0.0f};
    MD r;
    r.m = m;
    r.d = a.d * expf(a.m - m) + b.d * expf(b.m - m);
    return r;
}
// Per element: md = md_combine(md, MD{x, 1.0f});   (exp(x - x) = 1)
// Across lanes: use __shfl_xor_sync on both fields and md_combine at each step.
`}</Code>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>A shuffle needs <em>every</em> named lane to execute it. Never put <code>return</code> or <code>continue</code> before a shuffle on a per-lane condition.</li>
          <li>Skipping the max subtraction overflows for inputs above about 88 (<code>expf(89)</code> is infinite in float).</li>
          <li>A fully masked row (all <code>-inf</code>) gives <code>NaN</code> (0/0). Decide what that row should return and handle it explicitly.</li>
          <li>Warp-per-row loses when rows are very long (a single warp's bandwidth becomes the limit) or when there are fewer rows than the GPU has warps. Re-check with the widget in section 1.</li>
        </ul>
      </Note>
      <H3>7e. Matrix multiply</H3>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>Naive: one thread per element of C. Fast kernels: a block owns a C tile, each thread owns a small register tile of it.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>Tiles of A and B stream through shared memory along K, then into registers. The reuse factor is what lifts arithmetic intensity.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p>Block scope: all threads load the tile together, barrier, compute from it, barrier, next tile.</p>
        </div>
      </div>
      <Code lang="cpp" file="matmul_naive.cu">{String.raw`
// C (M x N) = A (M x K) * B (K x N), all row-major. One thread owns one element of C.
__global__ void matmul_naive(const float* __restrict__ A, const float* __restrict__ B,
                             float* __restrict__ C, int M, int N, int K) {
    int col = blockIdx.x * blockDim.x + threadIdx.x;
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    if (row >= M || col >= N) return;                 // no barriers below, so early return is safe
    float acc = 0.0f;
    for (int k = 0; k < K; ++k)
        acc += A[(size_t)row * K + k] * B[(size_t)k * N + col];
    C[(size_t)row * N + col] = acc;
}
`}</Code>
      <p>For N = 4096 this reads each element of A and B about 4096 times from global memory, an arithmetic intensity of roughly 0.25 FLOP per byte before caches help. Tiling raises it by the tile edge, register tiling by more. That ladder (shared-memory tiles, register tiles, vectorized loads, double buffering, Tensor Cores) is the entire subject of <Link to="/deep/matmul/00-setup">Matmul, Kernel by Kernel</Link>, which builds each rung with measurements. Everything there is an application of the three decisions: bigger ownership, deeper staging, and block-scope cooperation.</p>
      <InPractice title="Choose the pattern first, then the scope">
        <p>Most kernels you will read are one of these five with a different operator. Name the pattern, then check its known costs: coalescing for a map, the scope ladder for a reduction, padding for a transpose, a warp or block per row for a softmax, and tiling for a matmul. In production, call cuBLAS or CUB for matmul and reductions and keep hand-written versions for fused operations.</p>
      </InPractice>
      <Checks>
        <Check q={<>In <code>reduce_shfl</code>, why is it legal for all 32 lanes of warp 0 to call <code>warp_sum</code> with the full mask even when there are only 8 warps?</>}>
            <p>Lanes 8..31 are still executing the call, they just feed in 0. The mask lists the lanes that execute the intrinsic, and all 32 do. The bug would be to skip the call on lanes 8..31 (for example with <code>if (lane &lt; nwarps)</code> around it) while still naming them in the mask.</p>
        </Check>
        <Check q={<>Why does <code>transpose_naive</code> run slower than a plain copy, if it does the same bytes of work?</>}>
            <p>One of its global accesses is strided by <code>rows</code> floats per lane, so each warp store touches 32 sectors for 128 useful bytes. The same bytes cost up to 8× more sector traffic (32-byte sectors versus 4-byte elements).</p>
        </Check>
        <Check q="For a 4096 × 4096 softmax, compare warp-per-row and block-per-row.">
            <p>Warp per row gives 4,096 warps, about half of the roughly 8,400 resident warp slots on an H100, with 128 elements per lane, which is plenty of independent loads. Block per row (256 threads) gives 32,768 warps over the run, with only 16 elements per thread, and costs two block barriers per reduction. Both are reasonable here. Benchmark them.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>Write the CPU reference for each kernel and test on shapes that are not multiples of 32 (for example 33 × 65 and 1 × 1000). Compare with <code>max_abs_err</code> and a relative tolerance of 1e-5 for floats.</li>
        <li>Time <code>transpose_naive</code> against <code>transpose_tiled</code> on 8192 × 8192 floats with CUDA events and compute effective bandwidth as 2 × bytes / time. Then change <code>TILE + 1</code> to <code>TILE</code> and measure the cost of the bank conflicts.</li>
        <li>Change <code>reduce_shfl</code> so each thread loads a <code>float4</code>. What happens to the tail handling?</li>
      </TryIt>
      <FurtherReading items={[
        { title: 'Optimizing Parallel Reduction in CUDA (Mark Harris)', href: 'https://developer.download.nvidia.com/assets/cuda/files/reduction.pdf', why: 'The classic step-by-step reduction optimization, from naive tree to unrolled warp.' },
        { title: 'An Efficient Matrix Transpose in CUDA C/C++', href: 'https://developer.nvidia.com/blog/efficient-matrix-transpose-cuda-cc/', why: 'Naive, coalesced and padded transpose, with measured bandwidth.' },
      ]} />
    </div>
  )
}
