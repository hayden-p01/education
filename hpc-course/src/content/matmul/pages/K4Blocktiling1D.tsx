import { Check, Checks, Code, H3, Note, Walk, Refresher, GoesWrong, InPractice, FurtherReading, Term } from '../../../components'
import { Blocktile1DFigure } from '../figures'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function K4Blocktiling1D() {
  return (
    <div className="mm">
      <Refresher>
        <p><Link to="/deep/matmul/k3-shared-memory">Kernel 3</Link> cut global traffic with shared tiles but needs 2 shared loads per FMA. Registers are the fastest level (<Link to="/deep/mindset/06-memory-spaces#registers-local-memory-and-spills">registers, local memory and spills</Link>), and <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">intensity</Link> applies at each level, not only to DRAM.</p>
      </Refresher>

        <p><strong>Idea.</strong> This is <Term id="blocktiling">blocktiling</Term>: a thread owns TM vertically adjacent outputs, <code>C[r..r+TM-1][c]</code>. For each step d along the BK window it reads <code>Bs[d][c]</code> <em>once</em> into a register, then multiplies it with TM different elements of A's column d, accumulating into TM register accumulators. One B load now feeds TM FMAs.</p>
        <p>The block tile gets bigger (BM×BN = 64×64) while the thread count falls to BM·BN/TM = 512, so each thread also loads more global data. The animation shows one thread in a toy block with BM = 8, BN = 4, BK = 4, TM = 4.</p>

        <Blocktile1DFigure />

      <Code lang="cpp" file="k4_blocktile1d.cu">{String.raw`
// Kernel 4: 1D blocktiling. Requires M % BM == 0, N % BN == 0, K % BK == 0,
// and BM*BK == NT, BK*BN == NT where NT = BM*BN/TM threads (so each thread loads one element per tile).
template <int BM, int BN, int BK, int TM>
__global__ void sgemm_1d_blocktile(int M, int N, int K, float alpha,
                                   const float* A, const float* B, float beta, float* C) {
    constexpr int NT = BM * BN / TM;
    static_assert(BM * BK == NT && BK * BN == NT, "one element of each tile per thread");

    __shared__ float As[BM * BK];
    __shared__ float Bs[BK * BN];

    const int cRow = blockIdx.y, cCol = blockIdx.x;
    const int threadCol = threadIdx.x % BN;               // output column
    const int threadRow = threadIdx.x / BN;               // which group of TM rows

    A += cRow * BM * K;
    B += cCol * BN;
    C += cRow * BM * N + cCol * BN;

    // Load indices: As is BM x BK (row-major), Bs is BK x BN (row-major).
    const int innerRowA = threadIdx.x / BK, innerColA = threadIdx.x % BK;
    const int innerRowB = threadIdx.x / BN, innerColB = threadIdx.x % BN;

    float res[TM] = {0.0f};
    for (int bk = 0; bk < K; bk += BK) {
        As[innerRowA * BK + innerColA] = A[innerRowA * K + innerColA];
        Bs[innerRowB * BN + innerColB] = B[innerRowB * N + innerColB];
        __syncthreads();
        A += BK;
        B += BK * N;

        for (int d = 0; d < BK; ++d) {
            const float b = Bs[d * BN + threadCol];       // one shared load, kept in a register ...
            for (int i = 0; i < TM; ++i)                  // ... reused for TM FMAs
                res[i] += As[(threadRow * TM + i) * BK + d] * b;
        }
        __syncthreads();
    }
    for (int i = 0; i < TM; ++i) {
        float& out = C[(threadRow * TM + i) * N + threadCol];
        out = alpha * res[i] + beta * out;
    }
}

// launch: BM = BN = 64, BK = 8, TM = 8  ->  NT = 512 threads
dim3 block(64 * 64 / 8);
dim3 grid(CEIL_DIV(N, 64), CEIL_DIV(M, 64));
sgemm_1d_blocktile<64, 64, 8, 8><<<grid, block>>>(M, N, K, alpha, dA, dB, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step><code>threadCol = tid % BN</code> with BN = 64 means the 32 lanes of a warp have 32 consecutive columns and the same <code>threadRow</code>, so Bs reads are conflict-free and C stores coalesce. <code>threadRow = tid / BN</code> runs 0..7 and selects which 8-row stripe of the tile the thread owns.</Walk.Step>
          <Walk.Step>Loads: with BM = 64, BK = 8 the A tile has 512 elements and there are 512 threads, so thread t loads A tile element (t/8, t%8) and B tile element (t/64, t%64). Both are coalesced.</Walk.Step>
          <Walk.Step>In the d loop, <code>b</code> is loaded once and reused eight times. The A reads <code>As[(threadRow*8+i)*BK + d]</code> are the same address across the 32 lanes of a warp (they share <code>threadRow</code>), so they broadcast.</Walk.Step>
          <Walk.Step><code>res[TM]</code> must be indexed with compile-time-unrollable loops so the compiler keeps it in registers. If the loop bound were a runtime value it would <Term id="register-spilling">spill</Term> to slow local memory.</Walk.Step>
          <Walk.Step>Epilogue: each thread writes its TM results down one column. A warp writes 32 consecutive floats per row i, which stays coalesced.</Walk.Step>
        </Walk>

        <H3>Traffic math</H3>
        <ul>
          <li><strong>Global:</strong> block tile 64×64 gives intensity <code>64·64 / (2·128)</code> = 16 FLOP/byte, double Kernel 3's 8, because a bigger tile means more reuse of each loaded float. Global floats per FMA: (BM+BN)/(BM·BN) = 1/32.</li>
          <li><strong>Shared:</strong> per d step a thread does 1 load of Bs plus TM loads of As for TM FMAs: (1+TM)/TM = <strong>1.125 loads per FMA</strong>, down from 2. The As loads are broadcasts, which helps.</li>
          <li>Measured by Simon Boehm on an RTX A6000: <strong>8474.7 GFLOP/s, 36.5% of cuBLAS</strong>, 2.8 times Kernel 3. The big jump comes from the same effect as before one level down: fewer loads per FMA, and more independent FMAs in flight per thread so the pipeline stays busy.</li>
        </ul>

        <Note label="What limits it"><p>The As loads still cost almost one shared load per FMA, because the thread only reuses B. If it also kept several A values in registers and used each against several B values, it would get reuse in both directions. That is a 2D tile of results.</p></Note>

        <GoesWrong title="The result array is indexed at run time and spills"
          symptom={<>The kernel is slower than Kernel 3 although the math says it should be 3 times faster. Compiling with <code>-Xptxas -v</code> prints a stack frame and nonzero spill stores and loads.</>}
          cause={<>If the compiler cannot unroll the <code>TM</code> loop, <code>res[i]</code> needs addressable memory and lives in local memory, which is backed by the cache and DRAM, not by registers.</>}
          fix={<>Make <code>TM</code> a template parameter so the loops have constant bounds, add <code>#pragma unroll</code> if needed, and re-check the <code>-Xptxas -v</code> output.</>} />
        <GoesWrong title="Thread count and tile size do not match the loading scheme"
          symptom={<>Part of C is wrong and the wrong values change between runs, because some shared-memory elements were never written.</>}
          cause={<>The kernel assumes one tile element per thread (<code>BM*BK == NT</code>). With a different <code>TM</code> the thread count changes and some elements of As or Bs are not loaded.</>}
          fix={<>Keep the <code>static_assert</code>, or use strided load loops as Kernel 5 does.</>} />
        <InPractice>
          <p>Work per thread is a tuning knob. More outputs per thread means fewer loads per FMA and more independent instructions in flight, paid for in registers. When a kernel is limited by loads from a faster level, give each thread more to do with each loaded value, and check registers with <code>-Xptxas -v</code>.</p>
        </InPractice>

        <Checks>
          <Check q={<>If TM = 16 and BM = BN = 64, how many threads per block? Is that a problem for the loading scheme?</>}><p>64·64/16 = 256 threads. The A tile has BM·BK = 512 elements for 256 threads, so each thread must load two, and the one-element-per-thread loading in the kernel above no longer works. Kernel 5 introduces strided load loops for this.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The post this whole ladder follows, with the profiler views behind each step.' },
          { title: 'CUDA C++ Best Practices Guide', href: 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html', why: 'NVIDIA reference for coalescing, shared memory and timing with events.' },
        ]} />
    </div>
  )
}
