import { Check, Checks, Fig, H3, Note, RawSvg, TryIt } from '../../../components'
import { WarpScheduler } from '../widgets/WarpScheduler'
import '../mindset.css'

export default function S02Hardware() {
  return (
    <div className="mnd">
      <H3>The streaming multiprocessor</H3>
      <p>A GPU is a pile of <strong>streaming multiprocessors (SMs)</strong>. An H100 has 132. An SM is the unit that runs your blocks, and it owns four things that matter for programming:</p>
      <ul>
        <li><strong>Warp schedulers.</strong> An SM has four (one per sub-partition). Each cycle a scheduler picks one resident warp that is ready and <em>issues one instruction</em> for all 32 of its threads. A <strong>warp</strong> is 32 threads that share a program counter (from the programmer's view) and run in lockstep.</li>
        <li><strong>Execution lanes.</strong> 128 FP32 lanes on a Hopper SM (32 per sub-partition), plus integer, special-function, load/store and Tensor Core units.</li>
        <li><strong>A register file.</strong> 64K 32-bit registers per SM (256 KB). Every resident thread owns its registers for its whole life. There is no context-switch cost, because switching to another warp just means reading different registers.</li>
        <li><strong>Shared memory / L1.</strong> One on-chip SRAM, up to 228 KB per SM on H100, partitioned at launch between software-managed shared memory and the L1 cache.</li>
      </ul>
      <Fig caption={<><strong>What a block gets.</strong> A block is placed on one SM and its warps are spread across the four schedulers. Its registers and shared memory are carved out of that SM for as long as the block lives.</>}>
        <RawSvg markup={String.raw`
<svg viewBox="0 0 700 300" role="img" aria-label="Block diagram of one SM: four sub-partitions each with a warp scheduler, a register file slice and 32 execution lanes, sitting above a shared memory and L1 block, with an arrow down to L2 and HBM.">
      <defs><marker id="s2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0,0 L10,5 L0,10 z"></path></marker></defs>
      <rect class="s-panel" x="10" y="10" width="680" height="226" rx="8"></rect>
      <text class="t-h" x="26" y="36">One SM (Hopper-class numbers)</text>
      <g>
        <rect class="s-box" x="26" y="48" width="154" height="116" rx="6"></rect>
        <text class="t t-b" x="36" y="68">sub-partition 0</text>
        <rect class="s-acc" x="36" y="76" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="103" y="92">warp scheduler</text>
        <rect class="s-heat" x="36" y="106" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="103" y="122">64 KB registers</text>
        <rect class="s-box" x="36" y="136" width="134" height="20" rx="3"></rect><text class="t t-s mid" x="103" y="150">32 FP32 lanes</text>
        <rect class="s-box" x="194" y="48" width="154" height="116" rx="6"></rect>
        <text class="t t-b" x="204" y="68">sub-partition 1</text>
        <rect class="s-acc" x="204" y="76" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="271" y="92">warp scheduler</text>
        <rect class="s-heat" x="204" y="106" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="271" y="122">64 KB registers</text>
        <rect class="s-box" x="204" y="136" width="134" height="20" rx="3"></rect><text class="t t-s mid" x="271" y="150">32 FP32 lanes</text>
        <rect class="s-box" x="362" y="48" width="154" height="116" rx="6"></rect>
        <text class="t t-b" x="372" y="68">sub-partition 2</text>
        <rect class="s-acc" x="372" y="76" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="439" y="92">warp scheduler</text>
        <rect class="s-heat" x="372" y="106" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="439" y="122">64 KB registers</text>
        <rect class="s-box" x="372" y="136" width="134" height="20" rx="3"></rect><text class="t t-s mid" x="439" y="150">32 FP32 lanes</text>
        <rect class="s-box" x="530" y="48" width="154" height="116" rx="6"></rect>
        <text class="t t-b" x="540" y="68">sub-partition 3</text>
        <rect class="s-acc" x="540" y="76" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="607" y="92">warp scheduler</text>
        <rect class="s-heat" x="540" y="106" width="134" height="24" rx="3"></rect><text class="t t-s mid" x="607" y="122">64 KB registers</text>
        <rect class="s-box" x="540" y="136" width="134" height="20" rx="3"></rect><text class="t t-s mid" x="607" y="150">32 FP32 lanes</text>
      </g>
      <rect class="s-heat" x="26" y="176" width="658" height="48" rx="6"></rect>
      <text class="t t-b" x="38" y="196">shared memory + L1 data cache (up to 228 KB per SM, 32 banks)</text>
      <text class="t t-s" x="38" y="214">Tensor Cores live in each sub-partition; they consume a whole warp's registers as MMA operands</text>
      <line class="s-line" x1="350" y1="236" x2="350" y2="266" marker-end="url(#s2a)"></line>
      <rect class="s-box" x="190" y="268" width="320" height="26" rx="4"></rect><text class="t t-s mid" x="350" y="285">L2 cache (tens of MB, shared by all SMs) then HBM</text>
    </svg>
`} />
      </Fig>
      <H3>Latency hiding is the whole trick</H3>
      <p>A global memory load takes several hundred cycles. A CPU hides this with caches and out-of-order execution. A GPU hides it by having <em>many warps resident per SM</em>. When warp 3 issues a load and has nothing else to do until the data arrives, the scheduler marks it stalled and issues from warp 4 on the next cycle. The stalled warp costs no slot. As long as some warp is ready each cycle, the arithmetic units stay busy. If no warp is ready, the slot is wasted.</p>
      <p>The animation below is a toy model with scaled numbers. Each warp runs a burst of 4 instructions, the last of which is a load, then waits for the load to return before the next burst. One scheduler issues at most one instruction per cycle, and it keeps issuing from the same warp until that warp stalls, then moves to the lowest-numbered ready warp (a greedy policy, similar in spirit to what real schedulers do). Real latency is 400 to 800 cycles; the default here is 20 so you can watch it.</p>
      <WarpScheduler />
      <H3>Occupancy: how many warps are actually resident</H3>
      <p><strong>Occupancy</strong> is resident warps divided by the SM maximum (64 warps, so 2,048 threads, on H100). Three resources cap it, and the tightest one wins:</p>
      <ul>
        <li><strong>Registers.</strong> 65,536 per SM. A block of 128 threads using 64 registers each needs 8,192, so 65,536 / 8,192 = 8 blocks fit, which is 1,024 threads or 32 warps: 50% occupancy.</li>
        <li><strong>Shared memory.</strong> A block that asks for 48 KB lets only four fit in 228 KB (4 × 48 = 192 KB; a fifth would need 240 KB).</li>
        <li><strong>Block and thread limits.</strong> At most 1,024 threads per block, 2,048 threads and 32 blocks per SM on H100.</li>
      </ul>
      <p>High occupancy is a tool, not a goal. A kernel in which each thread issues several independent loads (instruction-level parallelism, or ILP) can saturate bandwidth at 25% occupancy. A kernel with one dependent load per thread needs far more warps. The right question is "how many bytes are in flight per SM?" Little's law says it must be about latency × bandwidth. For an H100 with 3.35 TB/s of HBM bandwidth and an assumed 350 ns latency, that is 3.35e12 × 350e-9 ≈ 1.2 MB across the chip, or about 8.9 KB per SM. At 16 bytes per thread (one <code>float4</code>), that is roughly 556 loads in flight per SM, about 17 warps each with one vector load outstanding.</p>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>Chasing 100% occupancy by cutting registers can force <strong>register spills</strong> to local memory (section 6), which costs more than the occupancy gains.</li>
          <li>A block size that is not a multiple of 32 wastes lanes in the last warp. 128 or 256 is a safe default.</li>
          <li>Too few blocks leaves SMs empty. With 132 SMs, a grid of 100 blocks uses 100 SMs at best.</li>
        </ul>
      </Note>
      <Checks>
        <Check q="In the animation, with latency 20 and bursts of 4, how many warps do you need to keep the issue slot full?">
            <p>Each warp can use 4 slots out of every 4 + 20 = 24 cycles. 24 / 4 = 6 warps fill every slot. Raise latency to 40 and you need 11, which is more than the slider allows, so utilization drops. This is the same latency-times-throughput product as Little's law.</p>
        </Check>
        <Check q="Why is switching between warps free on a GPU but expensive for OS threads on a CPU?">
            <p>All resident warps keep their registers in the SM's register file for their whole lifetime. A switch changes which registers the scheduler reads next cycle. An OS context switch saves and restores registers to memory and flushes pipeline state.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>Set latency to 40 and find the largest utilization the slider allows. Predict it first with the formula (warps × 4) / (4 + latency).</li>
        <li>Compute occupancy for 256 threads per block, 96 registers per thread, 32 KB shared memory per block on an H100 SM. Which resource is the limit?</li>
      </TryIt>
    </div>
  )
}
