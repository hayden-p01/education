import { Link } from 'react-router-dom'
import { FurtherReading, GoesWrong, InPractice, Refresher, Table, Term } from '../../../components'
import { LadderChart } from '../figures'
import '../matmul.css'

export default function Ladder() {
  return (
    <div className="mm">
      <Refresher>
        <p>Kernels <Link to="/deep/matmul/k1-naive">K1</Link> to <Link to="/deep/matmul/k8-warptiling">K8</Link> each fixed one bottleneck, and <Link to="/deep/matmul/00-setup#the-host-harness">the harness</Link> times them all the same way. Here we line up the measured <Term id="gflops">GFLOP/s</Term> against <Term id="cublas">cuBLAS</Term>. The <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">roofline</Link> explains why the early steps gain the most.</p>
      </Refresher>

        <p>These numbers are from Simon Boehm's article <a href="https://siboehm.com/articles/22/CUDA-MMM" target="_blank" rel="noopener noreferrer">How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance</a>. They were measured by him on an NVIDIA RTX A6000 with FP32 matrices (his naive-kernel benchmark uses 4092² matrices), with cuBLAS at 23249.6 GFLOP/s as the 100% reference. I re-read his summary table to copy them. His kernel code is different from the code on this page, and his article text mentions an A100 for a few absolute figures, so use these as an illustration of the shape of the curve, not as a benchmark for your GPU. Your own numbers from the harness will differ.</p>

        <LadderChart />

        <Table>
          <thead><tr><th>Step</th><th>This page</th><th>His #</th><th>GFLOP/s</th><th>% of cuBLAS</th><th>Gain over previous</th></tr></thead>
          <tbody>
            <tr><td>Naive</td><td>K1</td><td className="num">1</td><td className="num">309.0</td><td className="num">1.3%</td><td className="num">baseline</td></tr>
            <tr><td>Global memory coalescing</td><td>K2</td><td className="num">2</td><td className="num">1986.5</td><td className="num">8.5%</td><td className="num">6.4×</td></tr>
            <tr><td>Shared-memory caching</td><td>K3</td><td className="num">3</td><td className="num">2980.3</td><td className="num">12.8%</td><td className="num">1.5×</td></tr>
            <tr><td>1D blocktiling</td><td>K4</td><td className="num">4</td><td className="num">8474.7</td><td className="num">36.5%</td><td className="num">2.8×</td></tr>
            <tr><td>2D blocktiling</td><td>K5</td><td className="num">5</td><td className="num">15971.7</td><td className="num">68.7%</td><td className="num">1.9×</td></tr>
            <tr><td>Vectorized memory access</td><td>K6</td><td className="num">6</td><td className="num">18237.3</td><td className="num">78.4%</td><td className="num">1.14×</td></tr>
            <tr><td>Autotuning</td><td>K7</td><td className="num">9</td><td className="num">19721.0</td><td className="num">84.8%</td><td className="num">1.08×</td></tr>
            <tr><td>Warptiling</td><td>K8</td><td className="num">10</td><td className="num">21779.3</td><td className="num">93.7%</td><td className="num">1.10×</td></tr>
            <tr><td>cuBLAS</td><td>reference</td><td className="num">0</td><td className="num">23249.6</td><td className="num">100%</td><td className="num">1.07×</td></tr>
          </tbody></Table>

        <p>Each row is a <Term id="sgemm">SGEMM</Term> kernel, so the gaps come from memory access and <Term id="tiling">tiling</Term>, not from different arithmetic.</p>

        <p>Two readings of the table. The first three steps change <em>how</em> memory is accessed (pattern, then reuse), and the middle steps change <em>how much work each loaded value does</em>. The big multipliers come while the kernel is still limited by traffic or load issue. The last few steps are polishing a kernel that is already close to FMA-bound, so each step is worth 10% or less.</p>

        <GoesWrong title="Comparing GFLOP/s across sizes or GPUs"
          symptom={<>Your K5 reports 9,000 GFLOP/s at 1024 and 16,000 at 4096, and a colleague's K5 on another card reports 25,000. Someone concludes the code is "2x slower" than the table above.</>}
          cause={<>GFLOP/s depends on the matrix size (small matrices launch few blocks and leave SMs idle, and fixed launch cost is a larger share of the time), on the GPU (the A6000 table is not your card) and on clocks. A 2x seen at 1024 need not appear at 4096, because a different limit binds there. The only comparison that means something is the same shape, same GPU and same clocks, ideally as a percent of cuBLAS on that machine.</>}
          fix={<>Sweep several sizes (for example 512 to 4096) and report each kernel as a fraction of cuBLAS on your own GPU. Quote the size and the device next to every number.</>} />

        <GoesWrong title="Timing a kernel without synchronizing"
          symptom={<>A kernel that should take 2 ms reports 5 microseconds, which implies 50 PFLOP/s, far above the card's peak.</>}
          cause={<>Kernel launches are asynchronous. A host clock around the launch measures only the time to enqueue the work, not to run it. In PyTorch the same mistake is a <code>time.time()</code> pair around <code>torch.matmul</code> with no <code>torch.cuda.synchronize()</code>.</>}
          fix={<>Time with CUDA events recorded around the launches and call <code>cudaEventSynchronize</code> on the end event (or <code>torch.cuda.synchronize()</code> before reading the host clock). Run a few warm-up launches first and average many runs. A number above the hardware peak is always a timing bug.</>} />

        <InPractice>
          <p>Treat a speedup as a statement about one shape on one GPU. Before you trust a custom kernel, benchmark it against cuBLAS (via <code>torch.matmul</code>) at the shapes your model actually uses, for example the batch sizes of your detector's heads, and look at the percent of cuBLAS rather than raw GFLOP/s. Most of the achievable gain sat in the first five steps, so stop where the remaining gain no longer pays for the complexity.</p>
        </InPractice>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The source of the table above, with the reasoning behind each step.' },
          { title: 'Making Deep Learning Go Brrrr From First Principles (Horace He)', href: 'https://horace.io/brrr_intro.html', why: 'How to tell whether your workload is compute-bound, memory-bound or overhead-bound before optimizing.' },
        ]} />
    </div>
  )
}
