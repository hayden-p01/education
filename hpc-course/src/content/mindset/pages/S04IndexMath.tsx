import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InPractice, Note, Refresher, Term, TryIt, Walk } from '../../../components'
import { IndexExplorer } from '../widgets/IndexExplorer'
import { GridStrideMap } from '../widgets/GridStrideMap'
import '../mindset.css'

export default function S04IndexMath() {
  return (
    <div className="mnd">
      <Refresher>
        <p>Module 06 showed the <Link to="/course/06-cuda#code-the-complete-first-program">first complete kernel</Link> with its <code>blockIdx * blockDim + threadIdx</code> line, and its <Link to="/course/06-cuda#the-memory-rules-that-matter">coalescing rule</Link>. Page 03 said a block is carved into warps. This page ties the index formula to those warps and to memory addresses.</p>
      </Refresher>
      <H3>The formulas</H3>
      <p>Every thread can read four built-in variables: <code>threadIdx</code> (its position in the block), <code>blockIdx</code> (its block's position in the grid), and <code>blockDim</code>, <code>gridDim</code> (the launch shape). Each has <code>.x .y .z</code> parts. The thread's <strong>global index</strong> in a 1D launch is</p>
      <Code lang="cpp" file="index_1d_2d.cu">{String.raw`
// 1D launch: one thread per element of a flat array of n floats
size_t i = (size_t)blockIdx.x * blockDim.x + threadIdx.x;
if (i < n) y[i] = f(x[i]);

// 2D launch: one thread per element of an M x N row-major matrix
int col = blockIdx.x * blockDim.x + threadIdx.x;   // x runs along the contiguous dimension
int row = blockIdx.y * blockDim.y + threadIdx.y;
if (row < M && col < N) out[(size_t)row * N + col] = f(in[(size_t)row * N + col]);
`}</Code>
      <p>Two details deserve attention. The grid is sized with a <strong>ceiling division</strong>, <code>(n + B - 1) / B</code>, so there are usually a few more threads than elements, and the <code>if</code> guard makes the extras do nothing. And the product <code>blockIdx.x * blockDim.x</code> is computed in 32-bit <code>unsigned</code> arithmetic unless you widen first. With more than 4 billion elements it silently wraps, which is why the code casts to <code>size_t</code> before multiplying.</p>
      <H3>Warps are carved out of the block in x-first order</H3>
      <p>A <Term id="thread-block">block</Term> is a 1D, 2D or 3D arrangement for your convenience, but the hardware flattens it: <code>tid = threadIdx.x + threadIdx.y * blockDim.x + threadIdx.z * blockDim.x * blockDim.y</code>. Warp number is <code>tid / 32</code> and lane is <code>tid % 32</code>. So <strong>the 32 threads of a warp are 32 consecutive <code>threadIdx.x</code> values</strong> (spilling into the next <code>threadIdx.y</code> row only when <code>blockDim.x</code> is under 32).</p>
      <p>Memory is row-major: element (row, col) of an M × N matrix sits at <code>row * N + col</code>, so neighbours in <code>col</code> are neighbours in memory. If <code>threadIdx.x</code> runs along <code>col</code>, a warp reads 32 adjacent floats (128 bytes), which the memory system serves in four 32-byte sectors (<Term id="memory-coalescing">coalescing</Term>). If <code>threadIdx.x</code> runs along <code>row</code>, the warp's 32 addresses are N floats apart and each needs its own sector. Same arithmetic, up to 8× the memory traffic (a 32-byte sector fetched for one 4-byte float). Try it below.</p>
      <IndexExplorer />
      <h4>What to read off the widget</h4>
      <Walk>
        <Walk.Step>Pick 2D <code>(32, 8)</code> with "x walks columns". The selected warp is one horizontal strip of 32 cells, and the readout reports 4 sectors. That is the ideal.</Walk.Step>
        <Walk.Step>Switch to "x walks rows". The warp becomes a vertical strip and the sector count jumps to 32. Nothing about the math changed, only which index is fastest.</Walk.Step>
        <Walk.Step>Choose <code>(8, 32)</code> with the good mapping. Now a warp spans four <code>threadIdx.y</code> rows of 8 columns each: 4 short strips instead of one long one. With 8 aligned floats per strip the sector count still reads 4, but those are four separate transactions into four cache lines, and any misalignment (try 12 × 50) raises the count. Narrow x extents are fragile even when x is the right axis.</Walk.Step>
        <Walk.Step>Choose the 12 × 50 matrix with a 32-wide block. The second block column sticks out past column 49, and the gray cells show the threads that fail the guard. Rows of 50 floats are 200 bytes long, so most rows start off a 32-byte boundary and some warps in the first block straddle 5 sectors instead of 4.</Walk.Step>
      </Walk>
      <H3>The grid-stride loop: decouple the launch from the problem size</H3>
      <p>The launches above create one thread per element. That is fine until n is huge or the per-thread setup is costly. The alternative, the <Term id="grid-stride-loop">grid-stride loop</Term>, is to launch a fixed number of threads (a few waves of blocks) and have each loop over the data in steps of the total thread count. Thread <code>t</code> of <code>T</code> handles elements <code>t, t + T, t + 2T, ...</code>. Consecutive threads still touch consecutive addresses on every iteration, so loads stay coalesced.</p>
      <GridStrideMap />
      <Code lang="cpp" file="scale2d.cu">{String.raw`
#include <cuda_runtime.h>
#include <cstdio>
#include <cstdlib>

#define CUDA_CHECK(call)                                                        \
    do {                                                                        \
        cudaError_t err__ = (call);                                             \
        if (err__ != cudaSuccess) {                                             \
            std::fprintf(stderr, "CUDA error %s at %s:%d\n",                    \
                         cudaGetErrorString(err__), __FILE__, __LINE__);        \
            std::exit(1);                                                       \
        }                                                                       \
    } while (0)

__global__ void scale2d(const float* __restrict__ in, float* __restrict__ out,
                        int M, int N, float a) {
    int col = blockIdx.x * blockDim.x + threadIdx.x;   // contiguous dimension
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    if (row < M && col < N) {
        size_t idx = (size_t)row * N + col;            // widen before multiplying
        out[idx] = a * in[idx];
    }
}

int main() {
    const int M = 1000, N = 3000;
    float *d_in, *d_out;
    CUDA_CHECK(cudaMalloc(&d_in,  (size_t)M * N * sizeof(float)));
    CUDA_CHECK(cudaMalloc(&d_out, (size_t)M * N * sizeof(float)));
    CUDA_CHECK(cudaMemset(d_in, 0, (size_t)M * N * sizeof(float)));

    dim3 block(32, 8);                                  // 256 threads, x spans a full warp
    dim3 grid((N + block.x - 1) / block.x,              // ceil(3000 / 32) = 94
              (M + block.y - 1) / block.y);             // ceil(1000 / 8)  = 125
    scale2d<<<grid, block>>>(d_in, d_out, M, N, 2.0f);
    CUDA_CHECK(cudaGetLastError());                     // launch errors
    CUDA_CHECK(cudaDeviceSynchronize());                // execution errors

    CUDA_CHECK(cudaFree(d_in));
    CUDA_CHECK(cudaFree(d_out));
    std::printf("ok: %u x %u blocks of %u threads\n", grid.x, grid.y, block.x * block.y);
    return 0;
}
`}</Code>
      <p>Every later CUDA listing assumes the <code>CUDA_CHECK</code> macro above. Launches are asynchronous and report most errors only later, so the pair <code>cudaGetLastError()</code> (bad launch configuration) and <code>cudaDeviceSynchronize()</code> (fault while running) is the minimum for debugging.</p>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><strong>Swapped x and y.</strong> Using <code>threadIdx.y</code> for the column is the most common cause of a 5 to 10× slowdown in a first kernel.</li>
          <li><strong>Forgetting the guard.</strong> The ceiling division always creates extra threads. Without <code>if (row &lt; M &amp;&amp; col &lt; N)</code> they write out of bounds.</li>
          <li><strong>32-bit overflow.</strong> <code>int idx = row * N + col</code> breaks past 2³¹ elements (for example a 65,536 × 65,536 float matrix, 16 GB).</li>
          <li><strong>Limits.</strong> <code>gridDim.y</code> and <code>.z</code> are capped at 65,535. Put the larger dimension in x, or fold with a grid-stride loop.</li>
        </ul>
      </Note>
      <GoesWrong title="x and y swapped, so neighbours stride through memory"
        symptom={<>A 2D elementwise kernel reaches a fraction of the copy bandwidth, for example 5 to 10 times slower than expected. Nsight Compute shows far more sectors per request than the ideal 4 for 32-bit loads.</>}
        cause={<>The code reads <code>row = blockIdx.x * blockDim.x + threadIdx.x</code> and <code>col = ...y</code>. A warp is 32 consecutive <code>threadIdx.x</code>, so the 32 lanes now walk down a column, N floats apart, and every lane touches its own 32-byte sector.</>}
        fix={<>Let <code>threadIdx.x</code> index the contiguous dimension: <code>col</code> from x, <code>row</code> from y, with address <code>row * N + col</code>. Check the sectors-per-request counter after any change to the index math.</>} />
      <GoesWrong title="Grid-stride loop with the wrong stride"
        symptom={<>A <code>y[i] += a * x[i]</code> kernel gives results that differ from the CPU and change from run to run. Total work, measured with a counter, is about gridDim.x times too high.</>}
        cause={<>The loop advances by <code>blockDim.x</code> instead of <code>gridDim.x * blockDim.x</code>. Every block now walks the whole array from its own starting point, so several blocks update the same element, and the unsynchronized updates race.</>}
        fix={<>Compute the stride once as <code>(size_t)gridDim.x * blockDim.x</code> and use it in <code>i += stride</code>. Test with a kernel that increments each element and check every element equals 1.</>} />
      <InPractice title="Make the layout and the launch agree">
        <p>Write the memory layout (which dimension is contiguous) first, then assign the fastest thread index to it. Keep <code>blockDim.x</code> a multiple of 32 so warps are whole rows of the tile. For image batches, such as a detector's NCHW tensor, the contiguous dimension is the width, so x walks columns. Use a grid-stride loop when the problem size varies, so one launch configuration serves every input.</p>
      </InPractice>
      <Checks>
        <Check q="A block is (16, 16). Which lanes of warp 1 does thread (threadIdx.x = 3, threadIdx.y = 9) belong to?">
            <p>tid = 3 + 9 × 16 = 147. Warp = 147 / 32 = 4 (integer division), lane = 147 % 32 = 19. Warp 1 holds tid 32 to 63, so no.</p>
        </Check>
        <Check q="Why does a grid-stride loop keep loads coalesced?">
            <p>On iteration k the threads of a warp read <code>base + k·T + lane</code>, which are 32 consecutive elements. Only the base moves between iterations.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>In the widget, find the launch and matrix pair that gives the most gray (wasted) cells. What is the waste as a percentage of launched threads?</li>
        <li>Modify <code>scale2d</code> so that each thread handles two adjacent columns, and write the new grid size. Which dimension of the grid changes?</li>
      </TryIt>
      <FurtherReading items={[
        { title: 'CUDA Pro Tip: Write Flexible Kernels with Grid-Stride Loops', href: 'https://developer.nvidia.com/blog/cuda-pro-tip-write-flexible-kernels-grid-stride-loops/', why: 'The standard short explanation of the loop pattern and why it keeps accesses coalesced.' },
        { title: 'CUDA C++ Best Practices Guide: coalesced access', href: 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/', why: "The official rules for how a warp's addresses map to memory transactions." },
      ]} />
    </div>
  )
}
