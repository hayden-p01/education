import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, H3, InPractice, Note, Refresher, Table, Term } from '../../../components'
import '../mindset.css'

export default function S11Decision() {
  return (
    <div className="mnd">
      <Refresher>
        <p>The checklist applies the <Link to="/deep/mindset/01-inversion#three-decisions-for-every-kernel">three decisions</Link> and the <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">roofline</Link> to a real kernel. Its table of numbers leans on <Link to="/deep/mindset/02-hardware#occupancy-how-many-warps-are-actually-resident">occupancy</Link> and on <Link to="/deep/mindset/06-memory-spaces#shared-memory-32-banks-and-conflicts">bank conflicts</Link>.</p>
      </Refresher>
      <ol className="mnd-checklist">
        <li>
          <div>
            <h4>Write the math and a reference</h4>
            <p>Write the operation as a formula, and implement it as plain PyTorch, NumPy or a CPU loop. This is your test oracle, and it fixes shapes, dtypes and edge cases (empty input, N = 1, non-multiples of the tile).</p>
          </div>
        </li>
        <li>
          <div>
            <h4>Count FLOPs and bytes, place it on the roofline</h4>
            <p><Term id="arithmetic-intensity">Arithmetic intensity</Term> = FLOPs / bytes moved from HBM. Compare with the ridge point of your GPU (an H100's FP32 peak of about 67 TFLOP/s over 3.35 TB/s is about 20 FLOP/byte, so almost every elementwise, reduction and softmax kernel is memory-bound). That tells you the speed limit and what to optimize. See <Link to="/course/02-memory-roofline">course module 02</Link> for the roofline.</p>
          </div>
        </li>
        <li>
          <div>
            <h4>Choose <span className="tag">OWNERSHIP</span> and the tile shape</h4>
            <p>Thread, warp, block or program per output? Tile of how many elements? Check that the launch has several waves of blocks (at least 4 to 8 per SM for latency hiding, so well over 1,000 blocks on a 132-SM chip) and that each owner has enough independent work.</p>
          </div>
        </li>
        <li>
          <div>
            <h4>Plan <span className="tag stg">STAGING</span></h4>
            <p>Does any input element get used by more than one output? If yes, stage it in shared memory or registers. If no, skip staging and focus on coalesced, vectorized global access. Decide tile sizes against the shared-memory and register budget.</p>
          </div>
        </li>
        <li>
          <div>
            <h4>Mark the <span className="tag coop">COOPERATION</span> points</h4>
            <p>List every place where one thread reads what another wrote. Assign the smallest scope: warp (shuffle), block (shared plus barrier), grid (atomic or new kernel). Check every barrier is reached by all threads of its scope.</p>
          </div>
        </li>
        <li>
          <div>
            <h4>Handle tails and masks</h4>
            <p>Guard every global load and store whose index can exceed the shape. Choose the identity value for masked lanes of reductions. Use 64-bit index math when sizes can exceed 2³¹.</p>
          </div>
        </li>
        <li>
          <div>
            <h4>Verify against the reference</h4>
            <p>Test random data and edge shapes (1, 31, 32, 33, 1,000, the tile size ± 1). Use a tolerance appropriate to the dtype. Run <Term id="compute-sanitizer"><code>compute-sanitizer</code></Term> (memcheck and racecheck) on a small case before benchmarking.</p>
          </div>
        </li>
        <li>
          <div>
            <h4>Profile and compare with the limit</h4>
            <p>Compute achieved bandwidth or FLOP/s and divide by the roofline ceiling from step 2. Then ask Nsight Compute why you are below it (table below). Change one thing at a time.</p>
          </div>
        </li>
      </ol>
      <Note label="Worked example: row softmax on 8192 × 4096 fp32">
        <p><strong>1.</strong> Reference: <code>torch.softmax(x, dim=1)</code>. <strong>2.</strong> Bytes: read x and write y once each is 2 × 8192 × 4096 × 4 B = 268 MB. FLOPs are about 5 per element (sub, exp, add, divide, compare), roughly 168 MFLOP. Intensity ≈ 0.6 FLOP/B, far below the ~20 FLOP/B ridge, so it is memory-bound and the floor is 268e6 / 3.35e12 ≈ 80 µs. A kernel that reads x three times from HBM would sit near 3 × 134 + 134 = 536 MB, or 160 µs. <strong>3.</strong> Ownership: 8192 rows give 8192 warps or blocks, enough for 132 SMs. A row of 4096 floats is 16 KB, which fits in registers at 128 floats per thread for a warp, or 16 per thread for a 256-thread block. <strong>4.</strong> Staging: load once into registers, so HBM traffic stays at 268 MB. <strong>5.</strong> Cooperation: two all-reduces (max, sum) in warp or block scope. <strong>6.</strong> Tail: 4096 is a power of two, but test 4095 and 4097. <strong>7.</strong> Test against the reference. <strong>8.</strong> Target 80 µs; investigate if far above.</p>
      </Note>
      <H3>Nsight Compute: which number answers which question</H3>
      <p>Run <Term id="nsight-compute">Nsight Compute</Term> with <code>ncu --set full -o report ./app</code> (or open the GUI), then read these sections. Metric names shift slightly between versions, so use <code>ncu --query-metrics</code> to confirm them on your install.</p>
      <Table>
        <thead>
          <tr><th>Question</th><th>Section or metric to read</th></tr>
        </thead>
        <tbody>
          <tr><td>Am I memory- or compute-bound? How close to the limit?</td><td>"GPU Speed Of Light Throughput": SM % and Memory % of peak. Roofline chart</td></tr>
          <tr><td>Is HBM saturated?</td><td><code>dram__throughput.avg.pct_of_peak_sustained_elapsed</code></td></tr>
          <tr><td>Are my loads coalesced?</td><td>"Memory Workload Analysis"; <code>smsp__sass_average_data_bytes_per_sector_mem_global_op_ld.pct</code> (near 100% is ideal); sectors per request</td></tr>
          <tr><td>Do I have shared-memory bank conflicts?</td><td><code>l1tex__data_bank_conflicts_pipe_lsu_mem_shared</code> versus the number of wavefronts requested</td></tr>
          <tr><td>Is occupancy limiting me, and why?</td><td>"Occupancy": achieved versus theoretical, with the limiter (registers, shared memory, block size). <code>sm__warps_active.avg.pct_of_peak_sustained_active</code></td></tr>
          <tr><td>Why are warps stalled?</td><td>"Warp State Statistics": stall reasons (long scoreboard = waiting on global memory, barrier = <code>__syncthreads</code>, short scoreboard = shared memory)</td></tr>
          <tr><td>Is divergence costing me?</td><td><code>smsp__thread_inst_executed_per_inst_executed.ratio</code> (average active threads per warp instruction, ideal 32)</td></tr>
          <tr><td>Did I spill registers?</td><td><code>launch__registers_per_thread</code>; local-memory traffic in "Memory Workload Analysis"; <code>nvcc -Xptxas -v</code></td></tr>
          <tr><td>Which source line is hot?</td><td>"Source" page (compile with <code>-lineinfo</code>)</td></tr>
        </tbody>
      </Table>
      <p>For a Triton kernel, the same tools work on the compiled kernel. Use <code>triton.testing.do_bench</code> for quick timing and set <code>TRITON_PRINT_AUTOTUNING=1</code> to see which configuration the autotuner picked.</p>
      <GoesWrong title="Reading a Nsight percentage as absolute"
        symptom={<>The report says "Memory Throughput 88%" and you conclude the kernel is near the HBM limit. Measured bandwidth is only 1.2 TB/s on a 3.35 TB/s part.</>}
        cause={<>Nsight Compute reports throughput as a percentage of a theoretical peak, and each throughput value is the maximum over its constituent counters. The 88% can be L1 or L2 traffic, or shared-memory bandwidth, while DRAM is far lower. The peak is also a theoretical one, not what a real kernel can sustain.</>}
        fix={<>Open the breakdown behind the number, then read <code>dram__throughput.avg.pct_of_peak_sustained_elapsed</code> for HBM, and compute bytes divided by time yourself. Compare that with your step 2 floor.</>} />
      <InPractice title="Spend the time before the kernel">
        <p>Steps 1 to 4 need only a pencil and a reference implementation. They tell you the speed limit and whether any custom kernel is worth writing. Profile in two layers: <Term id="nsight-systems">Nsight Systems</Term> first, to see gaps between kernels, host stalls and copies on a timeline, then Nsight Compute on the one kernel that matters. For a batch detector, the gap between kernels is often the real problem, not any single kernel.</p>
      </InPractice>
      <Checks>
        <Check q={<>A kernel reaches 40% of peak HBM bandwidth. Nsight shows stalls dominated by "long scoreboard" and low achieved occupancy. What are your first two moves?</>}>
            <p>Long scoreboard means warps wait for global loads. With low occupancy there are too few warps to hide the latency. Either raise memory-level parallelism per thread (more independent loads in flight, vectorized loads, unrolling) or raise occupancy (fewer registers, smaller shared tiles, smaller blocks). Check registers per thread and shared memory per block first.</p>
        </Check>
      </Checks>
      <FurtherReading items={[
        { title: 'Nsight Compute user guide', href: 'https://docs.nvidia.com/nsight-compute/NsightCompute/index.html', why: 'The official reference for sections, metrics and the command line used in the table.' },
      ]} />
    </div>
  )
}
