import { Table } from '../../../components'
import { LadderChart } from '../figures'
import '../matmul.css'

export default function Ladder() {
  return (
    <div className="mm">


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

        <p>Two readings of the table. The first three steps change <em>how</em> memory is accessed (pattern, then reuse), and the middle steps change <em>how much work each loaded value does</em>. The big multipliers come while the kernel is still limited by traffic or load issue. The last few steps are polishing a kernel that is already close to FMA-bound, so each step is worth 10% or less.</p>
    </div>
  )
}
