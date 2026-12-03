import { Check, Checks, Code, H3, Note, Walk, Refresher, GoesWrong, InPractice, FurtherReading, Term } from '../../../components'
import { VectorFigure } from '../figures'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function K6Vectorized() {
  return (
    <div className="mm">
      <Refresher>
        <p><Link to="/deep/matmul/k5-2d-blocktiling">Kernel 5</Link> made the FMAs dominate but still issues scalar 4-byte loads and reads <code>As</code> with a bad stride. This page uses <Link to="/deep/mindset/06-memory-spaces#shared-memory-32-banks-and-conflicts">shared-memory banks</Link> and <Link to="/deep/mindset/06-memory-spaces#global-memory-coalescing-and-32-byte-sectors">coalescing</Link>, so a wider load must stay contiguous across the warp.</p>
      </Refresher>

        <p><strong>Idea.</strong> A <code>float4</code> access moves 16 bytes with one <Term id="vectorized-load">vectorized load</Term> instruction (<code>LDG.128</code>, <code>LDS.128</code>, <code>STS.128</code>), so a quarter as many load instructions are issued. Two places benefit. First, the global-to-shared copies: each thread loads 4 consecutive floats at once. Second, the shared-to-register loads: if the TM values a thread needs from A are adjacent in shared memory, they can be fetched as two <code>float4</code> loads.</p>
        <p>Row-major As (BM×BK) stores a thread's TM values for a fixed d at stride BK: not adjacent. Store A <strong>transposed</strong>, as BK×BM, and the TM values for fixed d become contiguous. The transposition is free: it happens while the data passes through registers on the way in. The animation steps through the load of a toy 4×8 A tile.</p>

        <VectorFigure />

      <Code lang="cpp" file="k6_vectorized.cu">{String.raw`
// Kernel 6: float4 loads, A transposed in shared memory.
// Requires: M % BM == 0, N % BN == 0, K % BK == 0, K % 4 == 0, N % 4 == 0, A/B/C 16-byte aligned
// (cudaMalloc gives 256-byte alignment), BK % 4 == 0, BN % 4 == 0, TM % 4 == 0, TN % 4 == 0.
template <int BM, int BN, int BK, int TM, int TN>
__global__ void sgemm_vectorized(int M, int N, int K, float alpha,
                                 const float* A, const float* B, float beta, float* C) {
    constexpr int NT = (BM / TM) * (BN / TN);
    static_assert((BM * BK) % (4 * NT) == 0 && (BK * BN) % (4 * NT) == 0, "float4 loads must divide evenly");

    __shared__ __align__(16) float As[BK * BM];     // TRANSPOSED: As[k][m]
    __shared__ __align__(16) float Bs[BK * BN];     // Bs[k][n]

    const int cRow = blockIdx.y, cCol = blockIdx.x;
    const int threadCol = threadIdx.x % (BN / TN);
    const int threadRow = threadIdx.x / (BN / TN);

    A += cRow * BM * K;
    B += cCol * BN;
    C += cRow * BM * N + cCol * BN;

    // A tile is BM x BK = BM rows of BK/4 float4 groups. B tile is BK rows of BN/4 groups.
    const int innerRowA = threadIdx.x / (BK / 4), innerColA = threadIdx.x % (BK / 4);
    const int innerRowB = threadIdx.x / (BN / 4), innerColB = threadIdx.x % (BN / 4);
    constexpr int strideA = NT / (BK / 4);
    constexpr int strideB = NT / (BN / 4);

    float acc[TM][TN] = {};
    float regM[TM], regN[TN];

    for (int bk = 0; bk < K; bk += BK) {
        for (int off = 0; off < BM; off += strideA) {
            const float4 v = *reinterpret_cast<const float4*>(&A[(innerRowA + off) * K + innerColA * 4]);
            As[(innerColA * 4 + 0) * BM + innerRowA + off] = v.x;   // scatter down a column
            As[(innerColA * 4 + 1) * BM + innerRowA + off] = v.y;
            As[(innerColA * 4 + 2) * BM + innerRowA + off] = v.z;
            As[(innerColA * 4 + 3) * BM + innerRowA + off] = v.w;
        }
        for (int off = 0; off < BK; off += strideB)
            *reinterpret_cast<float4*>(&Bs[(innerRowB + off) * BN + innerColB * 4]) =
                *reinterpret_cast<const float4*>(&B[(innerRowB + off) * N + innerColB * 4]);
        __syncthreads();
        A += BK;
        B += BK * N;

        for (int d = 0; d < BK; ++d) {
            for (int i = 0; i < TM; i += 4) {                       // contiguous in transposed As
                const float4 v = *reinterpret_cast<const float4*>(&As[d * BM + threadRow * TM + i]);
                regM[i] = v.x; regM[i + 1] = v.y; regM[i + 2] = v.z; regM[i + 3] = v.w;
            }
            for (int j = 0; j < TN; j += 4) {
                const float4 v = *reinterpret_cast<const float4*>(&Bs[d * BN + threadCol * TN + j]);
                regN[j] = v.x; regN[j + 1] = v.y; regN[j + 2] = v.z; regN[j + 3] = v.w;
            }
            for (int i = 0; i < TM; ++i)
                for (int j = 0; j < TN; ++j)
                    acc[i][j] += regM[i] * regN[j];
        }
        __syncthreads();
    }
    for (int i = 0; i < TM; ++i)
        for (int j = 0; j < TN; j += 4) {
            float4* p = reinterpret_cast<float4*>(&C[(threadRow * TM + i) * N + threadCol * TN + j]);
            float4 c = *p;
            c.x = alpha * acc[i][j]     + beta * c.x;
            c.y = alpha * acc[i][j + 1] + beta * c.y;
            c.z = alpha * acc[i][j + 2] + beta * c.z;
            c.w = alpha * acc[i][j + 3] + beta * c.w;
            *p = c;
        }
}

// launch: BM = BN = 128, BK = 8, TM = TN = 8 -> 256 threads
dim3 block((128 / 8) * (128 / 8));
dim3 grid(CEIL_DIV(N, 128), CEIL_DIV(M, 128));
sgemm_vectorized<128, 128, 8, 8, 8><<<grid, block>>>(M, N, K, alpha, dA, dB, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step>With BK = 8 each A row holds 2 float4 groups, so <code>innerRowA = tid/2</code> (0..127) and <code>innerColA = tid%2</code>. All 256 threads cover the 128×8 tile in one pass (<code>strideA = 128</code>, so the loop runs once).</Walk.Step>
          <Walk.Step>One <code>LDG.128</code> fetches <code>A[row][4c..4c+3]</code>. The four scalar stores put them at <code>As[(4c+j)*BM + row]</code>, the transpose. They are 4-byte stores because the destination addresses are BM floats apart.</Walk.Step>
          <Walk.Step>B needs no transpose. Its row-major copy is already contiguous in n, so a single <code>float4</code> load and a single <code>float4</code> store move 4 elements.</Walk.Step>
          <Walk.Step>In the compute loop, <code>As[d*BM + threadRow*TM + i]</code> for i = 0..7 is 8 contiguous floats starting at a multiple of 8, 32-byte aligned, so two <code>LDS.128</code> fetch them. Same for <code>Bs</code>.</Walk.Step>
          <Walk.Step>The epilogue uses <code>float4</code> read-modify-write of C, 4 columns at a time. TN = 8 gives two such accesses per row.</Walk.Step>
        </Walk>

        <H3>Traffic math</H3>
        <ul>
          <li>Shared-load <em>instructions</em> per FMA drop from 0.25 to <strong>0.0625</strong>: 4 <code>LDS.128</code> per d step for 64 FMAs, versus 16 scalar loads. The bytes moved are the same; the issue pressure is a quarter.</li>
          <li>Global-load instructions also fall by 4. The access remains <Term id="memory-coalescing">coalesced</Term>: a warp's 32 float4 loads cover 512 contiguous bytes.</li>
          <li>Measured by Simon Boehm on an RTX A6000: <strong>18237.3 GFLOP/s, 78.4% of cuBLAS</strong>, 1.14 times Kernel 5.</li>
        </ul>

        <Note kind="warn" label="Pitfalls"><ul>
          <li><code>reinterpret_cast</code> to <code>float4</code> requires 16-byte alignment. A pointer offset by an odd number of floats, or a matrix with <code>K % 4 != 0</code>, faults or reads garbage.</li>
          <li>The scalar stores into the transposed <code>As</code> can still conflict on banks (lanes with the same row and different float4 column land on addresses that are multiples of 128 floats apart). That residual cost is part of why Kernel 7 exists.</li></ul></Note>

        <GoesWrong title="A float4 cast on a misaligned address"
          symptom={<>The kernel dies with <code>misaligned address</code> (CUDA error 716), or with a sub-matrix view it silently loads shifted values.</>}
          cause={<><code>reinterpret_cast&lt;float4*&gt;</code> promises the compiler a 16-byte aligned address. A pointer offset by an odd number of floats, a row length not divisible by 4, or a leading dimension of 1023 breaks that promise.</>}
          fix={<>Assert <code>K % 4 == 0</code> and <code>N % 4 == 0</code> on the host, check <code>(uintptr_t)ptr % 16 == 0</code> for views, and use a scalar fallback for the ragged edge.</>} />
        <InPractice>
          <p>Wider loads cut instruction count, not bytes, so they help once the kernel is limited by issue slots. They also make alignment part of your API: say in the function contract which shapes and pointers are allowed, and check them. PyTorch tensors from <code>cudaMalloc</code> are well aligned, but slices are not always.</p>
        </InPractice>

        <Checks>
          <Check q={<>For thread tid = 5 with BK = 8, which four As elements does it write and from where do they come?</>}><p><code>innerRowA = 5/2 = 2</code>, <code>innerColA = 5%2 = 1</code>. It loads <code>A[row 2][cols 4..7]</code> (relative to the tile) and writes <code>As[4*BM+2], As[5*BM+2], As[6*BM+2], As[7*BM+2]</code>.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The post this whole ladder follows, with the profiler views behind each step.' },
          { title: 'CUDA Pro Tip: Increase Performance with Vectorized Memory Access', href: 'https://developer.nvidia.com/blog/cuda-pro-tip-increase-performance-with-vectorized-memory-access/', why: 'Short NVIDIA post on vector loads and their alignment requirements.' },
        ]} />
    </div>
  )
}
