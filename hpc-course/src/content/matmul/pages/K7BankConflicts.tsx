import { Check, Checks, H3, Note, Refresher, GoesWrong, InTheWild, InPractice, FurtherReading, Term } from '../../../components'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function K7BankConflicts() {
  return (
    <div className="mm">
      <Refresher>
        <p><Link to="/deep/matmul/k6-vectorized">Kernel 6</Link> stores A transposed so register loads are contiguous. The 32-bank rule is in <Link to="/deep/mindset/06-memory-spaces#shared-memory-32-banks-and-conflicts">shared memory: 32 banks and conflicts</Link>, and the parameters being tuned are the ones from <Link to="/deep/matmul/k5-2d-blocktiling">Kernel 5</Link>.</p>
      </Refresher>

        <H3>Bank conflicts</H3>
        <p>Shared memory is split into 32 banks, each 4 bytes wide; address <code>a</code> (in floats) lives in bank <code>a % 32</code>. A warp's 32 accesses are served in one pass if they hit 32 different banks (or the same word, which broadcasts). If two lanes hit different words in the same bank, the access takes two passes: a 2-way <Term id="bank-conflict">conflict</Term>, and so on. In Kernel 6 the transposed stores into As and the row-major reads in the earlier kernels produce such patterns. The standard remedies are <strong><Term id="smem-padding">padding</Term></strong> (add 1 or 4 floats at the end of each row so successive rows shift by a bank) and <strong><Term id="swizzling">swizzling</Term></strong> (XOR the column index with a function of the row). Boehm describes two such attempts that removed the conflicts but were slower overall, so he does not include them in his sequence. That is a useful lesson: removing a conflict can cost extra instructions or break vectorization.</p>

        <GoesWrong title="Padding that destroys the float4 alignment"
          symptom={<>After padding As rows by 1 float, Nsight Compute shows fewer bank conflicts but the compiler now emits scalar shared loads, or a vector load faults with a misaligned address, and the kernel is slower overall.</>}
          cause={<>A 16-byte shared load needs a 16-byte aligned address. A row stride of BM + 1 floats shifts every other row off that boundary. Boehm also reports two conflict-removal attempts that were slower than Kernel 6.</>}
          fix={<>Pad by 4 floats so rows stay 16-byte aligned, or use an XOR swizzle. Measure each variant against the unpadded kernel, since fewer conflicts do not guarantee more GFLOP/s.</>} />

        <H3>Autotuning</H3>
        <p>BM, BN, BK, TM, TN trade registers, shared memory, occupancy and reuse against each other (the calculator in <Link to="/deep/matmul/00-setup">section 00</Link> shows the constraints). The best combination depends on the GPU, so the practical approach is to enumerate legal combinations at compile time, benchmark them (<Term id="autotuning">autotuning</Term>), and keep the winner. Boehm reports that on his A6000 the best setting was BM = BN = 128, BK = 16, TM = TN = 8, a few percent better than his hand-picked starting point, and that the same setting was noticeably worse than the autotuner's best on an A100. Tuned parameters do not transfer between GPUs.</p>

        <GoesWrong title="Tuned parameters carried to another GPU"
          symptom={<>The autotuned configuration from your dev card runs noticeably slower than the best configuration on the cloud GPU.</>}
          cause={<>Registers, shared memory, SM count and clocks differ by architecture, so the best BM, BN, BK, TM and TN differ too. Boehm saw this between an RTX A6000 and an A100.</>}
          fix={<>Re-run the tuner on each target GPU and store the result keyed by device, as libraries do with per-architecture tables.</>} />
        <InTheWild title="cuBLASLt chooses a tile shape per problem">
          <p>cuBLASLt exposes algorithm configuration, including tile shape (the header defines options such as <code>CUBLASLT_MATMUL_TILE_128x128</code>). <code>cublasLtMatmulAlgoGetHeuristic</code> returns ranked candidate algorithms for a given problem, and NVIDIA notes that autotuning over the candidates can find a faster one than the default choice. The selection logic itself is not public.</p>
        </InTheWild>
        <InPractice>
          <p>Treat a tile configuration as a per-device, per-shape setting. Bank-conflict fixes are worth it only when the profiler shows them, and only if the measured time improves. Cache tuned results by GPU model and problem size, and re-tune when you change hardware.</p>
        </InPractice>

        <Note label="Numbering"><p>This page folds those two steps into one &ldquo;K7&rdquo; stop. Boehm's article numbers the sequence 1 to 6, then 9 (autotuning) and 10 (warptiling), because his kernels 7 and 8 were the bank-conflict attempts he left out. His measured number for the autotuned kernel is in the <Link to="/deep/matmul/09-ladder">ladder chart</Link>.</p></Note>

        <Checks>
          <Check q={<>A warp reads <code>As[lane * 32]</code>. How many ways is the bank conflict?</>}><p>Bank = (lane·32) % 32 = 0 for every lane, 32 different words in one bank: a 32-way conflict, 32 passes. Padding the row length to 33 turns the bank into <code>lane % 32</code>: conflict-free.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The post this whole ladder follows, with the profiler views behind each step.' },
          { title: 'Improving GEMM Kernel Auto-Tuning Efficiency on NVIDIA GPUs with Heuristics and CUTLASS 4.2', href: 'https://developer.nvidia.com/blog/improving-gemm-kernel-auto-tuning-efficiency-on-nvidia-gpus-with-heuristics-and-cutlass-4-2/', why: 'How NVIDIA frames heuristics versus autotuning for GEMM.' },
        ]} />
    </div>
  )
}
