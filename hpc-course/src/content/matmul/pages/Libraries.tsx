import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, H3, InPractice, InTheWild, ReadingPaper, Refresher, Term } from '../../../components'
import '../matmul.css'

export default function Libraries() {
  return (
    <div className="mm">
      <Refresher>
        <p>The ladder from <Link to="/deep/matmul/k3-shared-memory">K3</Link> to <Link to="/deep/matmul/k8-warptiling">K8</Link> gave you block tiles, warp tiles and register tiles, and <Link to="/deep/matmul/10-tensor-cores">the Tensor Core page</Link> added <Term id="tensor-core">Tensor Core</Term> instructions and multi-stage copies. This page shows how libraries package those same parts.</p>
      </Refresher>

        <H3>CUTLASS and CuTe</H3>
        <p>CUTLASS is NVIDIA's open-source C++ template library for GEMM and related kernels. It breaks a kernel into the pieces you have seen on this page, as reusable and composable parts: the threadblock-level tile shape, the warp-level MMA arrangement, the shared-memory iterators and swizzles, the multi-stage <code>cp.async</code> or TMA pipeline, and the epilogue. Its newer layer, <Term id="cute">CuTe</Term>, is built around a single abstraction, the <strong>layout</strong>: a function from logical coordinates to memory offsets, defined by a nested shape and stride. A tensor is a pointer plus a layout. Partitioning a tile across threads, composing a tile out of Tensor Core fragments, and describing a swizzled shared-memory layout all become operations on layouts. What you get is a way to write the whole ladder, including Tensor Core instructions and TMA copies, without hand-deriving every index expression of Kernel 8, and without losing control of the mapping.</p>

        <ReadingPaper
          paper="CUTLASS docs: Efficient GEMM in CUDA, and CuTe Layouts (NVIDIA)"
          href="https://docs.nvidia.com/cutlass/latest/media/docs/cpp/efficient_gemm.html"
          read={[
            <>"Hierarchical Structure" (threadblock-level, warp-level and thread-level GEMM): the whole ladder as three nested tiles. Start here.</>,
            <>"Epilogue" and "Pipelining": what happens after the K loop, and how loads overlap with math.</>,
            <>"Threadblock Rasterization" and "Parallelized Reductions" (Split K and Sliced K): the two tricks used for L2 reuse and skinny shapes.</>,
            <>The first page of the CuTe docs, "CuTe Layouts" (<a href="https://github.com/NVIDIA/cutlass/blob/main/media/docs/cpp/cute/01_layout.md" target="_blank" rel="noreferrer">01_layout.md on GitHub</a>): read only the part up to the first coordinate-to-index example.</>,
          ]}
          skip={[
            <>The C++ template names and the long list of Resources at the end. They are an API reference, not an idea.</>,
            <>Layout manipulation in CuTe (composition, complement, division). Come back after you can read a shape:stride pair.</>,
          ]}
          notation={[
            [<>Threadblock tile <code>ThreadblockShape::kM, kN, kK</code></>, <>Block tile BM, BN, BK (<Link to="/deep/matmul/k3-shared-memory">K3</Link>)</>, 'The patch of C one thread block owns and the K slice staged in shared memory per step.'],
            [<>Warp tile</>, <>Warp tile (<Link to="/deep/matmul/k8-warptiling">K8</Link>)</>, 'The part of the block tile one warp owns, sized to maximize reuse in registers.'],
            [<>Instruction (<code>mma_instruction</code>)</>, <><code>mma_sync</code> shape, such as 16×8×16</>, 'The innermost matrix operation, on Tensor Cores or CUDA cores.'],
            [<>Epilogue</>, <>The final write of C (alpha, beta, bias)</>, 'Results are staged through shared memory so the global writes are coalesced, and elementwise ops are applied.'],
            [<>Pipelining</>, <>Stages, <code>cp.async</code> ring</>, 'Double-buffered shared-memory tiles and register fragments so loads overlap with math.'],
            [<>Threadblock rasterization</>, <>Grouped program ordering (<Link to="/deep/matmul/12-triton#grouped-program-ordering-and-l2-reuse">Triton page</Link>)</>, 'Mapping consecutive blocks to a packed 2D region of C for last-level cache reuse.'],
            [<>Layout <code>Shape:Stride</code></>, <>Index math such as <code>row * lda + col</code></>, 'A function from coordinates to memory offsets. For (4,8):(1,4), coordinate (i, j) maps to i + 4j, a column-major layout.'],
          ]}
          keyFigure={<>The figure called "Hierarchical GEMM in CUDA" in "Hierarchical Structure". Follow one tile from global memory, to the threadblock tile in shared memory, to warp tiles in registers, to the instruction, and then out through the epilogue. Each level is one rung you climbed above. Read the labels, not the template code.</>}
          claims={[
            [<>Splitting a GEMM into threadblock, warp and instruction tiles maps it onto CUDA's execution model and memory hierarchy.</>, <>The doc's hierarchy figures and descriptions. It is a design document, so it gives no benchmark here.</>],
            [<>Double buffering in shared memory and registers overlaps loads with math.</>, <>The "Software pipeline in CUTLASS" figure and the "Pipelining" section.</>],
            [<>For small M and N with large K, partitioning K across threadblocks raises utilization, at the price of a reduction kernel and workspace memory.</>, <>The "Split K" description. You can check it yourself with the 4 blocks versus 108 SMs exercise below.</>],
          ]}
        />

        <H3>How cuBLAS and cuBLASLt choose a kernel</H3>
        <ul>
          <li><strong>Heuristics.</strong> <Term id="cublas">cuBLAS</Term> holds many kernels, tuned per architecture, precision and tile shape. At call time a heuristic picks one from M, N, K, transposes, data types, alignment and the GPU. With <Term id="cublaslt">cuBLASLt</Term> you can query the ranked candidates (<code>cublasLtMatmulAlgoGetHeuristic</code>) and cache the choice.</li>
          <li><strong><Term id="split-k">Split-K</Term> for skinny shapes.</strong> A 128×128 tile kernel on a 128×128 output with K = 65,536 launches one block, using one SM of 84 or 108 while the rest idle. Split-K divides K among several blocks, each producing a partial C, then adds the partials (in a second pass or with atomics). It trades extra traffic for parallelism. Related are stream-K schedulers, which balance the K iterations across SMs without fixed splits.</li>
          <li><strong>Epilogue fusion.</strong> The write of C is the cheapest place to also add a bias, apply ReLU or GELU, scale, or convert precision, because the values are still in registers. cuBLASLt exposes these as epilogue options on <code>cublasLtMatmul</code>. It saves a full read and write of C versus a separate kernel, which matters because after the GEMM the elementwise op is memory-bound.</li>
          <li><strong>Mixed precision.</strong> <code>cublasGemmEx</code> and cuBLASLt choose input, compute and output types independently, such as FP16 inputs with FP32 compute, or FP8 on supporting hardware.</li>
        </ul>

        <GoesWrong title="Row-major arrays passed to a column-major library"
          symptom={<>You call <code>cublasSgemm</code> with PyTorch-style row-major buffers and get the wrong answer: a transposed result, or garbage with a shape mismatch error when M differs from N.</>}
          cause={<>cuBLAS follows the Fortran convention and stores matrices column-major (the cuBLAS docs, section "Data Layout"). A row-major M×N buffer, read as column-major, is the N×M transpose.</>}
          fix={<>Use the transpose trick. Since C = A·B implies Cᵀ = Bᵀ·Aᵀ, pass B first and A second, swap M and N, and use the row-major leading dimensions. The output buffer is then the row-major C you wanted, with no copies.</>} />

        <GoesWrong title="The heuristic picks a slow kernel for an odd shape"
          symptom={<>On an A100 with 256×128 tiles, M = 2304 and K = 4096, a GEMM at N = 1536 runs near peak, but N = 1544 (barely bigger) takes almost twice as long, or an FP16 GEMM with K = 4091 is far below the neighbouring K = 4096.</>}
          cause={<>NVIDIA's matmul performance guide describes both effects. Dimensions that are not multiples of 16 bytes (8 FP16 elements) hurt efficiency, and tile or wave quantization wastes a mostly empty tile or a mostly idle last wave. Its A100 example: 108 tiles fill the 108 SMs in one wave, and 117 tiles need a second wave that uses 8% of the SMs. The heuristic picks from a fixed menu of kernels and cannot remove the quantization.</>}
          fix={<>Pad M, N and K to multiples of 8 (or 64 on A100), choose batch sizes that map to a full number of waves, and for hot shapes query <code>cublasLtMatmulAlgoGetHeuristic</code> and benchmark several candidates instead of taking the first.</>} />

        <InTheWild title="Who calls what">
          <p>PyTorch sends CUDA matmuls to cuBLAS, and its <code>addmm</code> path can use cuBLASLt to fuse a bias or activation in the epilogue (see <code>aten/src/ATen/native/cuda/Blas.cpp</code>). With <code>torch.compile(mode="max-autotune")</code>, TorchInductor benchmarks Triton template kernels against the cuBLAS call and keeps the fastest, and it can also try CUTLASS and, in recent PyTorch, CuteDSL kernels (PyTorch blog, April 2026). DeepGEMM from DeepSeek is a small FP8 and BF16 GEMM library for Hopper and Blackwell that is JIT-compiled, requires CUTLASS 4.0 or later, and takes ideas from CUTLASS and CuTe without relying on their templates.</p>
        </InTheWild>

        <InPractice>
          <p>Reach for the library first, and look at the shapes before the kernel. Pad dimensions to multiples of 8, keep batch sizes at friendly values, and fuse bias or activation through cuBLASLt epilogues or <code>torch.compile</code> instead of separate elementwise kernels. Read CUTLASS docs when you need to understand why a kernel tile looks the way it does, not to rewrite one.</p>
        </InPractice>

        <Checks>
          <Check q={<>M = N = 256, K = 100,000, tiles are 128×128, GPU has 108 SMs. How many blocks, and why is that bad?</>}><p>4 blocks, so at most 4 of 108 SMs work, each walking all of K sequentially. Split-K with, say, 16 slices gives 64 blocks and uses far more of the machine.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'CUTLASS: Efficient GEMM in CUDA (NVIDIA)', href: 'https://docs.nvidia.com/cutlass/latest/media/docs/cpp/efficient_gemm.html', why: 'The hierarchy of threadblock, warp and instruction tiles, with epilogue and pipelining.' },
          { title: 'CuTe Layouts (NVIDIA/cutlass on GitHub)', href: 'https://github.com/NVIDIA/cutlass/blob/main/media/docs/cpp/cute/01_layout.md', why: 'The shape and stride idea that the rest of CuTe is built on.' },
          { title: 'Matrix Multiplication Background User Guide (NVIDIA)', href: 'https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html', why: 'Tile and wave quantization and alignment rules, with numbers.' },
        ]} />
    </div>
  )
}
