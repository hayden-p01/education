import { Check, Checks, H3, Table, TryIt } from '../../../components'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function Summary() {
  return (
    <div className="mm">


        <Table>
          <thead><tr><th>Kernel</th><th>Key idea</th><th>What limits it</th><th>The fix</th></tr></thead>
          <tbody>
            <tr><td>K1 naive</td><td>1 thread per C element</td><td>Warp reads 32 scattered sectors; 2 global loads per FMA</td><td>Remap lanes onto contiguous memory</td></tr>
            <tr><td>K2 coalescing</td><td>lane id runs along a row of C</td><td>Still 2 global loads per FMA, no reuse</td><td>Tiles in shared memory</td></tr>
            <tr><td>K3 shared tiles</td><td>Cooperative load, BS reuse, 2 barriers</td><td>2 shared loads per FMA</td><td>More outputs per thread</td></tr>
            <tr><td>K4 1D blocktile</td><td>TM results per thread, B value in a register</td><td>About 1.1 shared loads per FMA</td><td>Reuse in both dimensions</td></tr>
            <tr><td>K5 2D blocktile</td><td>TM×TN outer product in registers</td><td>Scalar loads, bank conflicts on A</td><td>float4, transposed As</td></tr>
            <tr><td>K6 vectorized</td><td>128-bit loads, As transposed</td><td>Parameter choice, residual conflicts</td><td>Autotune; padding or swizzle</td></tr>
            <tr><td>K7 tuning</td><td>Search BM, BN, BK, TM, TN</td><td>Thread-to-data mapping is accidental</td><td>Warp-level hierarchy</td></tr>
            <tr><td>K8 warptile</td><td>Block, warp, sub-tile, thread patch</td><td>FP32 FMA throughput itself</td><td>Tensor Cores</td></tr>
            <tr><td>WMMA / mma.sync</td><td>Warp-level matrix instruction</td><td>Load latency, small tiles</td><td>cp.async multi-stage pipeline</td></tr>
            <tr><td>Hopper</td><td>TMA, wgmma, producer/consumer warps</td><td>Scheduling, L2 locality, wave quantization</td><td>Grouped ordering, split-K or stream-K</td></tr>
          </tbody></Table>

        <Checks title="Exercises">
          <Check q={<>1. Derive the global intensity of a BM×BN tile in FP16 inputs (2 bytes per element). What tile gives 128 FLOP/byte?</>}><p>Per k step a block reads (BM+BN) elements = 2(BM+BN) bytes and does 2·BM·BN FLOPs, so intensity = BM·BN / (BM+BN). For 128: BM = BN = 256 gives 65,536/512 = 128. A 128×128 tile gives 64.</p></Check>
          <Check q={<>2. A kernel has 255 registers per thread and 256 threads per block. How many blocks can one SM (65,536 registers) hold?</>}><p>255·256 = 65,280 registers per block. One block fits (a second needs another 65,280). With registers allocated in granules the real limit is also one. That is 8 warps resident, which leaves little room to hide latency.</p></Check>
          <Check q={<>3. In Kernel 3 (BS = 32), why are the reads <code>As[tr*BS + d]</code> and <code>Bs[d*BS + tc]</code> conflict-free for a warp?</>}><p>A warp has one value of <code>tr</code> and 32 consecutive <code>tc</code>. The As address is identical for all lanes, which is a broadcast. The Bs addresses are 32 consecutive floats, which fall in 32 different banks. What would conflict is a pattern where lanes differ in <code>tr</code>, such as <code>As[tr*BS + d]</code> read by a warp spanning several rows: those addresses are BS floats apart, all in one bank.</p></Check>
          <Check q={<>4. Estimate how much of an A100's memory traffic split-K adds for M = N = 256, K = 100,000 with 16 slices, in FP32 partial sums.</>}><p>Each slice writes a 256×256×4 B = 256 KiB partial; 16 slices write 4 MiB and the reduction reads them back. Counting the write and the read-back that is 8 MiB. Against reading A and B (2·256·100,000·4 B ≈ 205 MB) that is about 4%. Cheap relative to the parallelism it buys.</p></Check>
        </Checks>
        <TryIt>
          <li>Run the harness for K1 through K6 on your GPU. Plot GFLOP/s as a percent of cuBLAS and compare the shape with the <Link to="/deep/matmul/09-ladder">ladder chart</Link>.</li>
          <li>Set the <Link to="/deep/matmul/00-setup">tile calculator</Link> to BM = BN = 128, TM = TN = 8 and note the threads, registers and shared memory. Then change BK to 32 and see which limit moves.</li>
          <li>Run the Triton kernel with GROUP_M = 1 and 8 on a large square matrix (for example 8192³ in FP16) and compare TFLOP/s. The difference depends on your GPU's L2.</li>
          <li>Profile Kernel 5 with Nsight Compute and look at shared-memory bank conflicts, then compare with Kernel 6.</li></TryIt>

        <H3>Sources</H3>
        <ul className="refs">
          <li>Simon Boehm, <a href="https://siboehm.com/articles/22/CUDA-MMM" target="_blank" rel="noopener noreferrer">How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog</a>. The measured GFLOP/s in the chart come from his summary table (RTX A6000). The code on this page is written independently.</li>
          <li>NVIDIA CUDA C++ Programming Guide (WMMA, shared memory banks, cp.async) and the PTX ISA (mma.sync, cp.async, wgmma, TMA).</li>
          <li>Triton documentation, matrix multiplication tutorial.</li>
          <li>CUTLASS and CuTe documentation, NVIDIA.</li>
        </ul>
        <p className="foot">Hardware figures are rounded, published vendor numbers and are approximate. The measured kernel numbers belong to the cited author's setup and will differ on your GPU, driver and clocks.</p>
    </div>
  )
}
