import { Fig, FurtherReading, GoesWrong, H3, InPractice, Note, RawSvg, Refresher, Term, useUid } from '../../../components'
import '../course-a.css'

/* Large static diagram, ported verbatim from the source as raw SVG markup (see docs/CONTENT_GUIDE.md). */
const NESTED_SVG = String.raw`
<svg viewBox="0 0 720 280" role="img" aria-label="Nested boxes: a cluster contains nodes, a node contains GPUs, a GPU contains streaming multiprocessors, an SM runs warps, and a warp is 32 lanes executing one instruction.">
  <rect class="s-panel" x="10" y="10" width="700" height="260" rx="10"/>
  <text class="t t-b" x="24" y="32">CLUSTER</text><text class="t t-s" x="100" y="32">MIMD, distributed memory · MPI / NCCL over the network</text>
  <rect class="s-box" x="30" y="44" width="660" height="216" rx="9"/>
  <text class="t t-b" x="44" y="66">NODE</text><text class="t t-s" x="92" y="66">MIMD, shared memory · CPU threads, OpenMP; GPUs on NVLink</text>
  <rect class="s-panel" x="50" y="78" width="620" height="172" rx="8"/>
  <text class="t t-b" x="64" y="100">GPU</text><text class="t t-s" x="104" y="100">~100+ SMs run independent thread blocks · CUDA, Triton</text>
  <rect class="s-box" x="70" y="112" width="580" height="128" rx="7"/>
  <text class="t t-b" x="84" y="134">SM</text><text class="t t-s" x="116" y="134">holds many warps and switches between them every cycle</text>
  <rect class="s-acc" x="90" y="146" width="540" height="84" rx="6"/>
  <text class="t t-b t-acc" x="104" y="168">WARP</text><text class="t t-s" x="150" y="168">32 threads, one instruction at a time (SIMT)</text>
  <g>
    <rect class="s-heat" x="104" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="130" y="184" width="20" height="22" rx="3"/>
    <rect class="s-heat" x="156" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="182" y="184" width="20" height="22" rx="3"/>
    <rect class="s-heat" x="208" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="234" y="184" width="20" height="22" rx="3"/>
    <rect class="s-heat" x="260" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="286" y="184" width="20" height="22" rx="3"/>
    <rect class="s-heat" x="312" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="338" y="184" width="20" height="22" rx="3"/>
    <rect class="s-heat" x="364" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="390" y="184" width="20" height="22" rx="3"/>
    <rect class="s-heat" x="416" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="442" y="184" width="20" height="22" rx="3"/>
    <rect class="s-heat" x="468" y="184" width="20" height="22" rx="3"/><rect class="s-heat" x="494" y="184" width="20" height="22" rx="3"/>
  </g>
  <text class="t t-s" x="528" y="200">… lanes 0–31</text>
</svg>`

const SIMD_LANES = [285, 335, 385, 435]
const MIMD_CORES: [number, string][] = [
  [525, 'f()'],
  [575, 'g()'],
  [625, 'h()'],
  [675, 'k()'],
]

