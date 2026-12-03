import { Check, Checks, Code, H3, Note, Table, Walk, Refresher, GoesWrong, InTheWild, InPractice, FurtherReading, Term } from '../../../components'
import { Link } from 'react-router-dom'
import { TileCalculator } from '../figures'
import '../matmul.css'

export default function Setup() {
  return (
    <div className="mm">
      <Refresher>
        <p>Module 02 showed that <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">arithmetic intensity</Link> against machine balance decides whether a kernel is limited by memory or by compute. Module 06 introduced <Link to="/course/06-cuda#matmul-on-the-gpu-naive-then-tiled">naive and tiled matmul</Link> and <Link to="/course/06-cuda#the-memory-rules-that-matter">the memory rules</Link>. This page fixes the yardstick used by every kernel after it.</p>
      </Refresher>

        <p>This page assumes you have read the course's <Link to="/course/02-memory-roofline">module 02 (memory and roofline)</Link> and <Link to="/course/06-cuda">module 06 (CUDA basics)</Link>, and ideally <Link to="/deep/mindset/01-inversion">Thinking in Threads and Tiles</Link>. The kernels here build directly on the thread, warp, block and shared-memory vocabulary from those pages.</p>

        <H3>The operation</H3>
        <p><Term id="sgemm">SGEMM</Term> is single-precision general matrix multiply: <code>C = α·A·B + β·C</code>. The shapes are <code>A: M×K</code>, <code>B: K×N</code>, <code>C: M×N</code>, all stored <strong><Term id="row-major">row-major</Term></strong> in global memory, so element <code>A[i][k]</code> lives at <code>A[i*K + k]</code> and <code>B[k][j]</code> at <code>B[k*N + j]</code>. With <code>β = 0</code> and <code>α = 1</code> it is the plain product.</p>

        <p>Each output element is a dot product of length K: K multiplies and K adds, or K fused multiply-adds (<Term id="fma">FMA</Term>, one instruction doing <code>acc += a*b</code>). Counting an FMA as two FLOPs:</p>
        <p className="mm-formula"><strong>FLOPs = 2 · M · N · K</strong></p>
        <p>For the square size N = 4096 that is 2 · 4096³ ≈ 137.4 GFLOP. Every kernel in this page does exactly this much arithmetic. They differ only in how many bytes they move to feed it.</p>

        <H3>Minimum traffic and the best possible intensity</H3>
        <p>Even a perfect kernel must read A and B once and write C once. For N = 4096 in FP32 each matrix is 4096² · 4 B = 64 MiB, so the minimum is 3 · 64 MiB = 192 MiB ≈ 201 MB (with β ≠ 0, C is also read, adding 64 MiB). The best achievable <strong><Term id="arithmetic-intensity">arithmetic intensity</Term></strong> (FLOPs per byte moved) is therefore:</p>
        <p className="mm-formula">137.4 GFLOP / 201 MB ≈ <strong>683 FLOP/byte</strong> (in general N/6 for square matrices)</p>

        <Table>
          <thead><tr><th>Quantity (approximate, vendor specs)</th><th>RTX A6000 (Ampere GA102)</th><th>A100 40GB (Ampere GA100)</th></tr></thead>
          <tbody>
            <tr><td>Peak FP32, CUDA cores</td><td className="num">≈ 38.7 TFLOP/s</td><td className="num">≈ 19.5 TFLOP/s</td></tr>
            <tr><td>Peak memory bandwidth</td><td className="num">≈ 768 GB/s</td><td className="num">≈ 1555 GB/s</td></tr>
            <tr><td>Machine balance (FLOP/s ÷ B/s)</td><td className="num">≈ 50 FLOP/byte</td><td className="num">≈ 12.5 FLOP/byte</td></tr>
            <tr><td>Time for 137 GFLOP at peak FP32</td><td className="num">≈ 3.5 ms</td><td className="num">≈ 7.0 ms</td></tr>
            <tr><td>Time to move 201 MB at peak bandwidth</td><td className="num">≈ 0.26 ms</td><td className="num">≈ 0.13 ms</td></tr>
          </tbody></Table>
        <p>The roofline reading: a perfect 4096³ SGEMM needs 683 FLOP/byte against a machine balance of 12 to 50, so it is <strong><Term id="compute-bound">compute-bound</Term></strong> with a huge margin. Memory is not the fundamental limit. It becomes the limit only through poor reuse, and the whole ladder is a campaign to raise the intensity the kernel actually achieves toward that ceiling while keeping the FMA units fed. The A6000 numbers are the card Simon Boehm measured on (he quotes roughly 30 TFLOP/s and 750 GB/s; the spec-sheet figures above are slightly higher). Both columns are rounded published numbers, so treat them as ±5%.</p>

        <H3>Interactive: how tile size sets global intensity</H3>
        <p>If a thread block computes a BM×BN tile of C, it reads a BM×K panel of A and a K×BN panel of B from global memory. Global traffic is about <code>4·M·N·K·(1/BN + 1/BM)</code> bytes, so intensity is <code>BM·BN / (2·(BM+BN))</code> FLOP/byte. The naive kernel is the BM = BN = 1 case. Move the selects and watch the numbers that every later kernel trades against each other.</p>

        <TileCalculator />

        <H3>The host harness</H3>
        <p>Every kernel below is launched through the same host code, so the comparison is fair. It allocates matrices, fills them with random values, computes a reference with cuBLAS, runs your kernel, compares with a tolerance, then times it with <Term id="cuda-events">CUDA events</Term> over several runs and reports <Term id="gflops">GFLOP/s</Term>.</p>

        <Note label="cuBLAS is column-major">
          <p>cuBLAS follows the Fortran convention: matrices are stored column-major. A row-major matrix <code>X</code> of shape R×C, reinterpreted as column-major, is the transpose <code>Xᵀ</code> of shape C×R with the same leading dimension C. Since <code>(AB)ᵀ = BᵀAᵀ</code>, asking cuBLAS for <code>Cᵀ = Bᵀ·Aᵀ</code> in column-major produces exactly the row-major C. So swap the operands and the M/N arguments: <code>cublasSgemm(h, N, N, n, m, k, &amp;α, dB, n, dA, k, &amp;β, dC, n)</code>. No transpose kernel is needed.</p></Note>

      <Code lang="cpp" file="harness.cu">{String.raw`
// Build: nvcc -O3 -arch=sm_86 harness.cu -lcublas -o harness   (sm_86 = RTX A6000; use your arch)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <functional>
#include <cuda_runtime.h>
#include <cublas_v2.h>

#define CUDA_CHECK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { \
    fprintf(stderr, "CUDA error %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(1); } } while (0)
#define CUBLAS_CHECK(x) do { cublasStatus_t s_ = (x); if (s_ != CUBLAS_STATUS_SUCCESS) { \
    fprintf(stderr, "cuBLAS error %d at %s:%d\n", (int)s_, __FILE__, __LINE__); exit(1); } } while (0)
#define CEIL_DIV(a, b) (((a) + (b) - 1) / (b))

// ---- paste a kernel and a launcher here; the launcher has this shape ----
using Launcher = std::function<void(int M, int N, int K, float alpha, const float* A,
                                    const float* B, float beta, float* C)>;

// Returns true if every element of got matches ref within atol + rtol*|ref|.
static bool allclose(const std::vector<float>& got, const std::vector<float>& ref,
                     float atol = 1e-3f, float rtol = 1e-4f) {
    size_t bad = 0; double worst = 0;
    for (size_t i = 0; i < got.size(); ++i) {
        double err = fabs((double)got[i] - (double)ref[i]);
        if (err > atol + rtol * fabs((double)ref[i])) { if (bad++ < 5) printf("  mismatch at %zu: got %f ref %f\n", i, got[i], ref[i]); }
        if (err > worst) worst = err;
    }
    printf("  max abs error %.3e, %zu bad elements\n", worst, bad);
    return bad == 0;
}

int main() {
    const int M = 4096, N = 4096, K = 4096;       // multiples of every tile size used below
    const float alpha = 1.5f, beta = 0.5f;

    // 1. host data, uniform in [-1, 1)
    std::vector<float> hA((size_t)M * K), hB((size_t)K * N), hC((size_t)M * N);
    srand(1234);
    auto rnd = [] { return 2.0f * (rand() / (float)RAND_MAX) - 1.0f; };
    for (auto& v : hA) v = rnd();
    for (auto& v : hB) v = rnd();
    for (auto& v : hC) v = rnd();

    // 2. device buffers: inputs, our output, the cuBLAS reference output
    float *dA, *dB, *dC, *dRef;
    CUDA_CHECK(cudaMalloc(&dA, hA.size() * sizeof(float)));
    CUDA_CHECK(cudaMalloc(&dB, hB.size() * sizeof(float)));
    CUDA_CHECK(cudaMalloc(&dC, hC.size() * sizeof(float)));
    CUDA_CHECK(cudaMalloc(&dRef, hC.size() * sizeof(float)));
    CUDA_CHECK(cudaMemcpy(dA, hA.data(), hA.size() * sizeof(float), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMemcpy(dB, hB.data(), hB.size() * sizeof(float), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMemcpy(dC, hC.data(), hC.size() * sizeof(float), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMemcpy(dRef, hC.data(), hC.size() * sizeof(float), cudaMemcpyHostToDevice));

    // 3. reference: row-major C = alpha*A*B + beta*C computed as column-major C^T = B^T * A^T
    cublasHandle_t handle; CUBLAS_CHECK(cublasCreate(&handle));
    CUBLAS_CHECK(cublasSgemm(handle, CUBLAS_OP_N, CUBLAS_OP_N, N, M, K,
                             &alpha, dB, N, dA, K, &beta, dRef, N));

    // 4. our kernel on the same inputs, then compare
    Launcher run = [](int M_, int N_, int K_, float a, const float* A, const float* B, float b, float* C) {
        // example: sgemm_naive launch (see K1)
        dim3 block(32, 32);
        dim3 grid(CEIL_DIV(M_, 32), CEIL_DIV(N_, 32));
        // sgemm_naive<<<grid, block>>>(M_, N_, K_, a, A, B, b, C);
    };
    run(M, N, K, alpha, dA, dB, beta, dC);
    CUDA_CHECK(cudaGetLastError());
    CUDA_CHECK(cudaDeviceSynchronize());
    std::vector<float> got(hC.size()), ref(hC.size());
    CUDA_CHECK(cudaMemcpy(got.data(), dC, got.size() * sizeof(float), cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaMemcpy(ref.data(), dRef, ref.size() * sizeof(float), cudaMemcpyDeviceToHost));
    bool ok = allclose(got, ref);
    printf("correctness: %s\n", ok ? "PASS" : "FAIL");

    // 5. timing: warm-up, then average of ${'`'}reps${'`'} runs between two events.
    //    beta = 0 here so repeated runs do not keep accumulating into C.
    const int reps = 20;
    for (int i = 0; i < 3; ++i) run(M, N, K, 1.0f, dA, dB, 0.0f, dC);
    cudaEvent_t t0, t1; CUDA_CHECK(cudaEventCreate(&t0)); CUDA_CHECK(cudaEventCreate(&t1));
    CUDA_CHECK(cudaEventRecord(t0));
    for (int i = 0; i < reps; ++i) run(M, N, K, 1.0f, dA, dB, 0.0f, dC);
    CUDA_CHECK(cudaEventRecord(t1));
    CUDA_CHECK(cudaEventSynchronize(t1));
    float ms = 0; CUDA_CHECK(cudaEventElapsedTime(&ms, t0, t1));
    double sec = ms / 1e3 / reps;
    double gflops = 2.0 * M * N * K / sec / 1e9;
    printf("avg %.3f ms, %.1f GFLOP/s\n", sec * 1e3, gflops);

    CUBLAS_CHECK(cublasDestroy(handle));
    cudaFree(dA); cudaFree(dB); cudaFree(dC); cudaFree(dRef);
    return 0;
}
`}</Code>

        <Walk>
          <Walk.Step>Sizes are multiples of 128, so the tile-based kernels need no edge handling. The kernels in this page say where they assume that.</Walk.Step>
          <Walk.Step><code>dRef</code> and <code>dC</code> start from the same random C, so the β·C term is tested too.</Walk.Step>
          <Walk.Step>The cuBLAS call passes <code>N, M, K</code> and <code>dB, dA</code> in swapped order, with leading dimensions <code>N</code> (for B and C) and <code>K</code> (for A). That is the row-major trick from the callout.</Walk.Step>
          <Walk.Step>The tolerance is <code>1e-3 + 1e-4·|ref|</code>. Different summation orders change FP32 rounding, so demanding bit equality would fail correct kernels. For K = 4096 and values in [-1, 1) the accumulated sums have magnitude around 20 and the legitimate difference is on the order of 1e-4.</Walk.Step>
          <Walk.Step>Timing enqueues all reps between two events and divides, which excludes launch gaps. GFLOP/s = <code>2MNK / seconds / 1e9</code>. The warm-up runs absorb clock ramp-up and first-launch overhead.</Walk.Step>
        </Walk>

        <Note kind="warn" label="Pitfall"><p>Do not time with <code>clock()</code> around an asynchronous launch. The launch returns immediately and you would measure only the enqueue. Events recorded on the stream measure the GPU timeline.</p></Note>

        <GoesWrong title="A benchmark that times the launch, not the kernel"
          symptom={<>The harness reports 60,000 GFLOP/s on a card whose FP32 peak is 38.7 TFLOP/s, or the first kernel you try is mysteriously 30% slower than the second.</>}
          cause={<>Kernel launches are asynchronous, so a host clock stops when the launch is queued. Without <code>cudaEventSynchronize</code> on the stop event, even event timing reads before the GPU finishes. Without warm-up runs the first launch also pays one-time costs such as context setup, lazy module loading and clock ramp-up.</>}
          fix={<>Run a few untimed warm-up launches, record two events around the loop, call <code>cudaEventSynchronize(t1)</code>, then read <code>cudaEventElapsedTime</code>. Reject any result above the card's peak as a harness bug.</>} />
        <GoesWrong title="Row-major matrices handed to cuBLAS without the swap"
          symptom={<>The correctness check prints thousands of mismatches with a max error as large as the values themselves, although your kernel is fine. With non-square shapes cuBLAS may instead return an error about invalid dimensions.</>}
          cause={<>cuBLAS reads column-major data. Passing <code>A</code>, <code>B</code> and <code>M</code>, <code>N</code> in the normal order computes a different product from the one your row-major kernel computes.</>}
          fix={<>Ask for <code>Cᵀ = Bᵀ·Aᵀ</code> by swapping the operands and the M and N arguments as in the harness, and validate the reference itself on a tiny 2 by 3 times 3 by 2 example before trusting it.</>} />
        <InTheWild title="PyTorch does not use TF32 for matmul by default">
          <p>This page's reference is full FP32. In PyTorch, <code>torch.backends.cuda.matmul.allow_tf32</code> controls whether matmuls on float32 tensors may use TF32 tensor cores, and the PyTorch notes say it defaults to <code>False</code> in 1.12 and later. <code>torch.set_float32_matmul_precision</code> sets the same trade more broadly. Turning TF32 on trades mantissa bits for a large speedup, which is the Tensor Core story of <Link to="/deep/matmul/10-tensor-cores">page 10</Link>.</p>
        </InTheWild>
        <InPractice>
          <p>Before you tune anything, fix a yardstick: FLOPs, minimum bytes, a trusted reference, a tolerance and a synchronized timer. Report percent of the reference library (cuBLAS here), not raw GFLOP/s, because absolute numbers do not move between cards. The same discipline applies when you benchmark a detector in PyTorch: warm up, synchronize, then time.</p>
        </InPractice>

        <Checks>
          <Check q={<>For N = 2048, what is the best possible arithmetic intensity?</>}><p>Square: N/6 ≈ 341 FLOP/byte. Directly: FLOPs = 2·2048³ = 17.2 G; bytes = 3·2048²·4 = 50.3 MB; ratio ≈ 341.</p></Check>
          <Check q={<>Why can a kernel with intensity 30 FLOP/byte be compute-bound on the A100 but memory-bound on the A6000?</>}><p>Balance on the A100 is about 12.5 FLOP/byte at FP32, so 30 is above it and compute-bound. On the A6000 the balance is about 50, so 30 falls below it and the kernel is limited by bandwidth. The A6000 has much more FP32 per byte of bandwidth.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The post this whole ladder follows, with the profiler views behind each step.' },
          { title: 'PyTorch CUDA semantics: TensorFloat-32 (TF32) on Ampere and later devices', href: 'https://docs.pytorch.org/docs/stable/notes/cuda.html', why: 'Official text on allow_tf32 and float32 matmul precision.' },
        ]} />
    </div>
  )
}
