import { Check, Checks, Code, H3, Note, TryIt, Walk } from '../../../components'
import { WarpFigure } from '../figures'
import '../matmul.css'

export default function K2Coalescing() {
  return (
    <div className="mm">


        <p><strong>Idea.</strong> When the 32 lanes of a warp execute one load, the hardware merges their addresses into as few memory transactions as possible. Global memory is served in 32-byte sectors (four per 128-byte line). If the 32 lanes read 32 consecutive floats, that is exactly 128 bytes, one line. If they read floats K·4 bytes apart, it is 32 sectors with 28 of 32 bytes wasted in each. This is <strong>coalescing</strong>.</p>
        <p>The fix: make lane id walk along a <em>row</em> of C, which is contiguous in memory. The animation below is the one from Kernel 1, now starting on the K2 mapping. Press the K1 mapping button to compare. Now all lanes share one row of A (a broadcast) and read 32 consecutive floats of row k of B, and the store to C is also one contiguous 128-byte segment.</p>

      <WarpFigure defaultMode="k2" />

      <Code lang="cpp" file="k2_coalesce.cu">{String.raw`
// Kernel 2: lane id runs along a row of C. Launch with 1D blocks of BS*BS threads.
template <int BS>
__global__ void sgemm_coalesced(int M, int N, int K, float alpha,
                                const float* A, const float* B, float beta, float* C) {
    const int row = blockIdx.y * BS + threadIdx.x / BS;    // same for 32 consecutive lanes when BS = 32
    const int col = blockIdx.x * BS + threadIdx.x % BS;    // consecutive across lanes
    if (row < M && col < N) {
        float acc = 0.0f;
        for (int k = 0; k < K; ++k)
            acc += A[row * K + k] * B[k * N + col];
        C[row * N + col] = alpha * acc + beta * C[row * N + col];
    }
}

// launch (BS = 32)
dim3 block(32 * 32);
dim3 grid(CEIL_DIV(N, 32), CEIL_DIV(M, 32));               // x walks columns, y walks rows
sgemm_coalesced<32><<<grid, block>>>(M, N, K, alpha, dA, dB, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step>The block is 1D with 1024 threads. Thread t has <code>t / 32</code> as its row offset and <code>t % 32</code> as its column offset. A warp is t = 32w .. 32w+31, so it shares <code>t / 32 = w</code> and its columns are 0..31.</Walk.Step>
          <Walk.Step>Load of <code>A[row*K + k]</code>: one address for the whole warp, a broadcast, one sector.</Walk.Step>
          <Walk.Step>Load of <code>B[k*N + col]</code>: 32 consecutive floats, 128 contiguous bytes, four sectors with every byte used.</Walk.Step>
          <Walk.Step>Store to <code>C[row*N + col]</code>: the same contiguous pattern.</Walk.Step>
        </Walk>

        <H3>Traffic math</H3>
        <ul>
          <li>Per warp per iteration: before, 33 sector requests for 32 FMAs (32 for A, 1 for B). After, 5 (1 for A, 4 for B). That is about 6.6 times fewer memory transactions for identical arithmetic.</li>
          <li>Bytes the program asks for are unchanged: still 2 loads per FMA, intensity at the instruction level still 0.25 FLOP/byte. What changed is how efficiently the memory system serves them.</li>
          <li>Measured by Simon Boehm on an RTX A6000: <strong>1986.5 GFLOP/s, 8.5% of cuBLAS</strong>, 6.4 times Kernel 1. A change of two index expressions.</li>
        </ul>

        <Note kind="warn" label="Pitfall"><p>The rule is about <code>threadIdx.x</code> within a warp, not about which index you call &ldquo;row&rdquo;. Whichever data dimension is contiguous in memory must be the one that varies fastest across lanes. For column-major data the roles swap.</p></Note>

        <Note label="What limits it"><p>Now the loads are efficient, but there are still 2 global loads per FMA, and each of the 1024 threads in a block re-reads data its neighbours also read: a whole row of A is read by all 32 threads that share that row, and a column of B by the 32 threads that share the column. The L1 cache catches some of it. We want that reuse under our control, in shared memory.</p></Note>

        <Checks>
          <Check q={<>With the K2 mapping, would swapping the block shape to <code>dim3(1024)</code> with <code>BS = 16</code> change anything for coalescing?</>}><p>It would need a different mapping: <code>threadIdx.x % 16</code> columns means a warp spans 2 rows with 16 consecutive columns each, so B loads come as two 64-byte runs and A loads touch two addresses. Still efficient, but less ideal than 32 contiguous lanes. The kernel as written is built for BS = 32.</p></Check>
        </Checks>
        <TryIt>
          <li>Swap the mapping back to the K1 one in the harness and compare GFLOP/s. The ratio should be several times.</li>
          <li>Profile both with Nsight Compute and compare "sectors per request" for the global loads.</li></TryIt>
    </div>
  )
}
