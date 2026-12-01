import { Check, Checks, Fig, Note, RawSvg, Table } from '../../../components'
import '../mindset.css'

export default function S03Hierarchy() {
  return (
    <div className="mnd">
      <p>Think of the hierarchy as a zoom lens. Zoom out and you see more owners but can coordinate less. Zoom in and you coordinate cheaply but see few owners. Each level owns a different slice of the problem and can talk to its neighbours through a different channel.</p>
      <Fig caption={<><strong>Nested scopes.</strong> Every level has a cheaper, tighter way to cooperate than the one outside it. Good kernels push as much cooperation as possible inward.</>}>
        <RawSvg markup={String.raw`
<svg viewBox="0 0 700 270" role="img" aria-label="Nested boxes: a grid contains blocks, a block contains warps, a warp contains 32 threads. Labels on the right show how each level shares data and synchronizes.">
      <rect class="s-panel" x="10" y="10" width="440" height="250" rx="10"></rect>
      <text class="t t-b" x="24" y="32">grid: one kernel launch</text>
      <rect class="s-box" x="28" y="44" width="404" height="206" rx="8"></rect>
      <text class="t t-b" x="42" y="66">block (CTA): up to 1024 threads, lives on one SM</text>
      <rect class="s-acc" x="46" y="78" width="368" height="158" rx="6"></rect>
      <text class="t t-b" x="60" y="100">warp: 32 threads, one instruction at a time</text>
      <rect class="s-heat" x="64" y="112" width="332" height="112" rx="4"></rect>
      <text class="t t-s" x="76" y="132">thread: private registers, one output (or a few)</text>
      <g id="s3-lanes"><rect class="s-acc" x="76" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="85.6" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="95.2" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="104.8" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="114.4" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="124" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="133.6" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="143.2" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="152.8" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="162.39999999999998" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="172" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="181.6" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="191.2" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="200.8" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="210.4" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="220" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="229.6" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="239.2" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="248.79999999999998" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="258.4" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="268" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="277.6" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="287.2" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="296.79999999999995" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="306.4" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="316" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="325.6" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="335.2" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="344.8" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="354.4" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="364" y="146" width="8" height="44" rx="1.5"></rect><rect class="s-acc" x="373.59999999999997" y="146" width="8" height="44" rx="1.5"></rect></g>
      <text class="t t-s mid" x="230" y="214">lane 0 ... lane 31</text>
      <g>
        <text class="t t-b" x="470" y="32">scope of cooperation</text>
        <text class="t t-s" x="470" y="62">grid:   atomics, kernel boundary</text>
        <text class="t t-s" x="470" y="94">block:  shared memory, __syncthreads</text>
        <text class="t t-s" x="470" y="126">warp:   shuffles, votes, __syncwarp</text>
        <text class="t t-s" x="470" y="158">thread: registers only</text>
        <text class="t t-s" x="470" y="200">cluster (Hopper+): blocks in a</text>
        <text class="t t-s" x="470" y="214">group share each other's smem</text>
      </g>
    </svg>
`} />
      </Fig>
      <Table>
        <thead>
          <tr><th>Level</th><th>Owns (typical)</th><th>Shares memory via</th><th>Synchronizes with</th><th>Sizes and limits</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Thread</strong></td><td>One element, or a small tile of elements in registers</td><td>Its own registers and local memory</td><td>Nothing</td><td>Up to 255 registers per thread</td></tr>
          <tr><td><strong>Warp</strong></td><td>A row, a vector of 32, or a 16×16 MMA fragment</td><td>Registers, via shuffles and votes</td><td><code>__syncwarp()</code>, implicit lockstep for most instructions</td><td>Always 32 threads on NVIDIA. 64 on AMD CDNA</td></tr>
          <tr><td><strong>Block (CTA)</strong></td><td>A tile of the output, or a row of a reduction</td><td><code>__shared__</code> memory</td><td><code>__syncthreads()</code>, <code>cuda::barrier</code></td><td>≤ 1,024 threads. ≤ 227 KB shared on H100. Lives on one SM</td></tr>
          <tr><td><strong>Cluster</strong> (Hopper+)</td><td>A larger tile spanning a few blocks</td><td>Distributed shared memory (read a neighbour block's smem)</td><td><code>cluster.sync()</code></td><td>Up to 8 blocks portably (up to 16 with an opt-in on H100). Co-scheduled on one GPC</td></tr>
          <tr><td><strong>Grid</strong></td><td>The whole problem</td><td>Global memory (and L2)</td><td>Kernel boundary, atomics, cooperative-launch grid sync</td><td>Up to 2³¹−1 blocks in x. Blocks run in any order</td></tr>
        </tbody>
      </Table>
      <p>Two consequences follow, and both come back repeatedly.</p>
      <ul>
        <li><strong>Blocks must be independent.</strong> The hardware may run block 7 before block 0, or one after the other on a single SM. Waiting inside a kernel for another block's result can deadlock. If your algorithm needs a global barrier, end the kernel (or use atomics with care, as in the reduction patterns).</li>
        <li><strong>Pick the smallest scope that works.</strong> Combining values within a warp costs a few cycles through shuffles. Within a block it needs shared memory plus a barrier. Across blocks it needs global memory, atomics, or another launch. Hierarchical reductions in section 7 follow exactly this ladder.</li>
      </ul>
      <Note label="Thread block clusters">
        <p>Hopper added one level between block and grid. A cluster is a group of blocks guaranteed to run at the same time on neighbouring SMs. Blocks in a cluster can read and write each other's shared memory (distributed shared memory) and synchronize with <code>cluster.sync()</code> through the cooperative groups API. They matter for Tensor Core kernels (TMA multicast) and are an advanced topic. You do not need them to write correct kernels.</p>
      </Note>
      <Checks>
        <Check q="Why can't a block wait for another block's output inside the same kernel?">
            <p>Blocks are scheduled as SMs free up. If all resident blocks wait for a block that has not been scheduled, nothing can make progress. The same logic is why a kernel's grid can be far larger than the number of blocks that fit on the GPU at once.</p>
        </Check>
        <Check q="Which scope would you use to combine 32 partial sums that sit one-per-lane in a warp?">
            <p>Warp scope. Five shuffle steps (<code>__shfl_down_sync</code> or <code>__shfl_xor_sync</code>) and no shared memory or barrier.</p>
        </Check>
      </Checks>
    </div>
  )
}
