import { Check, Checks, H3 } from '../../../components'
import '../matmul.css'

export default function Libraries() {
  return (
    <div className="mm">


        <H3>CUTLASS and CuTe</H3>
        <p>CUTLASS is NVIDIA's open-source C++ template library for GEMM and related kernels. It breaks a kernel into the pieces you have seen on this page, as reusable and composable parts: the threadblock-level tile shape, the warp-level MMA arrangement, the shared-memory iterators and swizzles, the multi-stage <code>cp.async</code> or TMA pipeline, and the epilogue. Its newer layer, CuTe, is built around a single abstraction, the <strong>layout</strong>: a function from logical coordinates to memory offsets, defined by a nested shape and stride. A tensor is a pointer plus a layout. Partitioning a tile across threads, composing a tile out of Tensor Core fragments, and describing a swizzled shared-memory layout all become operations on layouts. What you get is a way to write the whole ladder, including Tensor Core instructions and TMA copies, without hand-deriving every index expression of Kernel 8, and without losing control of the mapping.</p>

        <H3>How cuBLAS and cuBLASLt choose a kernel</H3>
        <ul>
          <li><strong>Heuristics.</strong> The library holds many kernels, tuned per architecture, precision and tile shape. At call time a heuristic picks one from M, N, K, transposes, data types, alignment and the GPU. With cuBLASLt you can query the ranked candidates (<code>cublasLtMatmulAlgoGetHeuristic</code>) and cache the choice.</li>
          <li><strong>Split-K for skinny shapes.</strong> A 128×128 tile kernel on a 128×128 output with K = 65,536 launches one block, using one SM of 84 or 108 while the rest idle. Split-K divides K among several blocks, each producing a partial C, then adds the partials (in a second pass or with atomics). It trades extra traffic for parallelism. Related are stream-K schedulers, which balance the K iterations across SMs without fixed splits.</li>
          <li><strong>Epilogue fusion.</strong> The write of C is the cheapest place to also add a bias, apply ReLU or GELU, scale, or convert precision, because the values are still in registers. cuBLASLt exposes these as epilogue options on <code>cublasLtMatmul</code>. It saves a full read and write of C versus a separate kernel, which matters because after the GEMM the elementwise op is memory-bound.</li>
          <li><strong>Mixed precision.</strong> <code>cublasGemmEx</code> and cuBLASLt choose input, compute and output types independently, such as FP16 inputs with FP32 compute, or FP8 on supporting hardware.</li>
        </ul>

        <Checks>
          <Check q={<>M = N = 256, K = 100,000, tiles are 128×128, GPU has 108 SMs. How many blocks, and why is that bad?</>}><p>4 blocks, so at most 4 of 108 SMs work, each walking all of K sequentially. Split-K with, say, 16 slices gives 64 blocks and uses far more of the machine.</p></Check>
        </Checks>
    </div>
  )
}
