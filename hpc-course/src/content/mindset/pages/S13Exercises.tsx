import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, InPractice, Refresher, Term } from '../../../components'
import '../mindset.css'

export default function S13Exercises() {
  return (
    <div className="mnd">
      <Refresher>
        <p>Each exercise points at a page: <Link to="/deep/mindset/04-index-math">index math</Link>, <Link to="/deep/mindset/07-patterns">patterns</Link>, <Link to="/deep/mindset/08-warp-level">warp tools</Link>, <Link to="/deep/mindset/09-triton-mindset">Triton</Link> and the <Link to="/deep/mindset/11-decision-framework">decision framework</Link>. Write the <Link to="/deep/mindset/01-inversion#three-decisions-for-every-kernel">three decisions</Link> as a comment first. Use <Link to="/deep/mindset/12-debugging">page 12</Link> when a result looks wrong.</p>
      </Refresher>
      <ol className="body">
        <li><strong>Warm-up: index math.</strong> Write a kernel that fills a 2D array with <code>row * 1000 + col</code> using a 2D launch, for a 100 × 70 array. Verify on the CPU. Then deliberately swap x and y in the mapping and time both on 8192 × 8192.</li>
        <li><strong>Grid-stride copy.</strong> Write a copy kernel with a <Term id="grid-stride-loop">grid-stride loop</Term> and compare scalar, <code>float2</code> and <code>float4</code> versions. At what point does each saturate HBM bandwidth? Plot GB/s against grid size.</li>
        <li><strong>Block sum.</strong> Implement <code>reduce_smem</code> and <code>reduce_shfl</code>. Verify against <code>torch.sum</code> using a relative tolerance. Make the result deterministic with the two-pass version, and show it is bitwise identical across 100 runs.</li>
        <li><strong>Transpose and conflicts.</strong> Implement the naive and tiled transposes. Measure effective bandwidth. Remove the <code>+ 1</code> padding and use Nsight Compute to read the bank-conflict count.</li>
        <li><strong>Softmax two ways.</strong> Write a Triton softmax and a CUDA warp-per-row softmax. Find the shape crossover, in <code>cols</code>, where each beats the other. Explain the result with the three decisions.</li>
        <li><strong>Mask the tail.</strong> Write a Triton kernel for a row-wise <code>sum</code> of a (rows, cols) tensor with cols = 1,000. Show that omitting <code>other=0.0</code> gives wrong answers, and explain why it may still sometimes look right.</li>
        <li><strong>Warp compaction.</strong> Implement <code>filter_positive</code>, then compare against <code>torch.masked_select</code>. How does the order of the output differ? Make the order stable with a block-level scan.</li>
        <li><strong>LayerNorm.</strong> Write a fused LayerNorm forward in Triton (mean, variance, normalize, scale and shift) with one program per row. State bytes moved and the bandwidth floor for 8192 × 4096 fp16 input.</li>
        <li><strong>Histogram.</strong> Write a CUDA histogram of 8-bit values with shared-memory sub-histograms per block, then merge with global atomics. Measure the effect of skewed data (all values equal) and fix it with <code>__match_any_sync</code>.</li>
        <li><strong>Hard: tiled matmul in both languages.</strong> Write the shared-memory tiled SGEMM in CUDA and the <code>tl.dot</code> kernel in Triton. For M = N = K = 4096, report TFLOP/s for each against cuBLAS and state the ownership and staging of each. Then read <Link to="/deep/matmul/00-setup">Matmul, Kernel by Kernel</Link> and identify which rungs your Triton kernel gets for free.</li>
        <li><strong>Hard: online softmax over long rows.</strong> Rows of 200,000 elements do not fit in registers. Implement a chunked Triton or CUDA version with the (m, d) update, and verify it against <code>torch.softmax</code>. Then read <Link to="/deep/flash/02-online-softmax">FlashAttention, Step by Step</Link> to see where this same update appears.</li>
      </ol>
      <GoesWrong title="Benchmarking a number that is not the kernel"
        symptom={<>Your Triton softmax looks 50 times slower than <code>torch.softmax</code> on the first call, or your CUDA kernel reports 5 microseconds for 268 MB of traffic, which would beat the HBM limit.</>}
        cause={<>Kernel launches are asynchronous, so a host timer that does not synchronize measures the launch only. The first Triton call also includes JIT compilation, and an autotuned kernel includes the search.</>}
        fix={<>Warm up once, synchronize before and after (<code>torch.cuda.synchronize()</code>, or CUDA events), and use <code>triton.testing.do_bench</code> for Triton. Then compare bytes divided by time with your roofline floor.</>} />
      <InPractice>
        <p>For each exercise, write the bandwidth or FLOP/s floor before you run it, then report achieved over floor. A kernel at 30% of the floor has a diagnosable cause on page 11, and that habit transfers to real work such as a batched detector's preprocessing step.</p>
      </InPractice>
      <Checks title="Answers to think about">
        <Check q={<>Exercise 2: what do you expect for scalar versus <code>float4</code>?</>}>
            <p>On a bandwidth-bound copy, scalar loads with enough warps in flight can still reach near peak, but they need more resident warps and issue more instructions. Vectorized loads reach it with fewer threads. The gap is larger on devices with smaller occupancy or when the kernel does extra arithmetic per element.</p>
        </Check>
        <Check q={<>Exercise 6: why can the missing <code>other</code> look right?</>}>
            <p>Masked lanes are undefined, not necessarily nonzero. They often happen to hold zero or a stale register, so the bug stays hidden until a different tile size or compiler version changes the register contents.</p>
        </Check>
      </Checks>
      <FurtherReading items={[
        { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The model for exercise 10: each step is one decision, measured.' },
        { title: 'Triton tutorials', href: 'https://triton-lang.org/main/getting-started/tutorials/index.html', why: 'Reference solutions in the same style for the softmax, LayerNorm and matmul exercises.' },
      ]} />
      <p className="foot">Hardware figures are typical or vendor-published values for H100-class parts, rounded, and vary by chip and generation. Latency numbers are approximate orders of magnitude. Measure on your own machine before relying on any of them.</p>
    </div>
  )
}
