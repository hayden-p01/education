import { Check, Checks, Code, H3, Note, Table, Walk } from '../../../components'
import { Blocktile2DFigure } from '../figures'
import '../matmul.css'

export default function K5Blocktiling2D() {
  return (
    <div className="mm">


        <p><strong>Idea.</strong> A dot product step is <code>acc[i][j] += a[i] * b[j]</code> for all i, j: an <em>outer product</em> of a column of A (TM values) with a row of B (TN values). Loading TM + TN values lets you do TM·TN FMAs. With TM = TN = 8, that is 16 loads for 64 FMAs, which is 0.25 loads per FMA, a four-fold reduction from Kernel 4's 1.125.</p>
        <p>Below, one thread of a toy kernel with TM = TN = 4 runs four steps of the k window. Each step has three phases: load regM, load regN, then four rows of FMAs.</p>

        <Blocktile2DFigure />

      <Code lang="cpp" file="k5_blocktile2d.cu">{String.raw`
// Kernel 5: 2D blocktiling. Requires M % BM == 0, N % BN == 0, K % BK == 0.
// NT = (BM/TM)*(BN/TN) threads; the tile loads use strided loops so any NT dividing BK*BM and BK*BN works.
template <int BM, int BN, int BK, int TM, int TN>
__global__ void sgemm_2d_blocktile(int M, int N, int K, float alpha,
                                   const float* A, const float* B, float beta, float* C) {
    constexpr int NT = (BM / TM) * (BN / TN);
    static_assert((BM * BK) % NT == 0 && (BK * BN) % NT == 0, "loads must divide evenly");

    __shared__ float As[BM * BK];          // BM x BK, row-major
    __shared__ float Bs[BK * BN];          // BK x BN, row-major

    const int cRow = blockIdx.y, cCol = blockIdx.x;
    const int threadCol = threadIdx.x % (BN / TN);         // which TN-wide column group
    const int threadRow = threadIdx.x / (BN / TN);         // which TM-tall row group

    A += cRow * BM * K;
    B += cCol * BN;
    C += cRow * BM * N + cCol * BN;

    const int innerRowA = threadIdx.x / BK, innerColA = threadIdx.x % BK;
    const int innerRowB = threadIdx.x / BN, innerColB = threadIdx.x % BN;
    constexpr int strideA = NT / BK;       // rows of the A tile covered per pass
    constexpr int strideB = NT / BN;       // rows of the B tile covered per pass

    float acc[TM][TN] = {};                // accumulators, in registers
    float regM[TM], regN[TN];

    for (int bk = 0; bk < K; bk += BK) {
        for (int off = 0; off < BM; off += strideA)
            As[(innerRowA + off) * BK + innerColA] = A[(innerRowA + off) * K + innerColA];
        for (int off = 0; off < BK; off += strideB)
            Bs[(innerRowB + off) * BN + innerColB] = B[(innerRowB + off) * N + innerColB];
        __syncthreads();
        A += BK;
        B += BK * N;

        for (int d = 0; d < BK; ++d) {
            for (int i = 0; i < TM; ++i) regM[i] = As[(threadRow * TM + i) * BK + d];
            for (int j = 0; j < TN; ++j) regN[j] = Bs[d * BN + threadCol * TN + j];
            for (int i = 0; i < TM; ++i)
                for (int j = 0; j < TN; ++j)
                    acc[i][j] += regM[i] * regN[j];          // TM*TN FMAs from TM+TN loads
        }
        __syncthreads();
    }
    for (int i = 0; i < TM; ++i)
        for (int j = 0; j < TN; ++j) {
            float& out = C[(threadRow * TM + i) * N + threadCol * TN + j];
            out = alpha * acc[i][j] + beta * out;
        }
}

// launch: BM = BN = 128, BK = 8, TM = TN = 8  ->  NT = 256 threads, 64 accumulators each
dim3 block((128 / 8) * (128 / 8));
dim3 grid(CEIL_DIV(N, 128), CEIL_DIV(M, 128));
sgemm_2d_blocktile<128, 128, 8, 8, 8><<<grid, block>>>(M, N, K, alpha, dA, dB, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step>NT = 16·16 = 256 threads. <code>threadCol</code> runs 0..15 and <code>threadRow</code> 0..15, so thread (r, c) owns rows 8r..8r+7 and columns 8c..8c+7 of the 128×128 tile.</Walk.Step>
          <Walk.Step>The A tile has 128·8 = 1024 elements, so each thread loads 4. <code>strideA = NT/BK = 32</code> rows are covered per pass and the loop runs <code>BM/32 = 4</code> times. For B, <code>strideB = 256/128 = 2</code> and the loop runs <code>BK/2 = 4</code> times. Within a pass consecutive threads read consecutive addresses.</Walk.Step>
          <Walk.Step>The d loop is the outer product. <code>regM</code> and <code>regN</code> are loaded once per d, then reused for every product. The 64 accumulators plus 16 operand registers are about 80 registers of the thread's budget (255 max), which is why TM·TN cannot grow forever.</Walk.Step>
          <Walk.Step>The <code>regM</code> loads read <code>As</code> with stride BK between consecutive i, which is bad for shared memory: a warp spans two row groups whose addresses are 64 floats apart, so they land in the same bank and the access takes two passes. Kernel 6 fixes that by storing A transposed.</Walk.Step>
        </Walk>

        <H3>Traffic math</H3>
        <Table><thead><tr><th>Kernel</th><th>Per thread per k-step</th><th>Shared loads / FMA</th><th>Global intensity (tile)</th></tr></thead><tbody>
          <tr><td>K3</td><td className="num">2 loads, 1 FMA</td><td className="num">2</td><td className="num">8 (32×32)</td></tr>
          <tr><td>K4</td><td className="num">1 + 8 loads, 8 FMA</td><td className="num">1.125</td><td className="num">16 (64×64)</td></tr>
          <tr><td>K5</td><td className="num">8 + 8 loads, 64 FMA</td><td className="num">0.25</td><td className="num">32 (128×128)</td></tr>
        </tbody></Table>
        <ul>
          <li>The general rule: loads per FMA = (TM+TN)/(TM·TN). A square patch is the best shape for a given accumulator count.</li>
          <li>Measured by Simon Boehm on an RTX A6000: <strong>15971.7 GFLOP/s, 68.7% of cuBLAS</strong>, 1.9 times Kernel 4. The FMAs now dominate the instruction mix.</li>
        </ul>

        <Note label="What limits it"><p>The load instructions are still scalar 4-byte accesses, and the As reads are bank-conflicted because the access pattern follows the row-major layout. Both cost issue slots that the FMA units want. Kernel 6 widens the loads.</p></Note>

        <Checks>
          <Check q={<>TM = 8, TN = 4: how many accumulators and how many loads per FMA?</>}><p>32 accumulators; (8+4)/(8·4) = 0.375 loads per FMA, worse than the 0.25 of 8×8 but with lower register pressure.</p></Check>
          <Check q={<>Why does a bigger per-thread tile eventually hurt?</>}><p>Registers: 255 per thread maximum, and the SM has 64K 32-bit registers. At 128 registers per thread an SM holds only 512 threads, and if usage exceeds 255 the compiler spills to local memory. Fewer resident warps also hide less latency.</p></Check>
        </Checks>
    </div>
  )
}
