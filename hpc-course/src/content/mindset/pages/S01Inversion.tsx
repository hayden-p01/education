import { Link } from 'react-router-dom'
import { Check, Checks, Fig, FurtherReading, GoesWrong, H3, InPractice, Note, RawSvg, Refresher, Term } from '../../../components'
import { OwnershipChooser } from '../widgets/OwnershipChooser'
import '../mindset.css'

export default function S01Inversion() {
  return (
    <div className="mnd">
      <Refresher>
        <p>Module 06 introduced the <Link to="/course/06-cuda#the-execution-model">execution model</Link>: a kernel runs as a grid of blocks of threads, and each thread reads its own index. Module 07 raised the owner from a thread to a <Link to="/course/07-triton#why-the-abstraction-moved">tile</Link>. This page names the one question behind both: who owns which output?</p>
      </Refresher>
      <p>Writing a GPU kernel is mostly a thinking problem. This page builds the mental model from hardware facts up to a checklist you can run before every kernel: three decisions (<span className="tag">OWNERSHIP</span> <span className="tag stg">STAGING</span> <span className="tag coop">COOPERATION</span>), the same four patterns solved in CUDA and in Triton, and the tools to debug them. It assumes modules <Link to="/course/06-cuda">06</Link> and <Link to="/course/07-triton">07</Link> of the course.</p>
      <H3>Stop looping, start owning</H3>
      <p>On a CPU you write <code>for (i = 0; i &lt; n; i++) out[i] = f(in[i]);</code> and one thread walks the data. On a GPU you cannot write that loop usefully, because a single GPU thread is slow (around a GHz, no out-of-order tricks, 500-cycle memory trips). The speed comes from running tens of thousands of threads at once. So the question changes from "how do I walk the data?" to <strong>"who owns which output?"</strong> You write the body for one owner, using its index to find its piece, and launch as many owners as there are pieces.</p>
      <Fig caption={<><strong>The loop disappears.</strong> The loop index becomes an identity (<code>blockIdx</code>, <code>threadIdx</code>) that each owner reads once at the top of the kernel.</>}>
        <RawSvg markup={String.raw`
<svg viewBox="0 0 700 250" role="img" aria-label="Left panel: a CPU loop with one worker visiting seven array cells one after another. Right panel: a GPU launch where each of seven array cells has its own thread t0 to t6 that runs the same body.">
      <defs>
        <marker id="s1a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0,0 L10,5 L0,10 z"></path></marker>
        <marker id="s1b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah-acc" d="M0,0 L10,5 L0,10 z"></path></marker>
      </defs>
      <rect class="s-panel" x="10" y="10" width="330" height="230" rx="8"></rect>
      <text class="t-h" x="26" y="38">CPU mindset</text>
      <text class="t t-s" x="26" y="58">one worker, a loop over the data</text>
      <rect class="s-box" x="120" y="70" width="110" height="30" rx="4"></rect><text class="t mid" x="175" y="90">worker</text>
      <path class="s-line s-dash" d="M175,100 C175,118 47,112 47,146" marker-end="url(#s1a)"></path>
      <path class="s-line s-dash" d="M175,100 C175,118 87,112 87,146" marker-end="url(#s1a)"></path>
      <path class="s-line s-dash" d="M175,100 C175,118 127,112 127,146" marker-end="url(#s1a)"></path>
      <path class="s-line s-dash" d="M175,100 C175,118 167,112 167,146" marker-end="url(#s1a)"></path>
      <path class="s-line s-dash" d="M175,100 C175,118 207,112 207,146" marker-end="url(#s1a)"></path>
      <path class="s-line s-dash" d="M175,100 C175,118 247,112 247,146" marker-end="url(#s1a)"></path>
      <path class="s-line s-dash" d="M175,100 C175,118 287,112 287,146" marker-end="url(#s1a)"></path>
      <rect class="s-heat" x="30" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="47" y="172">0</text>
      <rect class="s-heat" x="70" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="87" y="172">1</text>
      <rect class="s-heat" x="110" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="127" y="172">2</text>
      <rect class="s-heat" x="150" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="167" y="172">3</text>
      <rect class="s-heat" x="190" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="207" y="172">4</text>
      <rect class="s-heat" x="230" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="247" y="172">5</text>
      <rect class="s-heat" x="270" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="287" y="172">6</text>
      <text class="t t-s" x="26" y="214">time: 7 steps, one after another</text>

      <rect class="s-panel" x="360" y="10" width="330" height="230" rx="8"></rect>
      <text class="t-h" x="376" y="38">GPU mindset</text>
      <text class="t t-s" x="376" y="58">one owner per output, all at once</text>
      <g>
        <rect class="s-acc" x="380" y="78" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="397" y="100">t0</text>
        <rect class="s-acc" x="420" y="78" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="437" y="100">t1</text>
        <rect class="s-acc" x="460" y="78" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="477" y="100">t2</text>
        <rect class="s-acc" x="500" y="78" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="517" y="100">t3</text>
        <rect class="s-acc" x="540" y="78" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="557" y="100">t4</text>
        <rect class="s-acc" x="580" y="78" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="597" y="100">t5</text>
        <rect class="s-acc" x="620" y="78" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="637" y="100">t6</text>
        <line class="s-lineacc" x1="397" y1="112" x2="397" y2="148" marker-end="url(#s1b)"></line>
        <line class="s-lineacc" x1="437" y1="112" x2="437" y2="148" marker-end="url(#s1b)"></line>
        <line class="s-lineacc" x1="477" y1="112" x2="477" y2="148" marker-end="url(#s1b)"></line>
        <line class="s-lineacc" x1="517" y1="112" x2="517" y2="148" marker-end="url(#s1b)"></line>
        <line class="s-lineacc" x1="557" y1="112" x2="557" y2="148" marker-end="url(#s1b)"></line>
        <line class="s-lineacc" x1="597" y1="112" x2="597" y2="148" marker-end="url(#s1b)"></line>
        <line class="s-lineacc" x1="637" y1="112" x2="637" y2="148" marker-end="url(#s1b)"></line>
        <rect class="s-heat" x="380" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="397" y="172">0</text>
        <rect class="s-heat" x="420" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="437" y="172">1</text>
        <rect class="s-heat" x="460" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="477" y="172">2</text>
        <rect class="s-heat" x="500" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="517" y="172">3</text>
        <rect class="s-heat" x="540" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="557" y="172">4</text>
        <rect class="s-heat" x="580" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="597" y="172">5</text>
        <rect class="s-heat" x="620" y="150" width="34" height="34" rx="3"></rect><text class="t t-s mid" x="637" y="172">6</text>
      </g>
      <text class="t t-s" x="376" y="214">time: 1 step, if the hardware has the lanes</text>
    </svg>
`} />
      </Fig>
      <H3>Three decisions for every kernel</H3>
      <p>Every kernel in this page, however fancy, is the answer to three questions. I will use these three words, in capitals, in every pattern below.</p>
      <div className="mnd-three">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span><span className="mnd-q">Which outputs does each owner compute?</span>
          <p>The owner can be a thread, a <Term id="warp">warp</Term>, a <Term id="thread-block">block</Term>, or (in Triton) a program instance that holds a whole tile. This sets how much parallelism you expose, how much work each owner does, and how many registers it needs.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span><span className="mnd-q">Where does the data wait on its way in?</span>
          <p>Global memory, then L2, then shared memory, then registers. Each hop is faster and smaller. You decide what gets copied closer and how many times it is reused once it is there.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span><span className="mnd-q">What must owners share, and at what scope?</span>
          <p>Nothing (independent), lanes of one warp (shuffles), threads of one block (<Term id="shared-memory">shared memory</Term> plus <code>__syncthreads</code>), or the whole grid (atomics, or a second kernel launch).</p>
        </div>
      </div>
      <p>The three are linked. A bigger ownership unit (a tile instead of an element) makes staging pay off, because neighbouring outputs reuse the same inputs. Staging through shared memory forces cooperation, because the threads that fill the tile must wait for each other before anyone reads it. If you can say "each <em>owner</em> computes ___, stages ___ through ___, and synchronizes with ___ at ___ scope" in one sentence, you can write the kernel.</p>
      <OwnershipChooser />
      <GoesWrong title="The CPU loop, copied into a kernel"
        symptom={<>The output is correct, but the kernel is hundreds of times slower than the PyTorch call it replaces. Nsight Systems shows a launch of grid (1, 1, 1) and block (1, 1, 1), and SM throughput well under 1%.</>}
        cause={<>The kernel body still contains <code>for (i = 0; i &lt; n; i++)</code> and is launched as <code>&lt;&lt;&lt;1, 1&gt;&gt;&gt;</code>. One slow GPU thread walks all the data while the other SMs sit empty.</>}
        fix={<>Delete the loop. Compute <code>i = blockIdx.x * blockDim.x + threadIdx.x</code>, guard it with <code>i &lt; n</code>, and launch <code>ceil(n / B)</code> blocks. If the data is larger than you want to launch, use a grid-stride loop (page 04), which still gives every thread a different start index.</>} />
      <Note label="How to use the three words">
        <p>Before you write a line, fill in the blanks. <span className="tag">OWNERSHIP</span> decides the index math. <span className="tag stg">STAGING</span> decides where the <code>__shared__</code> arrays (or Triton tiles) are and what the loads look like. <span className="tag coop">COOPERATION</span> decides where the barriers, shuffles and atomics go. Most kernel bugs are a wrong answer to one of the three, not a typo.</p>
      </Note>
      <InPractice title="Say the three decisions before you open the editor">
        <p>When you choose or review a kernel, ask for the one-sentence answer first. Batched post-processing of a detector, such as a sigmoid over 100 million scores, is OWNERSHIP per element with no STAGING and no COOPERATION, so the memory system sets the speed and a fused or vectorized version is all you need. A softmax over each row of scores adds COOPERATION, and a convolution or matmul adds STAGING. The answer tells you how much machinery the kernel needs before you write any of it.</p>
      </InPractice>
      <Checks>
        <Check q="For C = A + B on 100 million floats, state the three decisions.">
            <p><span className="tag">OWNERSHIP</span> one thread per element (or per 4 elements if vectorized). <span className="tag stg">STAGING</span> none: each value is used once, so it goes global to register to global. <span className="tag coop">COOPERATION</span> none. That is why this kernel is memory-bound and trivial to write.</p>
        </Check>
        <Check q={<>Why is "one thread per row" a bad owner for a 1,024 × 1,024 row softmax?</>}>
            <p>It launches only 1,024 threads, which is 32 warps. A GPU wants thousands of warps in flight to hide latency. Each thread also reads its row with a stride of N floats between neighbouring lanes, so loads are uncoalesced. A warp or block per row fixes both.</p>
        </Check>
      </Checks>
      <FurtherReading items={[
        { title: 'CUDA C++ Best Practices Guide', href: 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/', why: 'The official checklist for exposing parallelism, memory use and launch configuration.' },
        { title: 'CUDA Pro Tip: Write Flexible Kernels with Grid-Stride Loops', href: 'https://developer.nvidia.com/blog/cuda-pro-tip-write-flexible-kernels-grid-stride-loops/', why: 'Short post on decoupling the launch size from the problem size, the next step after owning one element.' },
      ]} />
    </div>
  )
}
