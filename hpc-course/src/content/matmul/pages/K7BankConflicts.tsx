import { Check, Checks, H3, Note } from '../../../components'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function K7BankConflicts() {
  return (
    <div className="mm">


        <H3>Bank conflicts</H3>
        <p>Shared memory is split into 32 banks, each 4 bytes wide; address <code>a</code> (in floats) lives in bank <code>a % 32</code>. A warp's 32 accesses are served in one pass if they hit 32 different banks (or the same word, which broadcasts). If two lanes hit different words in the same bank, the access takes two passes: a 2-way conflict, and so on. In Kernel 6 the transposed stores into As and the row-major reads in the earlier kernels produce such patterns. The standard remedies are <strong>padding</strong> (add 1 or 4 floats at the end of each row so successive rows shift by a bank) and <strong>swizzling</strong> (XOR the column index with a function of the row). Boehm describes two such attempts that removed the conflicts but were slower overall, so he does not include them in his sequence. That is a useful lesson: removing a conflict can cost extra instructions or break vectorization.</p>

        <H3>Autotuning</H3>
        <p>BM, BN, BK, TM, TN trade registers, shared memory, occupancy and reuse against each other (the calculator in <Link to="/deep/matmul/00-setup">section 00</Link> shows the constraints). The best combination depends on the GPU, so the practical approach is to enumerate legal combinations at compile time, benchmark them, and keep the winner. Boehm reports that on his A6000 the best setting was BM = BN = 128, BK = 16, TM = TN = 8, a few percent better than his hand-picked starting point, and that the same setting was noticeably worse than the autotuner's best on an A100. Tuned parameters do not transfer between GPUs.</p>

        <Note label="Numbering"><p>This page folds those two steps into one &ldquo;K7&rdquo; stop. Boehm's article numbers the sequence 1 to 6, then 9 (autotuning) and 10 (warptiling), because his kernels 7 and 8 were the bank-conflict attempts he left out. His measured number for the autotuned kernel is in the <Link to="/deep/matmul/09-ladder">ladder chart</Link>.</p></Note>

        <Checks>
          <Check q={<>A warp reads <code>As[lane * 32]</code>. How many ways is the bank conflict?</>}><p>Bank = (lane·32) % 32 = 0 for every lane, 32 different words in one bank: a 32-way conflict, 32 passes. Padding the row length to 33 turns the bank into <code>lane % 32</code>: conflict-free.</p></Check>
        </Checks>
    </div>
  )
}