/** Flynn figure as JSX: the pattern to use for small, regular SVGs. */
function FlynnFigure() {
  const uid = useUid() // marker ids must be unique per page
  const a = `${uid}a`
  const b = `${uid}b`
  return (
    <svg
      viewBox="0 0 720 290"
      role="img"
      aria-label="Three panels compare SISD, SIMD and MIMD. SISD: one instruction drives one core on one datum. SIMD: one instruction fans out to four lanes, each with its own datum. MIMD: four independent instruction streams drive four cores on four data."
    >
      <defs>
        <marker id={a} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path className="ah" d="M0,0 L10,5 L0,10 z" />
        </marker>
        <marker id={b} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path className="ah-acc" d="M0,0 L10,5 L0,10 z" />
        </marker>
      </defs>

      {/* SISD */}
      <rect className="s-panel" x={10} y={10} width={220} height={270} rx={8} />
      <text className="t-h" x={26} y={38}>SISD</text>
      <text className="t t-s" x={26} y={58}>one stream, one datum</text>
      <rect className="s-acc" x={70} y={76} width={100} height={28} rx={4} />
      <text className="t mid" x={120} y={95}>instr</text>
      <rect className="s-box" x={85} y={150} width={70} height={34} rx={4} />
      <text className="t mid" x={120} y={172}>core</text>
      <rect className="s-heat" x={70} y={222} width={100} height={28} rx={4} />
      <text className="t mid" x={120} y={241}>x[i]</text>
      <line className="s-lineacc" x1={120} y1={104} x2={120} y2={148} markerEnd={`url(#${b})`} />
      <line className="s-line" x1={120} y1={222} x2={120} y2={186} markerEnd={`url(#${a})`} />

      {/* SIMD */}
      <rect className="s-panel" x={250} y={10} width={220} height={270} rx={8} />
      <text className="t-h" x={266} y={38}>SIMD</text>
      <text className="t t-s" x={266} y={58}>one stream, many data</text>
      <rect className="s-acc" x={310} y={76} width={100} height={28} rx={4} />
      <text className="t mid" x={360} y={95}>vfmadd</text>
      {SIMD_LANES.map((cx, i) => (
        <g key={cx}>
          <line className="s-lineacc" x1={360} y1={104} x2={cx} y2={148} markerEnd={`url(#${b})`} />
          <rect className="s-box" x={cx - 21} y={150} width={42} height={34} rx={4} />
          <text className="t mid" x={cx} y={172}>{`ln${i}`}</text>
          <rect className="s-heat" x={cx - 21} y={222} width={42} height={28} rx={4} />
          <text className="t mid" x={cx} y={241}>{`x${i}`}</text>
          <line className="s-line" x1={cx} y1={222} x2={cx} y2={186} markerEnd={`url(#${a})`} />
        </g>
      ))}

      {/* MIMD */}
      <rect className="s-panel" x={490} y={10} width={220} height={270} rx={8} />
      <text className="t-h" x={506} y={38}>MIMD</text>
      <text className="t t-s" x={506} y={58}>many streams, many data</text>
      {MIMD_CORES.map(([cx, fn], i) => (
        <g key={cx}>
          <rect className="s-acc" x={cx - 21} y={76} width={42} height={28} rx={4} />
          <text className="t mid" x={cx} y={95}>{fn}</text>
          <line className="s-lineacc" x1={cx} y1={104} x2={cx} y2={148} markerEnd={`url(#${b})`} />
          <rect className="s-box" x={cx - 21} y={150} width={42} height={34} rx={4} />
          <text className="t mid" x={cx} y={172}>{`c${i}`}</text>
          <rect className="s-heat" x={cx - 21} y={222} width={42} height={28} rx={4} />
          <text className="t mid" x={cx} y={241}>{`d${i}`}</text>
          <line className="s-line" x1={cx} y1={222} x2={cx} y2={186} markerEnd={`url(#${a})`} />
        </g>
      ))}
    </svg>
  )
}

const TIMELINE: [string, string][] = [
  ['1945', 'Von Neumann architecture: one processor fetching instructions and data from one memory. The SISD baseline.'],
  ['1976', 'Cray-1 vector supercomputer. SIMD as a whole machine.'],
  ['1994', 'MPI standard and Beowulf clusters: cheap PCs plus a network beat custom supercomputers.'],
  ['1999', 'SSE on desktop CPUs: SIMD moves into every core.'],
  ['2005', 'Power wall. Clock speeds stall near 3–4 GHz, so vendors ship multicore instead.'],
  ['2007', 'CUDA 1.0: GPUs become general-purpose throughput processors.'],
  ['2016', 'Google reveals the TPU, an ASIC built around a systolic matrix unit.'],
  ['2017', 'Tensor Cores (NVIDIA Volta): matrix units inside the GPU.'],
  ['2021', 'Triton 1.0: tile-level GPU programming in Python.'],
  ['2022', 'FlashAttention: IO-aware kernels become mainstream.'],
  ['2026', "AI labs ship their own silicon, such as OpenAI's Jalapeño inference chip."],
]

