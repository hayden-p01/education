import { Check, Checks, Code, H3, Note, TryIt, Walk } from '../../../components'
import { DivergenceAnim } from '../widgets/DivergenceAnim'
import '../mindset.css'

export default function S05Lockstep() {
  return (
    <div className="mnd">
      <p>Programming-wise, each thread follows its own control flow. In hardware, the warp has one program counter per issue and an <strong>active mask</strong>, 32 bits saying which lanes participate. When an <code>if</code> sends some lanes one way and some the other, the hardware runs one side with the matching lanes active while the rest sit idle, then runs the other side with the complementary mask. This is <strong>divergence</strong>. It never produces wrong results, only wasted issue slots.</p>
      <DivergenceAnim />
      <Code lang="cpp" file="divergence.cu">{String.raw`
__global__ void divergent(const float* x, float* y, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= n) return;
    // Lanes 0,2,4,... take A; lanes 1,3,5,... take B.
    // The warp executes A with half the lanes masked off, then B with the other half.
    if (threadIdx.x % 2 == 0) y[i] = x[i] * 2.0f + 1.0f;   // path A: 3 instructions here
    else                      y[i] = x[i] - 1.0f;          // path B: 2 instructions here
}

__global__ void uniform(const float* x, float* y, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= n) return;
    // Condition depends only on the warp number, so all 32 lanes agree.
    // Each warp executes exactly one of the two paths.
    if ((threadIdx.x / 32) % 2 == 0) y[i] = x[i] * 2.0f + 1.0f;
    else                             y[i] = x[i] - 1.0f;
}
`}</Code>
      <Walk>
        <Walk.Step><strong>Evaluate the predicate.</strong> One instruction, all 32 lanes active. Each lane computes its own true/false. The hardware forms a mask from the results.</Walk.Step>
        <Walk.Step><strong>Run path A</strong> with the "true" lanes active. The other lanes keep their registers but do nothing. Every instruction of A takes an issue slot, however many lanes use it.</Walk.Step>
        <Walk.Step><strong>Run path B</strong> with the complementary mask. If no lane wants B (mask empty), the hardware skips it entirely. That is why warp-uniform branches cost one path, not two.</Walk.Step>
        <Walk.Step><strong>Reconverge.</strong> All lanes become active again after the if/else. The cost of the divergent warp is path A plus path B in time, while the useful lane-slots are only the active ones.</Walk.Step>
      </Walk>
      <H3>What is cheap and what is not</H3>
      <ul>
        <li><strong>Cheap:</strong> branches whose condition is constant across a warp (loop bounds, block-level flags, <code>blockIdx</code> tests, <code>warp_id</code> tests, and tail checks where only the last warp diverges).</li>
        <li><strong>Costly:</strong> data-dependent branches inside hot loops where neighbouring elements disagree (for example ray tracing, sparse formats, per-element early exits). The cost is the sum of the path lengths, and the worst case for a warp is all 32 lanes taking different paths.</li>
        <li><strong>Often free:</strong> short branches the compiler turns into predicated instructions or selects (<code>y = (x &gt; 0) ? a : b</code>). There is no real branching at all.</li>
      </ul>
      <p>The mindset fix is to choose the ownership so that lanes of a warp do the same kind of work. Sort or bucket the data, assign a warp to work of similar size, or let a warp own one variable-length row together rather than one lane per row.</p>
      <H3>Independent thread scheduling and why <code>__syncwarp</code> exists</H3>
      <p>Before Volta (2017), a warp had a single program counter and a hardware stack of masks, so the lanes <em>could</em> be assumed to run in lockstep. Since Volta, each thread has its own program counter and call stack. The hardware still tries to run converged lanes together for efficiency, but it is allowed to interleave divergent paths and does not promise that the lanes reconverge at the end of the <code>if</code>. Code that silently relied on "the 32 threads of a warp move together", for example a warp-synchronous reduction through shared memory with no barrier, is now a race.</p>
      <p>The rule for modern CUDA is to be explicit. Use <code>__syncwarp(mask)</code> to make lanes reconverge and to make their shared or global memory writes visible to each other. All the <code>*_sync</code> intrinsics (<code>__shfl_sync</code>, <code>__ballot_sync</code>) take a mask naming the lanes that must participate, which doubles as a synchronization point.</p>
      <Code lang="cpp" file="syncwarp.cu">{String.raw`
// Launch with a single warp per block: <<<grid, 32>>>
__global__ void warp_rotate(const float* in, float* out) {
    __shared__ float buf[32];
    int lane = threadIdx.x;                       // 0..31, blockDim.x == 32
    buf[lane] = in[blockIdx.x * 32 + lane];
    __syncwarp();                                 // writes of all 32 lanes are now visible
    out[blockIdx.x * 32 + lane] = buf[(lane + 1) & 31];   // read the neighbour's value
}
`}</Code>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li>Calling a <code>*_sync</code> intrinsic with a mask that names lanes which are not executing it is undefined behaviour. The usual fix is to compute the predicate, not skip the call (see the early-return warning in section 7d).</li>
          <li>Do not assume lanes stay converged after a divergent <code>if</code>. If the next code needs them together, insert <code>__syncwarp()</code>.</li>
          <li>Divergence inside a loop (different trip counts per lane) makes the whole warp run for the longest lane's count.</li>
        </ul>
      </Note>
      <Checks>
        <Check q={<>A kernel has <code>if (i % 32 == 0) ...</code> around a 100-instruction block. What does it cost?</>}>
            <p>Every warp executes those 100 instructions with one lane active, so it consumes 100 issue slots per warp and uses 1/32 of the lanes. Compare with <code>if (i &lt; 32)</code>, which only affects the first warp of the first block.</p>
        </Check>
        <Check q={<>Why does a <code>y = x &gt; 0 ? a : b</code> cost nothing in the animation's terms?</>}>
            <p>It compiles to a select instruction. Every lane executes the same single instruction with different data, so there are no distinct paths and no mask changes.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>In the animation, compute lane-slot efficiency for "lane &lt; 8" by hand (path A 3 instructions with 8 lanes, path B 2 instructions with 24 lanes) and compare with the readout.</li>
        <li>Rewrite <code>divergent</code> so that the two halves of the data are first separated (all "A" elements in one half of the array), so each warp is uniform. What extra cost do you pay?</li>
      </TryIt>
    </div>
  )
}
