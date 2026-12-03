import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Refresher, Term, Walk } from '../../../components'
import { PipelineRingFigure } from '../figures'
import '../matmul.css'

export default function TensorCores() {
  return (
    <div className="mm">
      <Refresher>
        <p>The <Link to="/deep/matmul/k8-warptiling">warptiled kernel K8</Link> is limited by FP32 FMA issue rate, as the <Link to="/deep/matmul/09-ladder">ladder</Link> showed. This page swaps the FMA for a matrix instruction. It reuses <Link to="/deep/matmul/k3-shared-memory">shared-memory tiles</Link>, <Link to="/deep/matmul/k7-bank-conflicts#bank-conflicts">bank conflicts</Link> and the <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">roofline balance</Link> argument.</p>
      </Refresher>

        <H3>Why FP32 CUDA cores cap out</H3>
        <p>cuBLAS reaches 23.2 TFLOP/s on the A6000 in Boehm's table, about 60% of the 38.7 TFLOP/s spec-sheet number. A kernel cannot get much past that using FFMA instructions: every FMA still needs an issue slot, two operand reads and a result write, and the FP32 pipes are the finite resource. Reaching the ladder's top is not a failure of the programmer. It is the ceiling of that instruction.</p>
        <p>A <strong><Term id="tensor-core">Tensor Core</Term></strong> is a matrix-multiply-accumulate unit. One warp-level instruction computes a small matrix product, for example <code>D(16×8) = A(16×16)·B(16×8) + C(16×8)</code>. That is 16·8·16 = 2048 multiply-accumulates in one instruction, versus 32 for a warp-wide FFMA. Approximate vendor peaks for the A100: 19.5 TFLOP/s FP32 on CUDA cores, about 156 TFLOP/s TF32 and about 312 TFLOP/s FP16 or BF16 on Tensor Cores (dense, no sparsity), roughly 16 times the FP32 rate. Hopper (H100 SXM) lists about 67 TFLOP/s FP32 and roughly 990 TFLOP/s dense BF16.</p>
        <p>The price is lower input precision (FP16, BF16, TF32 with a 10-bit mantissa, FP8 on newer parts) with FP32 accumulation, and a stricter data layout. The memory hierarchy problem does not go away: with 16 times more FLOP/s to feed, the machine balance rises from about 12 to 200 FLOP/byte at the A100's HBM, so you need bigger tiles and more reuse out of L2, shared memory and registers.</p>

        <H3>WMMA: the portable C++ interface</H3>
        <p><code>nvcuda::wmma</code> (<Term id="wmma">WMMA</Term>) exposes a warp-wide matrix <em>fragment</em> type. A fragment is a small tile held in the registers of the 32 lanes of a warp; which lane holds which element is deliberately opaque. You load fragments from memory, call <code>mma_sync</code> (<Term id="mma-sync">mma.sync</Term> in PTX), and store the result. The structure is the Kernel 5 outer product with each scalar FMA replaced by a 16×16×16 matrix multiply.</p>
        <p>The kernel below computes <code>C = α·A·B + β·C</code> with FP16 A and B, FP32 accumulation and FP32 C. Each block computes a 64×64 tile with 4 warps. Each warp owns a 32×32 sub-tile made of 2×2 fragments. Global data is staged through shared memory as in Kernel 3, with padding to reduce bank conflicts.</p>

      <Code lang="cpp" file="wmma_gemm.cu">{String.raw`
// Tensor Core GEMM with nvcuda::wmma. Build: nvcc -arch=sm_80 (any sm_70+ works).
// A: MxK half, B: KxN half, C: MxN float, all row-major.
// Requires M % 64 == 0, N % 64 == 0, K % 16 == 0, and 32-byte aligned base pointers (cudaMalloc is).
#include <mma.h>
#include <cuda_fp16.h>
using namespace nvcuda;

constexpr int WBM = 64, WBN = 64, WBK = 16;            // block tile
constexpr int LDA_S = WBK + 8;                         // padded shared row length (multiple of 8 halves)
constexpr int LDB_S = WBN + 8;

__global__ void __launch_bounds__(128)
sgemm_wmma(int M, int N, int K, float alpha,
           const half* A, const half* B, float beta, float* C) {
    __shared__ __align__(128) half As[WBM * LDA_S];     // 64 x 16 (+pad)
    __shared__ __align__(128) half Bs[WBK * LDB_S];     // 16 x 64 (+pad)

    const int cRow = blockIdx.y, cCol = blockIdx.x;
    const int warpId  = threadIdx.x / 32;              // 0..3
    const int warpRow = warpId / 2, warpCol = warpId % 2;   // 2x2 warps, each owns 32x32 of the block tile

    wmma::fragment<wmma::accumulator, 16, 16, 16, float> acc[2][2];
    for (int i = 0; i < 2; ++i)
        for (int j = 0; j < 2; ++j)
            wmma::fill_fragment(acc[i][j], 0.0f);

    for (int bk = 0; bk < K; bk += WBK) {
        // Cooperative copy global -> shared. 128 threads, strided so lanes read consecutive halves.
        for (int idx = threadIdx.x; idx < WBM * WBK; idx += 128) {
            const int r = idx / WBK, c = idx % WBK;
            As[r * LDA_S + c] = A[(size_t)(cRow * WBM + r) * K + bk + c];
        }
        for (int idx = threadIdx.x; idx < WBK * WBN; idx += 128) {
            const int r = idx / WBN, c = idx % WBN;
            Bs[r * LDB_S + c] = B[(size_t)(bk + r) * N + cCol * WBN + c];
        }
        __syncthreads();

        // One k-step of 16: each warp loads 2 A fragments and 2 B fragments, then does 4 MMAs.
        wmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a[2];
        wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::row_major> b[2];
        for (int i = 0; i < 2; ++i)
            wmma::load_matrix_sync(a[i], &As[(warpRow * 32 + i * 16) * LDA_S], LDA_S);
        for (int j = 0; j < 2; ++j)
            wmma::load_matrix_sync(b[j], &Bs[warpCol * 32 + j * 16], LDB_S);
        for (int i = 0; i < 2; ++i)
            for (int j = 0; j < 2; ++j)
                wmma::mma_sync(acc[i][j], a[i], b[j], acc[i][j]);
        __syncthreads();
    }

    // Epilogue: acc = alpha * acc + beta * C, element-wise on matching fragments, then store.
    for (int i = 0; i < 2; ++i)
        for (int j = 0; j < 2; ++j) {
            const int row = cRow * WBM + warpRow * 32 + i * 16;
            const int col = cCol * WBN + warpCol * 32 + j * 16;
            float* p = C + (size_t)row * N + col;
            wmma::fragment<wmma::accumulator, 16, 16, 16, float> cf;
            wmma::load_matrix_sync(cf, p, N, wmma::mem_row_major);
            for (int e = 0; e < acc[i][j].num_elements; ++e)
                acc[i][j].x[e] = alpha * acc[i][j].x[e] + beta * cf.x[e];
            wmma::store_matrix_sync(p, acc[i][j], N, wmma::mem_row_major);
        }
}

// launch
dim3 block(128);
dim3 grid(N / WBN, M / WBM);
sgemm_wmma<<<grid, block>>>(M, N, K, alpha, dA16, dB16, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step>Four warps in a 2×2 arrangement; warp (r, c) owns rows <code>32r..32r+31</code> and columns <code>32c..32c+31</code> of the block tile, i.e. a 2×2 grid of 16×16 accumulator fragments, 4 fragments per warp.</Walk.Step>
          <Walk.Step>The copy loops move 64·16 = 1024 halves of A and 16·64 = 1024 of B with 128 threads, 8 each. They are scalar 2-byte loads for clarity. A tuned kernel uses 16-byte vector or <code>cp.async</code> copies.</Walk.Step>
          <Walk.Step><code>load_matrix_sync</code> takes a pointer and a leading dimension (row stride in elements). The pointer must be 256-bit aligned and the leading dimension a multiple of 8 halves (16 bytes), which is why the padded strides are 24 and 72, not 16 and 64. <code>&amp;As[(warpRow*32 + i*16)*24]</code> is 768 bytes per 16 rows: aligned.</Walk.Step>
          <Walk.Step><code>mma_sync(d, a, b, c)</code> must be executed by all 32 lanes of the warp together. It computes d = a·b + c for 16×16×16.</Walk.Step>
          <Walk.Step>Arithmetic per k-step per warp: 4 MMAs, each 16·16·16 = 4096 MACs, 16,384 MACs from 4 fragment loads. Compare Kernel 5, where 24 loads fed 64 MACs.</Walk.Step>
          <Walk.Step>The epilogue exploits that fragments of the same type share a layout, so <code>acc.x[e]</code> and <code>cf.x[e]</code> correspond to the same matrix element, with no knowledge of the layout needed.</Walk.Step>
        </Walk>

        <Note kind="warn" label="Pitfalls"><ul>
          <li>Compare results against an FP32 reference computed from the <em>same FP16-rounded inputs</em>, with a looser tolerance (for K = 4096 start near 1e-2 relative to the output scale). Comparing against an FP32 GEMM of the original FP32 data measures your input rounding, not your kernel.</li>
          <li>The kernel as written is correct but not fast: scalar copies, a single stage, a 16-wide k-slice, and a small 64×64 tile. It illustrates the API. The sections below describe what production kernels add.</li></ul></Note>

        <GoesWrong title="WMMA fragments with an unsupported shape, type or stride"
          symptom={<>Either nvcc rejects the fragment declaration, or the kernel compiles and returns garbage or dies with a misaligned-address error on some sizes (for example it works at N = 64 and fails when you pad rows to 20 halves).</>}
          cause={<>WMMA only supports specific combinations of tile shape, input type and accumulator type, listed in the CUDA programming guide. The pointer given to <code>load_matrix_sync</code> must be 256-bit aligned and the leading dimension a multiple of 16 bytes. A padded stride such as 20 halves breaks this, and the failure shows up only for some tiles.</>}
          fix={<>Copy the shape and type combination from the programming guide. Keep every stride a multiple of 8 halves (the 24 and 72 above), assert alignment on the host, and run <code>compute-sanitizer</code> on a small case.</>} />

        <GoesWrong title="Accumulating in FP16 overflows"
          symptom={<>Outputs contain <code>inf</code> or <code>nan</code> for large K, but the same kernel is fine at K = 256. Smaller inputs may instead give results that drift from the FP32 reference.</>}
          cause={<>FP16 tops out at 65,504. A sum of thousands of products of order 10 passes that. Even before overflow, adding small terms to a large partial sum in 10 mantissa bits drops them. The kernel above avoids this by using a <code>float</code> accumulator fragment.</>}
          fix={<>Use an FP32 accumulator (the <code>float</code> in <code>fragment&lt;accumulator, ..., float&gt;</code>) and convert to FP16 only when you store. Scale inputs if they are huge.</>} />

        <H3>Below WMMA: mma.sync and ldmatrix</H3>
        <p>WMMA hides the register layout. The PTX instruction <code>mma.sync.aligned.m16n8k16.row.col.f32.f16.f16.f32</code> exposes it: each lane supplies 4 registers of packed halves for A, 2 for B and 4 FP32 accumulators, in a layout fixed by the PTX documentation. The companion <Term id="ldmatrix">ldmatrix</Term> instruction loads 8×8 half tiles from shared memory directly into that layout, with each lane providing one row address. Libraries such as CUTLASS use these because they allow control over swizzled shared-memory layouts that avoid bank conflicts, which <code>load_matrix_sync</code> cannot express.</p>

        <H3>Ampere: cp.async and multi-stage pipelines</H3>
        <p>In Kernel 3 a load goes global memory to a register to shared memory, and the thread stalls until the register fills. Ampere (sm_80) adds <Term id="cp-async"><code>cp.async</code></Term>, which copies 4, 8 or 16 bytes from global to shared memory <em>without passing through registers</em> and without blocking the thread. Copies are grouped with <code>commit_group</code> and awaited with <code>wait_group N</code> (wait until at most N groups are still pending). That lets you load tile k+1 while the Tensor Cores work on tile k. With S shared-memory buffers (stages) you keep S-1 loads in flight, a <Term id="software-pipelining">software pipeline</Term>.</p>

      <Code lang="cpp" file="cp_async_pipeline_sketch.cu  (helpers + control-flow sketch)">{String.raw`
// Helpers (sm_80+). 16-byte copies need 16-byte aligned source and destination.
__device__ __forceinline__ void cp_async16(void* smem_dst, const void* gmem_src) {
    unsigned s = static_cast<unsigned>(__cvta_generic_to_shared(smem_dst));
    asm volatile("cp.async.cg.shared.global [%0], [%1], 16;\n" :: "r"(s), "l"(gmem_src));
}
__device__ __forceinline__ void cp_async_commit() { asm volatile("cp.async.commit_group;\n" ::); }
template <int N>
__device__ __forceinline__ void cp_async_wait() { asm volatile("cp.async.wait_group %0;\n" :: "n"(N)); }

// SKETCH of the main loop with STAGES shared buffers. load_tile(kt, buf) issues cp_async16 for
// tile kt into buffer buf; compute_tile(buf) runs the MMAs on a buffer. Both are placeholders.
//
//   for (int s = 0; s < STAGES - 1; ++s) { if (s < nk) load_tile(s, s); cp_async_commit(); }
//   for (int kt = 0; kt < nk; ++kt) {
//       cp_async_wait<STAGES - 2>();      // the group holding tile kt has landed
//       __syncthreads();                  // visible to all threads, and everyone finished tile kt-1
//       int nxt = kt + STAGES - 1;        // this buffer == (kt - 1) % STAGES, just freed
//       if (nxt < nk) load_tile(nxt, nxt % STAGES);
//       cp_async_commit();                // commit even when empty, to keep group counting uniform
//       compute_tile(kt % STAGES);
//   }
`}</Code>

        <GoesWrong title="cp.async read before wait_group"
          symptom={<>The multi-stage kernel gives results that differ from run to run, and the error shrinks or vanishes if you add a long delay before the compute step. Some output tiles look like they were computed from the previous iteration's data.</>}
          cause={<><code>cp.async</code> returns immediately. If a thread calls <code>compute_tile</code> before <code>cp.async.wait_group</code> has retired the group holding that tile, the Tensor Core reads stale shared memory. Calling <code>wait_group</code> but skipping the <code>__syncthreads()</code> after it has the same effect, because other threads' copies may not be visible yet.</>}
          fix={<>Follow the order in the sketch: <code>wait_group</code>, then <code>__syncthreads()</code>, then compute. Commit a group every iteration even when it is empty so that the count N in <code>wait_group N</code> stays correct.</>} />

        <H3>Hopper: TMA, wgmma and warp specialization (conceptual)</H3>
        <p>Hopper (sm_90) pushes the same idea further, replacing three things. Details differ between CUDA and CUTLASS versions, so read this as the concept, not an API.</p>
        <ul>
          <li><strong><Term id="tma">TMA</Term> (Tensor Memory Accelerator).</strong> One thread issues a bulk copy of a whole multi-dimensional tile, described by a tensor map built on the host. A dedicated engine generates the addresses, handles out-of-bounds, can apply a swizzle, and signals completion through an <code>mbarrier</code> in shared memory. Address computation and copy instructions stop consuming the compute warps' issue slots.</li>
          <li><strong><Term id="wgmma">wgmma</Term>.</strong> An MMA issued by a <em>warpgroup</em> (4 warps, 128 threads), asynchronous, reading B (and optionally A) directly from shared memory, with accumulators in registers. Tile shapes are larger, such as 64×N×16 per instruction. The issuing threads can proceed and wait later.</li>
          <li><strong><Term id="warp-specialization">Warp specialization</Term>.</strong> Different warps play different roles. A producer warp issues TMA loads into a ring of shared-memory stages and waits for a stage to be freed. Consumer warpgroups wait for a stage to fill, run wgmma on it, then release it. Producers need few registers and consumers need many, so kernels shift the register allocation between them with <code>setmaxnreg</code>.</li>
        </ul>
        <InTheWild title="FlashAttention-3 is built from these Hopper pieces">
          <p>The FlashAttention-3 paper (Shah, Bikshandi, Zhang, Thakkar, Ramani, Dao, 2024) says it uses the CUTLASS abstractions for WGMMA and TMA, and a producer-consumer split of warps with a ping-pong schedule between warpgroups, to overlap softmax with the matmuls on H100. It defines a warpgroup as four contiguous warps. The same ingredients as this section, applied to attention.</p>
        </InTheWild>

        <p>The animation shows the producer and consumer protocol on a ring of shared-memory stages. Each stage has two states in the real implementation, one barrier meaning &ldquo;full&rdquo; (producer to consumer) and one meaning &ldquo;empty&rdquo; (consumer back to producer). Pick a stage count and see how much of the time the Tensor Cores are busy. The timings are made-up units (a load takes 3 ticks, a compute 2), so the point is the shape of the effect, not the numbers.</p>

        <PipelineRingFigure />

        <InPractice>
          <p>For ordinary FP16 or BF16 matmuls you will not write this by hand: <code>torch.matmul</code> already reaches Tensor Cores through cuBLAS. What this page changes is how you choose. Use a half-precision dtype with FP32 accumulation, keep dimensions multiples of 8, and expect the memory system, not the math, to be the limit. Hand-written Tensor Core kernels pay off only for fused or unusual shapes, and then through CUTLASS or Triton rather than raw WMMA.</p>
        </InPractice>

        <Checks>
          <Check q={<>A single 16×8×16 mma.sync does how many MACs, and how many FFMA instructions would a warp need for the same work?</>}><p>16·8·16 = 2048 MACs. A warp-wide FFMA does 32 MACs, so 64 FFMA instructions.</p></Check>
          <Check q={<>In the cp.async loop, why is it safe to overwrite buffer <code>(kt-1) % STAGES</code> after the barrier?</>}><p>Every thread reaches that iteration's <code>__syncthreads()</code> only after finishing <code>compute_tile(kt-1)</code>, so no one is still reading that buffer.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'NVIDIA Hopper Architecture In-Depth (NVIDIA Technical Blog)', href: 'https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/', why: 'The official tour of TMA, thread block clusters and the Hopper SM.' },
          { title: 'FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision (Shah et al., 2024)', href: 'https://arxiv.org/abs/2407.08608', why: 'Section 3.1 shows warp specialization and ping-pong scheduling used on real kernels.' },
        ]} />
    </div>
  )
}
