import { Check, Checks, Code, H3, Note, Walk, Refresher, GoesWrong, InPractice, FurtherReading, Term } from '../../../components'
import { WarpFigure } from '../figures'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function K1Naive() {
  return (
    <div className="mm">
      <Refresher>
        <p>The <Link to="/deep/matmul/00-setup#the-operation">setup page</Link> gave the FLOP count and the minimum traffic, and <Link to="/course/06-cuda#matmul-on-the-gpu-naive-then-tiled">module 06</Link> sketched this kernel. This page needs <Link to="/deep/mindset/04-index-math#warps-are-carved-out-of-the-block-in-x-first-order">how warps are carved out of a block</Link> and the <Link to="/deep/mindset/06-memory-spaces#global-memory-coalescing-and-32-byte-sectors">coalescing rule</Link>.</p>
      </Refresher>

        <p><strong>Idea.</strong> Give each thread one element <code>C[x][y]</code>. It walks along row x of A and column y of B, accumulates K products, and writes one float. Thread blocks are 32×32 = 1024 threads (the maximum), and the grid has one block per 32×32 piece of C.</p>
        <p>For this first kernel the thread-to-element mapping is the &ldquo;natural-looking&rdquo; one: <code>threadIdx.x</code> picks the <em>row</em> and <code>threadIdx.y</code> picks the column. Remember how threads become warps: a block's threads are numbered with x fastest, and consecutive groups of 32 form a <Term id="warp">warp</Term>. So one warp here is 32 threads with <code>threadIdx.x = 0..31</code> and the same <code>threadIdx.y</code>, which means 32 different rows and one column.</p>

        <p>The next animation shows one warp for the first 8 iterations of the k loop and its final store. Switch between this mapping and the fix from Kernel 2 to see which addresses the 32 lanes touch.</p>

        <WarpFigure />

      <Code lang="cpp" file="k1_naive.cu">{String.raw`
// Kernel 1: one thread per C element. Row-major A (MxK), B (KxN), C (MxN).
// Works for any M, N, K (bounds checked).
__global__ void sgemm_naive(int M, int N, int K, float alpha,
                            const float* A, const float* B, float beta, float* C) {
    const int x = blockIdx.x * blockDim.x + threadIdx.x;   // row of C
    const int y = blockIdx.y * blockDim.y + threadIdx.y;   // column of C
    if (x < M && y < N) {
        float acc = 0.0f;
        for (int k = 0; k < K; ++k)
            acc += A[x * K + k] * B[k * N + y];
        C[x * N + y] = alpha * acc + beta * C[x * N + y];
    }
}

// launch
dim3 block(32, 32);                                   // 1024 threads
dim3 grid(CEIL_DIV(M, 32), CEIL_DIV(N, 32));          // grid.x walks rows, grid.y walks columns
sgemm_naive<<<grid, block>>>(M, N, K, alpha, dA, dB, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step><code>x</code> and <code>y</code> are global row and column. Lanes of one warp differ in <code>threadIdx.x</code>, so they differ in <code>x</code> (the row).</Walk.Step>
          <Walk.Step><code>A[x*K + k]</code>: the 32 lanes read addresses K·4 bytes apart. That is 32 different memory sectors, one useful float in each.</Walk.Step>
          <Walk.Step><code>B[k*N + y]</code>: every lane has the same <code>y</code>, so all read the same address. The hardware broadcasts it, which is cheap.</Walk.Step>
          <Walk.Step><code>C[x*N + y]</code>: the store has the same bad stride as A.</Walk.Step>
          <Walk.Step>The epilogue applies α and β. We keep it identical in every kernel.</Walk.Step>
        </Walk>

        <H3>Traffic math</H3>
        <ul>
          <li>Per FMA the thread issues <strong>2 global loads</strong> (one from A, one from B) and nothing is reused through registers or shared memory. Requested bytes over the whole run: <code>2·M·N·K·4</code> = 8·N³ B ≈ 550 GB at N = 4096, which would take about 0.72 s at 768 GB/s even if caches did nothing. L1 and L2 absorb a lot of it, so the real DRAM traffic is smaller, but the load/store units are still swamped.</li>
          <li>Intensity at the load instructions: 2 FLOP per 8 B = <strong>0.25 FLOP/byte</strong>, against a machine balance near 50.</li>
          <li>Measured by Simon Boehm on an RTX A6000, multiplying 4092² FP32 matrices: <strong>309.0 GFLOP/s, 1.3% of cuBLAS</strong>.</li>
        </ul>

        <Note label="What limits it"><p>Two problems stack. The warp's accesses to A and C are not <Term id="memory-coalescing">coalesced</Term>: they are scattered across 32 sectors, so each load instruction needs 32 memory transactions instead of 1 to 4. And even with perfect access patterns the kernel has no data reuse. Kernel 2 fixes the first problem with a one-line change.</p></Note>

        <GoesWrong title="threadIdx.x mapped to the row index"
          symptom={<>The kernel is correct but runs at about 309 GFLOP/s, roughly 1% of cuBLAS. Nsight Compute shows far more than 4 sectors per request on the global loads of A and the store to C.</>}
          cause={<>Lanes of a warp differ in <code>threadIdx.x</code>. If that index selects the row, lane i reads <code>A[i*K + k]</code>, addresses <code>K*4</code> bytes apart, so one load instruction touches 32 separate 32-byte sectors and uses 4 bytes of each.</>}
          fix={<>Make the fastest-varying thread index walk the contiguous dimension (the column of a row-major C). That one change is Kernel 2, and Boehm measures it at 6.4 times faster.</>} />
        <InPractice>
          <p>A correct first kernel is only a baseline. Before optimizing arithmetic, check the access pattern of every load in the warp: which index varies across lanes, and is that the stride-1 dimension? The same question applies to a custom CUDA op for an image pipeline, where lanes should walk along the width of a row-major tensor.</p>
        </InPractice>

        <Checks>
          <Check q={<>The grid is <code>CEIL_DIV(M,32) × CEIL_DIV(N,32)</code> blocks. For M = N = 4096, how many threads run, and how many FMAs does each do?</>}><p>128 × 128 = 16,384 blocks × 1024 = 16,777,216 threads, one per output. Each does K = 4096 FMAs, giving 6.9e10 FMAs = 137 GFLOP.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The post this whole ladder follows, with the profiler views behind each step.' },
          { title: 'CUDA C++ Best Practices Guide', href: 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html', why: 'NVIDIA reference for coalescing, shared memory and timing with events.' },
        ]} />
    </div>
  )
}
