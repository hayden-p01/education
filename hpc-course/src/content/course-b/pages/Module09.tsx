import { Link } from 'react-router-dom'
import { FurtherReading, GoesWrong, H3, InPractice, Note, Refresher, Table, Term } from '../../../components'
import '../course-b.css'

export default function Module09() {
  return (
    <div className="m09">
      <Refresher>
        <p>
          This page revisits every level: <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">the roofline</Link>, <Link to="/course/05-mpi#cost-model-latency-plus-bandwidth">the latency-plus-bandwidth cost model</Link>, <Link to="/course/06-cuda#the-execution-model">the CUDA execution model</Link>, <Link to="/course/07-triton#fusion-the-main-win">fusion</Link> and <Link to="/course/08-ai-silicon#inference-is-a-memory-problem">the memory-bound decode</Link>. Skim the table first, then use the plan.
        </p>
      </Refresher>
      <H3>One LLM training step, level by level</H3>
      <Table>
        <thead><tr><th>What happens</th><th>Level / Flynn class</th><th>Module</th></tr></thead>
        <tbody>
          <tr><td>Data-loader workers tokenize and pack the next batch while the GPU trains</td><td>CPU threads (MIMD, shared memory); SIMD inside the tokenizer</td><td><Link to="/course/03-simd">03</Link>, <Link to="/course/04-threads">04</Link></td></tr>
          <tr><td>The batch is split across 1,000+ GPUs; gradients are averaged at the end of the step</td><td>Cluster (MIMD, distributed): <Term id="data-parallelism">data parallel</Term> / FSDP, <Term id="nccl">NCCL</Term> <Term id="allreduce">all-reduce</Term> and reduce-scatter</td><td><Link to="/course/05-mpi">05</Link></td></tr>
          <tr><td>Each big weight matrix is split across the 8 GPUs of a node</td><td><Term id="tensor-parallelism">Tensor parallel</Term> over NVLink</td><td><Link to="/course/05-mpi">05</Link></td></tr>
          <tr><td>Each GEMM is cut into 128×128 tiles, one per thread block, spread over 132 SMs</td><td>GPU grid of blocks</td><td><Link to="/course/06-cuda">06</Link></td></tr>
          <tr><td>Inside a block, <Term id="warp">warps</Term> issue <Term id="tensor-core">Tensor Core</Term> MMAs on <Term id="bfloat16">BF16</Term>/FP8 fragments</td><td>SIMT warps; matrix units</td><td><Link to="/course/06-cuda">06</Link>, <Link to="/course/08-ai-silicon">08</Link></td></tr>
          <tr><td>Attention runs as one fused <Term id="flashattention">FlashAttention</Term> kernel; norms and activations are fused by torch.compile into Triton</td><td>Tile programming, IO-aware fusion</td><td><Link to="/course/07-triton">07</Link></td></tr>
          <tr><td>Every choice above is justified by where the kernel sits on the <Term id="roofline-model">roofline</Term></td><td>Memory hierarchy</td><td><Link to="/course/02-memory-roofline">02</Link></td></tr>
        </tbody>
      </Table>

      <Note label="The five ideas to keep">
        <ol>
          <li><strong>Latency vs throughput</strong>: hardware has more throughput than one dependency chain can use, so expose independent work (Little's law).</li>
          <li><strong>Data movement dominates</strong>: count bytes before FLOPs, and use the roofline to decide what to optimize.</li>
          <li><strong>Tiling</strong>: reuse data at every level of the hierarchy. It's the same pattern in CPU caches, CUDA shared memory, Triton blocks and systolic arrays.</li>
          <li><strong>SPMD</strong>: one program, many copies, each asking "who am I?" (thread id, rank, program id).</li>
          <li><strong>Communication has a cost model</strong>: α + n/β, and the right collective for each kind of parallelism.</li>
        </ol>
      </Note>

      <GoesWrong
        title="Optimizing the level that is not the bottleneck"
        symptom={<>Two weeks of work make a custom attention kernel 1.5× faster, and the training step time barely moves. A profile shows the GPU idle between kernels while the data-loader workers run flat out.</>}
        cause={<>Nobody profiled first. The kernel was 3% of the step, so even an infinitely fast kernel could save at most 3% (Amdahl's law). The real cost was a loader that could not feed the GPU, so the GPU waited on the CPU.</>}
        fix={<>Profile top-down. Nsight Systems shows the timeline and the gaps (loader, copies, launches, communication). Only then open Nsight Compute on the few kernels that dominate, and place each on the roofline before touching it. Fix the biggest slice of the step first, whichever module it belongs to.</>}
      />

      <H3>A suggested 8-week plan</H3>
      <Table>
        <thead><tr><th>Week</th><th>Focus</th><th>Deliverable</th></tr></thead>
        <tbody>
          <tr><td className="num">1</td><td>Modules 1–2: ILP, caches, roofline</td><td>CPU matmul: naive → loop-reordered → tiled, with a GFLOP/s chart</td></tr>
          <tr><td className="num">2</td><td>Module 3: SIMD</td><td>NEON/AVX micro-kernel for the matmul; reach 30%+ of single-core peak</td></tr>
          <tr><td className="num">3</td><td>Module 4: threads, OpenMP</td><td>Multithreaded matmul and a scaling plot; explain where it bends</td></tr>
          <tr><td className="num">4</td><td>Module 5: MPI, collectives</td><td>Your own ring all-reduce, checked against MPI_Allreduce; α/β fit</td></tr>
          <tr><td className="num">5</td><td>Module 6: CUDA basics</td><td>Reduction and softmax kernels; profile them with Nsight Compute</td></tr>
          <tr><td className="num">6</td><td>Module 6: CUDA matmul</td><td>Follow Boehm's steps up to register tiling, and compare with cuBLAS</td></tr>
          <tr><td className="num">7</td><td>Module 7: Triton</td><td>Fused softmax, matmul and an RMSNorm; then read the FlashAttention tutorial</td></tr>
          <tr><td className="num">8</td><td>Module 8 + capstone</td><td>Profile a small transformer with torch.compile; find its top 3 kernels and their roofline position</td></tr>
        </tbody>
      </Table>

      <InPractice title="Order of attack">
        <ul>
          <li>Measure the whole step before any kernel: where does wall-clock time go?</li>
          <li>Fix the largest slice at the cheapest level first: data loading, batch size, <code>torch.compile</code>, then communication overlap, then a custom kernel.</li>
          <li>For each kernel, compute bytes and FLOPs, find its roofline position, and fuse or tile only if it is memory-bound.</li>
          <li>Re-measure after every change. A speedup that does not show up in step time is not a speedup.</li>
        </ul>
      </InPractice>

      <H3>Deep dives</H3>
      <ul className="m09-deep">
        <li><Link to="/deep/mindset">Thinking in Threads and Tiles</Link><span>covers the CUDA and Triton mental model, from threads and warps to tiles.</span></li>
        <li><Link to="/deep/matmul">Matmul, Kernel by Kernel</Link><span>walks an SGEMM optimization ladder up to warptiling and Tensor Cores, plus Triton.</span></li>
        <li><Link to="/deep/flash">FlashAttention, Step by Step</Link><span>covers online softmax, the tiled algorithm, a Triton kernel, FA2 and FA3.</span></li>
      </ul>

      <H3>References</H3>
      <ul className="refs">
        <li><strong>Books.</strong> Hennessy &amp; Patterson, <em>Computer Architecture: A Quantitative Approach</em>. Hwu, Kirk &amp; El Hajj, <em>Programming Massively Parallel Processors</em> (4th ed.).</li>
        <li>Ulrich Drepper, <a href="https://people.freebsd.org/~lstewart/articles/cpumemory.pdf">What Every Programmer Should Know About Memory</a>.</li>
        <li>Williams, Waterman &amp; Patterson, <a href="https://dl.acm.org/doi/10.1145/1498765.1498785">Roofline: An Insightful Visual Performance Model</a> (CACM 2009).</li>
        <li><a href="https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html">Intel Intrinsics Guide</a> and <a href="https://godbolt.org">Compiler Explorer</a>.</li>
        <li><a href="https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html">CUDA C++ Programming Guide</a>.</li>
        <li>Simon Boehm, <a href="https://siboehm.com/articles/22/CUDA-MMM">How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance</a>.</li>
        <li><a href="https://github.com/gpu-mode/lectures">GPU MODE lectures</a>: a community course on CUDA, Triton and kernels.</li>
        <li><a href="https://triton-lang.org/main/getting-started/tutorials/index.html">Triton tutorials</a>.</li>
        <li>Dao et al., <a href="https://arxiv.org/abs/2205.14135">FlashAttention</a> (2022).</li>
        <li>Jouppi et al., <a href="https://arxiv.org/abs/1704.04760">In-Datacenter Performance Analysis of a Tensor Processing Unit</a> (2017).</li>
        <li>Google DeepMind, <a href="https://jax-ml.github.io/scaling-book/">How to Scale Your Model</a>: rooflines, sharding and TPUs for LLMs.</li>
        <li>Hugging Face, <a href="https://huggingface.co/spaces/nanotron/ultrascale-playbook">The Ultra-Scale Playbook</a>: DP, TP, PP and FSDP in practice.</li>
        <li>Jalapeño: <a href="https://openai.com/index/jalapeno-first-results/">OpenAI announcement</a>, <a href="https://techcrunch.com/2026/08/25/openais-jalapeno-chip-is-built-for-fast-inference-at-scale-benchmarks-show/">TechCrunch</a>, <a href="https://www.servethehome.com/openai-jalapeno-asic-at-hot-chips-2026/">ServeTheHome (Hot Chips 2026)</a>.</li>
      </ul>

      <p className="foot">Hardware figures are typical or vendor-published values, rounded, and vary by chip and generation. Measure on your own machine before relying on any of them.</p>

      <FurtherReading
        items={[
          { title: 'Making Deep Learning Go Brrrr From First Principles', href: 'https://horace.io/brrr_intro.html', why: 'A short guide to finding out whether you are compute-bound, bandwidth-bound or overhead-bound.' },
          { title: 'How to Scale Your Model', href: 'https://jax-ml.github.io/scaling-book/', why: 'Rooflines, sharding and communication for large models, with the same cost-model thinking at cluster scale.' },
        ]}
      />
    </div>
  )
}
