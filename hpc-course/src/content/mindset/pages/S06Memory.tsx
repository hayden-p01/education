import { Check, Checks, Code, H3, Note, Table, TryIt } from '../../../components'
import { CoalescingAnim } from '../widgets/CoalescingAnim'
import { BankConflictAnim } from '../widgets/BankConflictAnim'
import '../mindset.css'

export default function S06Memory() {
  return (
    <div className="mnd">
      <H3>The ladder, with rough numbers</H3>
      <Table>
        <thead>
          <tr><th>Space</th><th>Scope</th><th>Latency (approx.)</th><th>Bandwidth (approx., H100 class)</th><th>Capacity</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Registers</strong></td><td>Thread</td><td>~1 to 4 cycles</td><td>Not a bottleneck, operands are read at issue</td><td>64K × 32-bit per SM, ≤ 255 per thread</td></tr>
          <tr><td><strong>Shared memory</strong></td><td>Block</td><td>~20 to 30 cycles</td><td>128 B/clk/SM: 128 × 132 × ~1.7 GHz ≈ 29 TB/s chip-wide</td><td>Up to 228 KB per SM</td></tr>
          <tr><td><strong>L1 / constant cache</strong></td><td>SM</td><td>~30 cycles</td><td>Same SRAM as shared memory</td><td>Remainder of the 256 KB array</td></tr>
          <tr><td><strong>L2</strong></td><td>Chip</td><td>~200 to 300 cycles</td><td>Several TB/s (varies by part)</td><td>~50 MB on H100</td></tr>
          <tr><td><strong>HBM (global)</strong></td><td>Chip</td><td>~400 to 800 cycles</td><td>3.35 TB/s (H100 SXM, vendor spec)</td><td>80 GB</td></tr>
        </tbody>
      </Table>
      <p>Treat the numbers as orders of magnitude and measure on your device. The pattern is the useful part. Each step down the ladder costs roughly 10× in latency and a few × in bandwidth. Staging means paying the global-memory cost once per tile and then reading from the faster level many times.</p>
      <H3>Global memory: coalescing and 32-byte sectors</H3>
      <p>When a warp executes a load, the hardware collects the 32 addresses and fetches the distinct <strong>32-byte sectors</strong> they fall in (sectors are grouped in 128-byte cache lines). Thirty-two adjacent floats are 128 bytes, so four sectors, all fully used. A stride of 2 floats touches 8 sectors for the same 128 useful bytes. A stride of 32 floats or more touches 32 sectors for 128 useful bytes, with only 4 bytes used from each. The load takes as long as the number of sectors, so <strong>bandwidth efficiency is useful bytes divided by sector bytes</strong>.</p>
      <CoalescingAnim />
      <Code lang="cpp" file="coalescing.cu">{String.raw`
// Lane i of every warp reads one float; address = base + (start + i * stride) * 4 bytes.
__global__ void copy_strided(const float* in, float* out, size_t n, int stride) {
    size_t t = (size_t)blockIdx.x * blockDim.x + threadIdx.x;
    size_t i = t * stride;                 // stride 1: coalesced. stride 32: one sector per lane
    if (i < n) out[i] = in[i];
}
`}</Code>
      <H3>Shared memory: 32 banks and conflicts</H3>
      <p>Shared memory is split into <strong>32 banks</strong>, each 4 bytes wide. Word address <code>a</code> lives in bank <code>a % 32</code>. A bank serves one word per cycle. If the 32 lanes of a warp hit 32 different banks, the access takes one pass. If k lanes hit different words in the same bank, the access is a <strong>k-way bank conflict</strong> and takes k passes. If many lanes read the <em>same word</em>, the hardware broadcasts it and there is no conflict.</p>
      <p>The classic trap is a 32 × 32 float tile read down a column. Element <code>tile[r][c]</code> sits at word <code>r * 32 + c</code>, so a warp reading <code>tile[lane][c]</code> has addresses <code>lane * 32 + c</code>, and every one maps to bank <code>c</code>: a 32-way conflict, 32 times slower than it should be. The fix costs one column of memory. Declare the tile <code>[32][33]</code>. Now the address is <code>lane * 33 + c</code>, the bank is <code>(lane + c) % 32</code>, and all 32 lanes land in different banks.</p>
      <BankConflictAnim />
      <H3>Registers, local memory and spills</H3>
      <p>Scalars and small fixed-size arrays with compile-time indices live in registers. If a kernel needs more than the compiler is allowed to use (255 per thread, or fewer if you cap them with <code>__launch_bounds__</code> or <code>-maxrregcount</code>), it <strong>spills</strong> to <em>local memory</em>. Despite the name, local memory is private to the thread but physically lives in global memory (cached in L1). A dynamically indexed per-thread array also goes there. Check <code>nvcc -Xptxas -v</code> for "spill stores/loads". A few spills are fine. Spills inside the hot loop are not.</p>
      <H3>Constant memory and the read-only path</H3>
      <p><strong>Constant memory</strong> (<code>__constant__</code>, 64 KB) is cached and optimised for the case where <em>all lanes of a warp read the same address</em>, which is broadcast in one cycle. If the lanes read different constants, the reads are serialized, so it suits kernel parameters, coefficients and small lookup tables indexed uniformly, not per-thread lookup tables. For large read-only inputs, <code>const T* __restrict__</code> lets the compiler use the read-only data cache (<code>__ldg</code>).</p>
      <H3>L2 and moving staging to the hardware</H3>
      <p>The L2 is shared by every SM, so data written by one block and read by another (in a later kernel, or after a global fence) is often served from L2 at far lower cost than HBM. Newer architectures also let you stage with <em>asynchronous copies</em> (<code>cp.async</code> on Ampere, the Tensor Memory Accelerator on Hopper) that move a tile from global to shared memory without occupying threads, so the next tile loads while the current one is computed. Triton's <code>num_stages</code> controls exactly this software pipelining (section 9).</p>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>Coalescing is judged <em>per warp load instruction</em>, not per thread. A thread reading a <code>float4</code> is fine if the 32 threads together read 512 contiguous bytes.</li>
          <li>Array-of-structs layouts read one field with a stride equal to the struct size. Prefer struct-of-arrays on GPUs.</li>
          <li>Padding by one word (<code>[32][33]</code>) fixes 4-byte element conflicts. For 8-byte or 16-byte elements the bank math is different, so check with Nsight Compute rather than by hand.</li>
        </ul>
      </Note>
      <Checks>
        <Check q={<>A warp reads <code>x[lane * 2]</code> (floats). How many sectors, and what fraction of fetched bytes is useful?</>}>
            <p>The 32 addresses span 64 floats = 256 bytes = 8 sectors. Useful bytes: 32 × 4 = 128. Fetched: 8 × 32 = 256. Efficiency 50%.</p>
        </Check>
        <Check q={<>With <code>__shared__ float t[32][33]</code>, which bank does <code>t[5][7]</code> map to?</>}>
            <p>Word address 5 × 33 + 7 = 172, and 172 % 32 = 12, so bank 12.</p>
        </Check>
        <Check q="Why does a 2-way conflict on stride-2 access happen?">
            <p>Addresses 0, 2, 4, ..., 62 map to banks 0, 2, ..., 30, then wrap to 0, 2, ..., 30 again. Lanes 0 and 16 both want bank 0 at different words, so each even bank serves two words in two passes.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>In the coalescing animation, find the smallest stride at which efficiency falls below 50%, and the smallest at which every lane needs its own sector.</li>
        <li>In the bank animation, find a stride (using the code, not the widget) that causes a 4-way conflict. Hint: try powers of two.</li>
      </TryIt>
    </div>
  )
}
