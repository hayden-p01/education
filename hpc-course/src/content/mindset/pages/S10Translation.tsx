import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, H3, InPractice, Note, Refresher, Table, Term } from '../../../components'
import '../mindset.css'

export default function S10Translation() {
  return (
    <div className="mnd">
      <Refresher>
        <p>This page is a dictionary for two languages you have now met. The CUDA side is pages <Link to="/deep/mindset/04-index-math#the-formulas">04</Link>, <Link to="/deep/mindset/07-patterns">07</Link> and <Link to="/deep/mindset/08-warp-level">08</Link>. The Triton side is <Link to="/deep/mindset/09-triton-mindset">page 09</Link>. Read each row as one idea in two vocabularies.</p>
      </Refresher>
      <Table>
        <thead>
          <tr><th>Idea</th><th>CUDA C++</th><th>Triton</th></tr>
        </thead>
        <tbody>
          <tr><td>Owner index</td><td><code>blockIdx.x</code></td><td><code><Term id="program-id">tl.program_id</Term>(0)</code></td></tr>
          <tr><td>Owners in the launch</td><td><code>gridDim.x</code></td><td><code>tl.num_programs(0)</code></td></tr>
          <tr><td>Element index inside the owner</td><td><code>threadIdx.x</code> (a scalar per thread)</td><td><code>tl.arange(0, BLOCK)</code> (a vector for the program)</td></tr>
          <tr><td>Global index</td><td><code>blockIdx.x * blockDim.x + threadIdx.x</code></td><td><code>pid * BLOCK + tl.arange(0, BLOCK)</code></td></tr>
          <tr><td>Bounds check</td><td><code>if (i &lt; n)</code></td><td><code>mask = offs &lt; n</code> on <code>load</code> and <code>store</code></td></tr>
          <tr><td>Value for masked-off load</td><td>Do not read, or select a constant</td><td><code>other=</code></td></tr>
          <tr><td>Load / store</td><td><code>x[i]</code>, <code>y[i] = v</code></td><td><code>tl.load(ptrs, mask)</code>, <code>tl.store(ptrs, v, mask)</code></td></tr>
          <tr><td>Vector load</td><td><code>float4</code> via <code>reinterpret_cast</code></td><td>Automatic from layout, alignment and contiguity</td></tr>
          <tr><td>Shared memory tile</td><td><code>__shared__ float t[32][33]</code></td><td>Implicit. The compiler allocates and swizzles</td></tr>
          <tr><td>Block barrier</td><td><code>__syncthreads()</code></td><td>Implicit</td></tr>
          <tr><td>Warp or block reduction</td><td>Shuffles plus shared memory plus barriers</td><td><code>tl.sum</code>, <code>tl.max</code>, <code>tl.min</code>, <code>tl.reduce(..., axis=)</code></td></tr>
          <tr><td>Prefix scan</td><td><code>__shfl_up_sync</code> loop, block combine</td><td><code>tl.cumsum</code>, <code>tl.associative_scan</code></td></tr>
          <tr><td>Vote (any lane true?)</td><td><code>__any_sync</code>, <code>__ballot_sync</code></td><td><code>tl.max(cond.to(tl.int32), axis=0) &gt; 0</code> (no lane-level view)</td></tr>
          <tr><td>Global atomic</td><td><code>atomicAdd</code>, <code>atomicMax</code></td><td><code>tl.atomic_add</code>, <code>tl.atomic_max</code>, <code>tl.atomic_cas</code></td></tr>
          <tr><td>Grid-stride loop</td><td><code>for (i = tid; i &lt; n; i += stride)</code></td><td><code>for start in range(pid * BLOCK, n, nprog * BLOCK)</code></td></tr>
          <tr><td>Threads per block</td><td><code>blockDim</code>, <code>__launch_bounds__</code></td><td><Term id="num-warps"><code>num_warps</code></Term> (threads = 32 × num_warps)</td></tr>
          <tr><td>Double buffering, <code>cp.async</code>, TMA</td><td>Written by hand with barriers</td><td><code>num_stages</code></td></tr>
          <tr><td>Tensor Core MMA</td><td><code>wmma</code>, <code>mma.sync</code>, <code>wgmma</code> (warp or warpgroup, fragment layouts)</td><td><code>tl.dot(a, b)</code></td></tr>
          <tr><td>Compile-time parameters</td><td>Templates, <code>constexpr</code></td><td><code>tl.constexpr</code> arguments (one compiled specialization each)</td></tr>
          <tr><td>Launch</td><td><code>kernel&lt;&lt;&lt;grid, block, smem&gt;&gt;&gt;(args)</code></td><td><code>kernel[grid](args, BLOCK=..., num_warps=...)</code></td></tr>
          <tr><td>Debug print</td><td><code>printf</code></td><td><code>tl.device_print</code>, <code>tl.static_print</code>, <code>TRITON_INTERPRET=1</code></td></tr>
        </tbody>
      </Table>
      <H3>When Triton is the wrong tool</H3>
      <p>Triton trades control for productivity. It is excellent for dense, regular, tile-shaped work: elementwise fusion, reductions, softmax, normalizations, attention, matmul and their variants. Reach for CUDA C++ (or CUTLASS and CuTe) when you need one of these:</p>
      <ul>
        <li><strong>Lane-level control.</strong> Shuffles with data-dependent sources, ballots, warp-aggregated atomics, warp specialization with explicit producer and consumer warps, per-thread state machines.</li>
        <li><strong>Irregular or data-dependent parallelism.</strong> Graph traversal, sparse formats with highly variable row lengths, work queues, dynamic parallelism. Tiles assume the same shape for every program.</li>
        <li><strong>Exact shared-memory and barrier schedules.</strong> Custom swizzles, hand-placed async barriers, thread block clusters and distributed shared memory, TMA descriptors with fine control. Triton exposes some of these in recent versions, but CUDA reaches all of them.</li>
        <li><strong>The last 5 to 10% on a well-known operation.</strong> Libraries such as cuBLAS, cuDNN and FlashAttention's own CUDA kernels often win on the newest hardware. Use them if they cover your op.</li>
        <li><strong>Tiny kernels.</strong> Launch overhead (a few microseconds) and Python-side dispatch dominate. Fuse upstream, or use CUDA Graphs.</li>
        <li><strong>Portability needs.</strong> Triton targets NVIDIA and AMD (and other backends are emerging). If you need a fixed binary with no JIT, you need CUDA or HIP ahead of time.</li>
      </ul>
      <Note label="Working rule">
        <p>Prototype fused ops and custom attention variants in Triton, because iteration is 10× faster and the compiler often finds good layouts for you. Drop to CUDA only when a profile shows a specific inefficiency that Triton's tile abstraction cannot express.</p>
      </Note>
      <GoesWrong title="Translating a warp vote into a tile-wide reduction"
        symptom={<>A ported stream-compaction kernel writes the right elements but with gaps and overlaps. Each program reserves too many slots from the global counter.</>}
        cause={<>In CUDA the ballot counted kept elements for 32 lanes and one atomic reserved those slots. A direct <code>tl.sum(keep.to(tl.int32))</code> counts the whole tile, which is a different group size. The per-element rank inside the tile also needs a scan (<code>tl.cumsum</code>), because Triton has no lane mask to <code>__popc</code>.</>}
        fix={<>Restate the algorithm at tile scope: one count and one atomic per program, <code>tl.cumsum</code> for ranks, then a masked scatter. Test it on a tile with all elements kept and with none.</>} />
      <GoesWrong title="Expecting bitwise equal sums after a port"
        symptom={<>A test with <code>torch.equal</code> against the CUDA kernel fails, while <code>allclose</code> passes. The last bits differ and change when you change <code>BLOCK</code> or <code>num_warps</code>.</>}
        cause={<>Float addition is not associative. The shuffle tree in CUDA and the compiler's reduction order in <code>tl.sum</code> add the same numbers in different orders.</>}
        fix={<>Compare with a tolerance suited to the dtype, and fix the order (a two-pass sum with a fixed block size) only where you truly need bitwise repeatability.</>} />
      <InPractice>
        <p>Use the table to read a kernel in the other language, then check the rows that have no equivalent: lane votes, shuffles with a computed source, explicit barriers. Those rows are where a port changes the algorithm rather than the syntax. Choose Triton for tile-shaped fusion, and keep CUDA for the cases in the list above.</p>
      </InPractice>
      <Checks>
        <Check q={<>A CUDA kernel uses <code>__ballot_sync</code> to count how many lanes satisfy a predicate and then branches on the count. How would you write that in Triton?</>}>
            <p>Compute the predicate as a tile, sum it with <code>tl.sum(pred.to(tl.int32), axis=0)</code>, and branch on the scalar. You count over the whole tile instead of a warp, since Triton exposes no per-warp view.</p>
        </Check>
      </Checks>
      <FurtherReading items={[
        { title: 'triton.language API reference', href: 'https://triton-lang.org/main/python-api/triton.language.html', why: 'The full list of program, load, reduction and dot operations behind the Triton column.' },
      ]} />
    </div>
  )
}