export default function Module00() {
  return (
    <div className="m00">
      <Refresher>
        <p>
          You already know the practical side of this: tensors live on a GPU, a bigger batch size usually raises images per second, and training a large model needs many GPUs. This page names the hardware ideas behind those facts and shows where each one sits in a machine.
        </p>
      </Refresher>

      <H3>Flynn's taxonomy is a classification, not a timeline</H3>
      <p>
        In 1966 Michael Flynn sorted computers by two questions (<Term id="flynn-taxonomy">Flynn's taxonomy</Term>). How many <strong>instruction streams</strong> are running? How many <strong>data streams</strong> are they working on? That gives four boxes: <Term id="sisd">SISD</Term>, <Term id="simd">SIMD</Term>, MISD and <Term id="mimd">MIMD</Term>. MISD (many instructions on one datum) barely exists outside redundant flight computers, so we skip it.
      </p>

      <Fig
        caption={
          <>
            <strong>Cyan = instruction streams, magenta = data.</strong> SIMD has one cyan box feeding many lanes. MIMD has a cyan box per core, so each core can run different code. What we will call SIMT (CUDA) sits between the two: you write per-thread code, but groups of 32 threads share one instruction stream.
          </>
        }
      >
        <FlynnFigure />
      </Fig>

      <H3>A real machine is all of them, nested</H3>
      <p>The useful picture is a set of nested levels, each with its own Flynn class and its own programming tool. A GPU cluster training a model looks like this:</p>

      <Fig
        caption={
          <>
            <strong>Every level is parallel in a different way.</strong> Not drawn: the host CPU in each node, whose cores (MIMD) each contain SIMD vector units, and inside each of those, instruction-level parallelism. Modules 1 to 8 walk this picture from the innermost level outward.
          </>
        }
      >
        <RawSvg markup={NESTED_SVG} />
      </Fig>

      <Note label="Key idea: SPMD">
        <p>
          Almost every parallel program you will write is <strong>SPMD</strong>: single program, multiple data. You write one program, launch many copies, and each copy asks "who am I?" (an MPI rank, a CUDA <code>threadIdx</code>, a Triton <code>program_id</code>) to decide which slice of data it owns. Once you see this pattern, MPI, CUDA and Triton look much more alike than different.
        </p>
      </Note>

      <GoesWrong
        title="A batch-size-1 job on a big GPU"
        symptom={<>You move a detector from CPU to a GPU with 100+ streaming multiprocessors, run one image at a time, and <code>nvidia-smi</code> shows low utilization. Latency improves a little and throughput barely moves when you add a second GPU.</>}
        cause={<>The nesting above only pays off if there is parallel work for every level. One small image gives each kernel too few independent thread blocks to occupy all the SMs, and a second GPU has no extra work to take.</>}
        fix={<>Batch several images per forward pass, or run several streams or processes per GPU. Check utilization before you buy more hardware.</>}
      />

      <H3>The actual timeline</H3>
      <p>Each step below happened because the previous approach ran into a physical wall: clock speed, power, memory bandwidth or chip area.</p>
      <ol className="timeline">
        {TIMELINE.map(([yr, text]) => (
          <li key={yr}>
            <span className="yr">{yr}</span>
            {text}
          </li>
        ))}
      </ol>

      <InPractice>
        <p>Before you pick hardware or a framework option, ask which level of the picture a workload fills: SIMD lanes inside a core, threads across cores, thousands of GPU threads, or ranks across nodes. Each level needs its own kind of independent work, and a workload that cannot supply it will not speed up however much silicon you give it.</p>
      </InPractice>

      <Note kind="mac" label="Setting up">
        <ul>
          <li>
            <strong>Modules 1–4</strong> run on any laptop. On an Apple Silicon Mac, use the ARM NEON versions of the SIMD code. For OpenMP with Apple clang, run <code>brew install libomp</code> and compile with <code>-Xpreprocessor -fopenmp -lomp</code> plus <code>-I</code>/<code>-L</code> paths from <code>brew --prefix libomp</code>, or install GCC or LLVM clang from Homebrew.
          </li>
          <li>
            <strong>Module 5</strong> (MPI): <code>brew install open-mpi</code> lets you run several ranks on one machine.
          </li>
          <li>
            <strong>Modules 6–7</strong> (CUDA, Triton) need an NVIDIA GPU. A free Google Colab T4 is enough for every example here. Write CUDA in a cell with <code>%%writefile k.cu</code>, then run <code>!nvcc k.cu -o k && ./k</code>.
          </li>
          <li>
            <strong>Module 8</strong>: JAX on a Colab TPU runtime, or on CPU just to learn the API.
          </li>
        </ul>
      </Note>

      <FurtherReading
        items={[
          {
            title: 'Hennessy and Patterson, "A New Golden Age for Computer Architecture" (CACM, February 2019)',
            href: 'https://cacm.acm.org/magazines/2019/2/234352-a-new-golden-age-for-computer-architecture/abstract',
            why: 'Why the power wall ended easy clock-speed gains and pushed the industry toward domain-specific hardware.',
          },
        ]}
      />
    </div>
  )
}
