import { Check, Checks, Code, H3, Note, Table, TryIt, Walk, Refresher, GoesWrong, InTheWild, InPractice, FurtherReading, Term } from '../../../components'
import { ZoomFigure } from '../figures'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function K8Warptiling() {
  return (
    <div className="mm">
      <Refresher>
        <p><Link to="/deep/matmul/k6-vectorized">Kernel 6</Link> and the <Link to="/deep/matmul/k7-bank-conflicts">tuning page</Link> settled block tile, thread patch and vector loads. This page adds the warp as a unit, from <Link to="/deep/mindset/04-index-math#warps-are-carved-out-of-the-block-in-x-first-order">how warps are carved out of a block</Link> and <Link to="/course/06-cuda#the-road-to-cublas-speed">the road to cuBLAS speed</Link>.</p>
      </Refresher>

        <p><strong>Idea.</strong> In Kernel 6 which thread computes which patch is an accident of <code>threadIdx</code> arithmetic, and the 32 threads of a warp end up scattered across the block tile. <Term id="warptiling">Warptiling</Term> makes the warp a first-class unit: each warp owns a contiguous WM×WN region, so the 32 lanes read a small, compact set of As and Bs values (good for shared-memory access patterns and register-file reuse) and the hardware <Term id="warp">warp</Term> scheduler sees independent warps working on disjoint data. The animation zooms through the four levels with a concrete parameter set.</p>

        <ZoomFigure />

        <Table>
          <thead><tr><th>Level</th><th>Size of C region</th><th>Owner</th><th>Count at this level</th></tr></thead>
          <tbody>
            <tr><td>Block tile</td><td className="num">128 × 128</td><td>thread block (128 threads)</td><td>4 warp tiles</td></tr>
            <tr><td>Warp tile</td><td className="num">64 × 64</td><td>one warp (32 lanes)</td><td>4 × 2 = 8 sub-tiles (WMITER × WNITER)</td></tr>
            <tr><td>Warp sub-tile</td><td className="num">16 × 32</td><td>all 32 lanes together, one pass</td><td>4 × 8 = 32 thread patches</td></tr>
            <tr><td>Thread patch</td><td className="num">4 × 4</td><td>one lane</td><td>16 accumulators; 8 sub-tiles per thread = 128 accumulators</td></tr>
          </tbody></Table>

      <Code lang="cpp" file="k8_warptile.cu">{String.raw`
// Kernel 8: warptiling. Requires M % BM == 0, N % BN == 0, K % BK == 0,
// K % 4 == 0, N % 4 == 0, 16-byte aligned pointers.
template <int BM, int BN, int BK, int WM, int WN, int WNITER, int TM, int TN, int NUM_THREADS>
__global__ void __launch_bounds__(NUM_THREADS)
sgemm_warptile(int M, int N, int K, float alpha,
               const float* A, const float* B, float beta, float* C) {
    constexpr int WARPSIZE = 32;
    constexpr int WMITER  = (WM * WN) / (WARPSIZE * TM * TN * WNITER);   // sub-tile rows per warp tile
    constexpr int WSUBM   = WM / WMITER;                                 // rows per sub-tile
    constexpr int WSUBN   = WN / WNITER;                                 // cols per sub-tile
    static_assert((WM * WN) % (WARPSIZE * TM * TN * WNITER) == 0, "WMITER must be an integer");
    static_assert(WM % WMITER == 0 && WN % WNITER == 0, "sub-tiles must tile the warp tile");
    static_assert(WSUBM % TM == 0 && WSUBN % TN == 0, "thread patches must tile the sub-tile");
    static_assert((WSUBM / TM) * (WSUBN / TN) == WARPSIZE, "one sub-tile = exactly 32 thread patches");
    static_assert(BM % WM == 0 && BN % WN == 0, "warp tiles must tile the block tile");
    static_assert(NUM_THREADS == (BM / WM) * (BN / WN) * WARPSIZE, "one warp per warp tile");
    static_assert(BK % 4 == 0 && BN % 4 == 0 && TM % 4 == 0 && TN % 4 == 0, "float4 access");

    const int cRow = blockIdx.y, cCol = blockIdx.x;

    // Which warp tile, and which patch inside a sub-tile, this thread works on.
    const int warpIdx = threadIdx.x / WARPSIZE;
    const int lane    = threadIdx.x % WARPSIZE;
    const int warpCol = warpIdx % (BN / WN);
    const int warpRow = warpIdx / (BN / WN);
    const int threadColInWarp = lane % (WSUBN / TN);
    const int threadRowInWarp = lane / (WSUBN / TN);

    __shared__ __align__(16) float As[BK * BM];        // transposed, as in Kernel 6
    __shared__ __align__(16) float Bs[BK * BN];

    A += cRow * BM * K;
    B += cCol * BN;
    C += (cRow * BM + warpRow * WM) * N + cCol * BN + warpCol * WN;     // this warp's tile of C

    const int innerRowA = threadIdx.x / (BK / 4), innerColA = threadIdx.x % (BK / 4);
    const int innerRowB = threadIdx.x / (BN / 4), innerColB = threadIdx.x % (BN / 4);
    constexpr int strideA = (NUM_THREADS * 4) / BK;     // rows of A tile per pass
    constexpr int strideB = (NUM_THREADS * 4) / BN;     // rows of B tile per pass

    float acc[WMITER * TM * WNITER * TN] = {};           // [(wm*TM+i)][(wn*TN+j)], row stride WNITER*TN
    float regM[WMITER * TM];
    float regN[WNITER * TN];

    for (int bk = 0; bk < K; bk += BK) {
        for (int off = 0; off < BM; off += strideA) {
            const float4 v = *reinterpret_cast<const float4*>(&A[(innerRowA + off) * K + innerColA * 4]);
            As[(innerColA * 4 + 0) * BM + innerRowA + off] = v.x;
            As[(innerColA * 4 + 1) * BM + innerRowA + off] = v.y;
            As[(innerColA * 4 + 2) * BM + innerRowA + off] = v.z;
            As[(innerColA * 4 + 3) * BM + innerRowA + off] = v.w;
        }
        for (int off = 0; off < BK; off += strideB)
            *reinterpret_cast<float4*>(&Bs[(innerRowB + off) * BN + innerColB * 4]) =
                *reinterpret_cast<const float4*>(&B[(innerRowB + off) * N + innerColB * 4]);
        __syncthreads();

        for (int d = 0; d < BK; ++d) {
            // One column of As and one row of Bs, but gathered from every sub-tile this thread owns.
            for (int wm = 0; wm < WMITER; ++wm)
                for (int i = 0; i < TM; ++i)
                    regM[wm * TM + i] = As[d * BM + warpRow * WM + wm * WSUBM + threadRowInWarp * TM + i];
            for (int wn = 0; wn < WNITER; ++wn)
                for (int j = 0; j < TN; ++j)
                    regN[wn * TN + j] = Bs[d * BN + warpCol * WN + wn * WSUBN + threadColInWarp * TN + j];

            // Outer product over all (sub-tile row, sub-tile col) pairs.
            for (int wm = 0; wm < WMITER; ++wm)
                for (int wn = 0; wn < WNITER; ++wn)
                    for (int i = 0; i < TM; ++i)
                        for (int j = 0; j < TN; ++j)
                            acc[(wm * TM + i) * (WNITER * TN) + wn * TN + j] +=
                                regM[wm * TM + i] * regN[wn * TN + j];
        }
        A += BK;
        B += BK * N;
        __syncthreads();
    }

    for (int wm = 0; wm < WMITER; ++wm)
        for (int wn = 0; wn < WNITER; ++wn) {
            float* Cs = C + (wm * WSUBM) * N + wn * WSUBN;      // this sub-tile of C
            for (int i = 0; i < TM; ++i)
                for (int j = 0; j < TN; ++j) {
                    float& out = Cs[(threadRowInWarp * TM + i) * N + threadColInWarp * TN + j];
                    out = alpha * acc[(wm * TM + i) * (WNITER * TN) + wn * TN + j] + beta * out;
                }
        }
}

// launch: block 128x128, BK = 16, warp tile 64x64, WNITER = 2 (=> WMITER = 4), thread patch 4x4, 128 threads
dim3 block(128);
dim3 grid(CEIL_DIV(N, 128), CEIL_DIV(M, 128));
sgemm_warptile<128, 128, 16, 64, 64, 2, 4, 4, 128><<<grid, block>>>(M, N, K, alpha, dA, dB, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step><strong>Constants.</strong> WMITER = 64·64 / (32·4·4·2) = 4, so each warp tile is 4 sub-tile rows by 2 sub-tile columns; WSUBM = 16, WSUBN = 32. A sub-tile has (16/4)·(32/4) = 32 thread patches, one per lane. The static_asserts reject parameter sets that break these identities.</Walk.Step>
          <Walk.Step><strong>Mapping.</strong> <code>warpIdx</code> picks the warp tile inside the block (a 2×2 arrangement). <code>lane</code> picks the 4×4 patch inside a sub-tile, in a 4-row by 8-column arrangement. Lanes in the same row of patches read the same As values (broadcast), and neighbouring lanes read neighbouring Bs values.</Walk.Step>
          <Walk.Step><strong>Loading</strong> is the Kernel 6 scheme with the thread count taken from NUM_THREADS: BK = 16 gives 4 float4 groups per A row, so <code>strideA = 128·4/16 = 32</code> and the A loop runs 4 times; <code>strideB = 128·4/128 = 4</code> and the B loop runs <code>BK/4 = 4</code> times.</Walk.Step>
          <Walk.Step><strong>Compute.</strong> Per d step a thread loads <code>WMITER·TM = 16</code> values of A and <code>WNITER·TN = 8</code> of B and performs 16·8 = 128 FMAs: 24 loads for 128 FMAs = 0.19 per FMA (below Kernel 5's 0.25), because the accumulator tile is bigger.</Walk.Step>
          <Walk.Step><strong>Epilogue.</strong> <code>C</code> was moved to the warp's tile at the top. Each sub-tile pointer <code>Cs</code> adds the sub-tile offset; each thread writes its 4×4 patch. We use scalar stores to keep the code short. A production kernel would vectorize them.</Walk.Step>
        </Walk>

        <H3>Traffic math</H3>
        <ul>
          <li>Global intensity is unchanged from Kernel 6 (same 128×128 block tile): 32 FLOP/byte. Warptiling does not reduce DRAM traffic.</li>
          <li>Per thread, 128 accumulators plus 24 operand registers exceed Kernel 6's 64 + 16, so the thread has more independent FMAs in flight per load and per sync.</li>
          <li>The likely sources of the win are the shared-memory access pattern and scheduling: each warp reads a compact region, and the explicit WMITER/WNITER loops give the compiler long, regular runs of independent FMAs. Treat that as a plausible account, not a measured attribution; a profiler would tell you which effect dominates on your GPU.</li>
          <li>Measured by Simon Boehm on his benchmark GPU (an RTX A6000 in his table): <strong>21779.3 GFLOP/s, 93.7% of cuBLAS</strong>. His own warptiling discussion quotes absolute figures from an A100 in places, so compare the percentages rather than mixing absolute numbers across cards.</li>
        </ul>

        <Note label="The pattern across the ladder"><p>Every step does the same thing at a different level of the memory hierarchy: take data from a slow level, hold it in a faster level, and reuse it across more arithmetic. K3 reused across threads through shared memory. K4 and K5 reused across FMAs through registers. K8 organizes that reuse around the warp, the unit the scheduler issues. Tensor Cores, next, keep the same structure but replace the FMA inner loop with a hardware matrix instruction.</p></Note>

        <GoesWrong title="128 accumulators per thread spill or cut occupancy"
          symptom={<>After raising WNITER or the thread patch, throughput falls. <code>-Xptxas -v</code> shows spill stores, or Nsight Compute shows only a few warps per SM.</>}
          cause={<>This kernel keeps 128 accumulators plus operand registers per thread. Past the 255-register limit the compiler spills to local memory, and high usage reduces resident warps.</>}
          fix={<>Change one parameter at a time, read the ptxas register count each time, and keep <code>__launch_bounds__(NUM_THREADS)</code> so the compiler knows the block size.</>} />
        <GoesWrong title="Comparing percent of cuBLAS across different GPUs"
          symptom={<>A blog post's 93.7% looks reproducible, but your A100 run gives 85% or 100%.</>}
          cause={<>The ratio depends on the card, the cuBLAS version and the problem size, and tuned parameters do not transfer between GPUs.</>}
          fix={<>Re-measure your own cuBLAS baseline on your own hardware and size, and report percent of that.</>} />
        <InTheWild title="CUTLASS organizes GEMM as threadblock, warp and instruction tiles">
          <p>The CUTLASS efficient GEMM documentation decomposes a GEMM into a threadblock tile, a warp tile (warps read operands from shared memory into registers and issue the math), and a thread or instruction tile. That is the same block, warp, thread hierarchy as this kernel, with Tensor Core instructions replacing the scalar FMAs at the lowest level.</p>
        </InTheWild>
        <InPractice>
          <p>Design tiles around the hardware levels: the block fits shared memory, the warp is the scheduling unit, and the thread patch fits the register file. Hand-written SGEMM is worth knowing for understanding. For production, use cuBLAS or CUTLASS, and tune in your own units: percent of the library on your GPU.</p>
        </InPractice>

        <Checks>
          <Check q={<>Verify the static_assert: with WM = WN = 64, TM = TN = 4, WNITER = 2, is every identity satisfied?</>}><p>WMITER = 4096/(32·16·2) = 4; WSUBM = 16, WSUBN = 32; 16 % 4 = 0, 32 % 4 = 0; (16/4)·(32/4) = 32. NUM_THREADS = (128/64)·(128/64)·32 = 128. All hold.</p></Check>
          <Check q={<>Why is the accumulator index <code>(wm*TM+i)*(WNITER*TN) + wn*TN + j</code> and not <code>(wm*TM+i)*TN + ...</code>?</>}><p>The accumulator array is a row-major matrix of WMITER·TM rows and WNITER·TN columns, so its row stride is WNITER·TN. Using TN would make different sub-tiles overlap.</p></Check>
        </Checks>
        <TryIt>
          <li>Change WNITER to 1. What does WMITER become, and which static_assert fires? (Hint: the thread layout per sub-tile.)</li>
          <li>Switch the epilogue to <code>float4</code> stores, and compare.</li></TryIt>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The post this whole ladder follows, with the profiler views behind each step.' },
          { title: 'CUTLASS: Efficient GEMM in CUDA', href: 'https://github.com/NVIDIA/cutlass/blob/main/media/docs/cpp/efficient_gemm.md', why: 'The threadblock, warp and thread tile hierarchy in the library.' },
        ]} />
    </div>
  )
}
