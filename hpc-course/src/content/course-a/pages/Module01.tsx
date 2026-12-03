import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, Note, Readout, Refresher, Term, TryIt, Walk, svg, useAnimation, useUid } from '../../../components'
import '../course-a.css'

/* ------------------------------------------------------------------ */
/* Figure 1: the 5-stage pipeline, with a data-dependency toggle.      */
/* The drawing code is the source's imperative code, almost unchanged. */
/* ------------------------------------------------------------------ */

const ST = ['IF', 'ID', 'EX', 'MEM', 'WB']
const NM = ['i1 load', 'i2 add', 'i3 mul', 'i4 store']
type Cell = { c: number; s: string; stall: boolean }

function schedule(dep: boolean): Cell[][] {
  const rows: Cell[][] = [[], [], [], []]
  const add = (r: number, c: number, s: string, stall = false) => rows[r].push({ c, s, stall })
  if (!dep) {
    for (let r = 0; r < 4; r++) for (let s = 0; s < 5; s++) add(r, r + s + 1, ST[s])
    return rows
  }
  for (let s = 0; s < 5; s++) add(0, s + 1, ST[s])
  add(1, 2, 'IF'); add(1, 3, 'ID'); add(1, 4, 'ID', true); add(1, 5, 'EX'); add(1, 6, 'MEM'); add(1, 7, 'WB')
  add(2, 3, 'IF'); add(2, 4, 'IF', true); add(2, 5, 'ID'); add(2, 6, 'EX'); add(2, 7, 'MEM'); add(2, 8, 'WB')
  for (let s = 0; s < 5; s++) add(3, 5 + s, ST[s])
  return rows
}
const X = (c: number) => 118 + (c - 1) * 55
const Y = (r: number) => 44 + r * 38

function PipelineFigure() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const [dep, setDep] = useState(false)

  const anim = useAnimation({
    steps: dep ? 9 : 8,
    intervalMs: 900,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      const rows = schedule(dep)
      svg.wipe(sv)
      svg.defs(sv, [[`${uid}m1`, 'ah-heat']])
      svg.T(sv, 't-s', 20, 26, 'cycle →')
      if (t >= 1) svg.R(sv, 's-panel', X(t) - 2, 32, 55, 4 * 38 + 4, 4)
      for (let c = 1; c <= tot; c++) svg.T(sv, 'mid ' + (c === t ? 't-acc t-b' : 't-s'), X(c) + 25.5, 26, String(c))
      for (let r = 0; r < 4; r++) svg.T(sv, '', 20, Y(r) + 19, NM[r])
      rows.forEach((cells, r) => {
        cells.forEach((k) => {
          if (k.c > t) return
          let cls = k.stall ? 's-heat' : k.c === t ? 's-acc' : 's-box'
          if (k.c === t) cls += ' flash'
          svg.R(sv, cls, X(k.c), Y(r), 51, 30, 3)
          svg.T(sv, 'mid' + (k.stall ? ' t-heat t-b' : ''), X(k.c) + 25.5, Y(r) + 19, k.stall ? 'stall' : k.s)
        })
      })
      if (dep && t >= 5) svg.L(sv, 's-lineheat', X(4) + 44, Y(0) + 30, X(5) + 12, Y(1), `${uid}m1`)
      if (dep) {
        svg.T(sv, 't-s t-heat', 20, 212, 'i2 needs the value i1 loads, and that value exists only after MEM (cycle 4).')
        svg.T(sv, 't-s t-heat', 20, 228, 'So i2 waits one cycle in ID (stall), then takes it by forwarding. i3 and i4 slip behind it.')
      } else {
        svg.T(sv, 't-s', 20, 212, 'All four instructions are independent: a new one enters IF every cycle.')
      }
      const occ: string[] = []
      for (const s of ST)
        rows.forEach((cells, r) =>
          cells.forEach((k) => {
            if (k.c === t && k.s === s) occ.push(s + ' ' + NM[r].split(' ')[0] + (k.stall ? ' (stall)' : ''))
          }),
        )
      if (dep && t === 4) occ.push('EX <span class="hot">bubble</span>')
      const done = rows.filter((cells) => cells[cells.length - 1].c <= t).length
      let h = `<b>Cycle ${t} of ${tot}</b> · ${occ.length ? occ.join(' · ') : 'pipeline empty, press Step'}<br>instructions finished: <b>${done} of 4</b>`
      if (t === tot)
        h +=
          ' · ' +
          (dep
            ? '<span class="hot">9 cycles</span>: the dependency cost one bubble (an independent set takes 8).'
            : '8 cycles for 4 instructions. Without pipelining it would take 4 × 5 = 20.')
      return h
    },
  })

  // Toggling the dependency changes the schedule: jump to the finished frame (or restart if playing).
  const { refresh } = anim
  useEffect(() => refresh(), [dep, refresh])

  return (
    <Fig
      ref={anim.ref}
      controls={
        <Controls anim={anim} label="Pipeline animation controls">
          <label>
            <input type="checkbox" checked={dep} onChange={(e) => setDep(e.target.checked)} /> Data dependency: i2 needs i1's result
          </label>
        </Controls>
      }
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>A classic 5-stage pipeline.</strong> Each instruction still takes 5 cycles (latency), but once the pipeline is full one finishes every cycle (throughput). If i2 needs i1's result, it has to wait. That waiting is a <em>dependency stall</em>, and avoiding it is the point of the code below. Tick the box to insert that dependency and watch the bubble appear.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 640 236"
        role="img"
        aria-label="Pipeline chart: four instructions each pass through fetch, decode, execute, memory and writeback, starting one cycle apart, so four instructions finish in eight cycles instead of twenty."
      />
    </Fig>
  )
}

/* ------------------------------------------------------------------ */
/* Figure 2: 1 vs 4 accumulators on a 4-stage adder.                   */
/* ------------------------------------------------------------------ */

const N = 16
const ISS: number[][] = [[], []]
for (let k = 0; k < N; k++) {
  ISS[0][k] = 4 * k + 1
  ISS[1][k] = 4 * Math.floor(k / 4) + (k % 4) + 1
}
const END = [ISS[0][N - 1] + 3, ISS[1][N - 1] + 3]
const CH = ['s-acc', 's-heat', 's-ok', 's-mute']

function stats(s: number, t: number) {
  let inflight = 0
  let done = 0
  let busy = 0
  for (let i = 0; i < N; i++) {
    if (ISS[s][i] <= t && t <= ISS[s][i] + 3) inflight++
    if (ISS[s][i] + 3 <= t) done++
  }
  for (let c = 1; c <= Math.min(t, END[s]); c++) for (let i = 0; i < N; i++) if (ISS[s][i] <= c && c <= ISS[s][i] + 3) busy++
  const span = Math.min(t, END[s])
  return { inflight, done, util: span ? Math.round((100 * busy) / (4 * span)) : 0 }
}

function IlpFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: END[0],
    intervalMs: 200,
    hold: 12,
    initialSpeed: 2,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const info: ReturnType<typeof stats>[] = []
      for (const s of [0, 1]) {
        const x0 = s ? 330 : 10
        const st = stats(s, t)
        info.push(st)
        svg.R(sv, 's-panel', x0, 8, 300, 236, 8)
        svg.T(sv, 't-b', x0 + 14, 30, s ? '4 accumulators' : '1 accumulator')
        svg.T(sv, 't-s', x0 + 14, 48, s ? 'four independent chains interleave' : 'each add waits for the one before')
        for (let j = 0; j < 4; j++) {
          let occ = -1
          for (let i = 0; i < N; i++) if (ISS[s][i] + j === t) occ = i
          const bx = x0 + 20 + j * 68
          svg.R(sv, occ >= 0 ? CH[s ? occ % 4 : 0] : 's-box', bx, 62, 54, 40, 4)
          if (occ >= 0) svg.T(sv, 't-s mid', bx + 27, 86, (s ? 'a' + (occ % 4) + ' ' : '') + 'x' + occ)
          svg.T(sv, 't-s mid', bx + 27, 118, 'stage ' + (j + 1))
          if (j < 3) svg.L(sv, 's-line', bx + 54, 82, bx + 68, 82)
        }
        svg.T(sv, 't-s', x0 + 14, 142, 'adds, in program order:')
        for (let i = 0; i < N; i++) {
          const cls = ISS[s][i] + 3 <= t ? 's-ok' : ISS[s][i] <= t ? CH[s ? i % 4 : 0] : 's-box'
          svg.R(sv, cls, x0 + 14 + i * 17, 150, 14, 14, 2)
        }
        svg.T(sv, '', x0 + 14, 192, 'adds finished: ' + st.done + ' of ' + N)
        svg.T(sv, '', x0 + 14, 210, 'in flight: ' + st.inflight + ' of 4 slots')
        svg.T(sv, 't-s' + (t >= END[s] ? ' t-b' : ''), x0 + 14, 230, t >= END[s] ? 'all done at cycle ' + END[s] : 'adder busy so far: ' + st.util + '%')
      }
      svg.T(sv, 't-b mid', 320, 266, 'cycle ' + t)
      return (
        `<b>Cycle ${t}</b> · 1 accumulator: ${info[0].done}/${N} adds done, adder ${info[0].util}% busy · 4 accumulators: ${info[1].done}/${N} done, adder ${info[1].util}% busy` +
        (t >= tot
          ? `<br>1 accumulator needs <b>${END[0]} cycles</b>; 4 accumulators need <b>${END[1]}</b>, about <span class="hot">${(END[0] / END[1]).toFixed(1)}× faster</span>. For long arrays the ratio approaches 4× (4n / (n+3)), the adder latency.`
          : t === 0
            ? '<br>Press Step or Play. Each add takes 4 cycles to travel the adder; a new one may start every cycle.'
            : '')
      )
    },
  })
  return (
    <Fig
      ref={anim.ref}
      controls={<Controls anim={anim} label="Accumulator comparison animation controls" speeds={[1, 2, 4]} />}
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>Sixteen adds, one adder with 4-cycle latency.</strong> One accumulator forms a single dependency chain. Four accumulators give four chains that interleave. The model starts one add per cycle, so the speedup tops out at 4×; real cores have two add ports, which is why the walkthrough suggests 8 accumulators.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 640 276"
        role="img"
        aria-label="Two adder pipelines side by side. With one accumulator every add waits for the previous result, so one of four stages is busy and 16 adds take 64 cycles. With four accumulators four independent adds are in flight at once and the same 16 adds take 19 cycles."
      />
    </Fig>
  )
}

export default function Module01() {
  return (
    <div className="m01">
      <Refresher>
        <p>
          <Link to="/course/00-the-map#a-real-machine-is-all-of-them-nested">Module 00</Link> placed instruction-level parallelism at the innermost level of the machine, inside each core. This page opens that level up. It reuses the idea of a <Term id="sisd">SISD</Term> stream from <Link to="/course/00-the-map#flynn-s-taxonomy-is-a-classification-not-a-timeline">Flynn's taxonomy</Link>: one instruction stream that the hardware still overlaps behind your back.
        </p>
      </Refresher>

      <H3>The idea</H3>
      <p>A core repeatedly fetches an instruction, decodes it, executes it, touches memory, and writes the result back. In the 1980s each step took one cycle and instructions ran one at a time. Modern cores overlap everything:</p>
      <ul>
        <li><strong><Term id="pipelining">Pipelining</Term>.</strong> While instruction 1 executes, instruction 2 is being decoded and instruction 3 fetched, like an assembly line.</li>
        <li><strong><Term id="superscalar">Superscalar</Term>.</strong> A core has several execution ports. A recent x86 or Apple core can start two to four floating-point operations per cycle.</li>
        <li><strong><Term id="out-of-order-execution">Out-of-order execution</Term>.</strong> The core looks a few hundred instructions ahead and runs whatever has its inputs ready, not strictly in program order.</li>
        <li><strong><Term id="branch-prediction">Branch prediction</Term>.</strong> The core guesses which way an <code>if</code> will go and runs ahead speculatively. A wrong guess costs roughly 15–20 cycles of thrown-away work.</li>
      </ul>
      <p>Together these are called <strong><Term id="instruction-level-parallelism">instruction-level parallelism</Term> (ILP)</strong>. You get it for free, but only if independent work exists for the hardware to overlap.</p>

      <PipelineFigure />

      <H3>Code: latency-bound versus throughput-bound</H3>
      <p>Summing an array looks trivially serial. On a modern core, a floating-point add has a <strong><Term id="latency">latency</Term></strong> of about 3–4 cycles, but the core can <strong>start</strong> two adds every cycle. The naive loop wastes most of that.</p>

      <p>Here is that difference as a picture. A floating-point add takes 4 cycles to travel the adder, shown as four stages, yet the adder can accept a new add every cycle. Count how many of the four stages hold work on each side.</p>
      <IlpFigure />

      <Code lang="cpp" file="sum_ilp.cpp">{String.raw`
#include <chrono>
#include <cstdio>
#include <vector>

// One long dependency chain: every add needs the previous value of s.
float sum_chain(const float* x, size_t n) {
    float s = 0.0f;
    for (size_t i = 0; i < n; ++i)
        s += x[i];                       // waits ~4 cycles for the previous add
    return s;
}

// Four independent chains: the core can have four adds in flight at once.
float sum_4acc(const float* x, size_t n) {
    float s0 = 0.0f, s1 = 0.0f, s2 = 0.0f, s3 = 0.0f;
    size_t i = 0;
    for (; i + 4 <= n; i += 4) {
        s0 += x[i];
        s1 += x[i + 1];
        s2 += x[i + 2];
        s3 += x[i + 3];
    }
    for (; i < n; ++i) s0 += x[i];       // leftover tail
    return (s0 + s1) + (s2 + s3);
}

template <class F>
double time_ms(F f, int reps = 20) {
    double best = 1e30;
    for (int r = 0; r < reps; ++r) {     // keep the best run: least noise
        auto t0 = std::chrono::steady_clock::now();
        volatile float sink = f();       // volatile stops the call being optimised away
        (void)sink;
        auto t1 = std::chrono::steady_clock::now();
        best = std::min(best, std::chrono::duration<double, std::milli>(t1 - t0).count());
    }
    return best;
}

int main() {
    std::vector<float> x(1 << 22, 1.0f);   // 4M floats = 16 MB
    std::printf("chain: %.2f ms\n", time_ms([&] { return sum_chain(x.data(), x.size()); }));
    std::printf("4 acc: %.2f ms\n", time_ms([&] { return sum_4acc(x.data(), x.size()); }));
}
// build: clang++ -O2 -std=c++17 sum_ilp.cpp -o sum_ilp   (no -ffast-math, on purpose)
`}</Code>

      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>In <code>sum_chain</code>, iteration <em>i</em> cannot start its add until iteration <em>i−1</em> has finished, because both write <code>s</code>. The loop runs at one add per ~4 cycles, no matter how many adders the core has.</Walk.Step>
        <Walk.Step>Why doesn't the compiler fix this? Floating-point addition is <strong>not associative</strong>: <code>(a+b)+c</code> can differ from <code>a+(b+c)</code> in the last bits. Without <code>-ffast-math</code>, the compiler must keep your exact order of operations.</Walk.Step>
        <Walk.Step><code>sum_4acc</code> creates four <em>independent</em> chains. The out-of-order engine sees that <code>s1 += x[i+1]</code> doesn't depend on <code>s0</code> and starts it straight away. You should see roughly 2–4× speedup. Try 8 accumulators: on cores with two FP add ports and 4-cycle latency, about 8 adds are needed to fill the pipeline.</Walk.Step>
        <Walk.Step>The tail loop handles <code>n</code> not divisible by 4. This "main loop plus remainder" shape will come back in SIMD and CUDA code.</Walk.Step>
        <Walk.Step>The harness keeps the <strong>best</strong> of 20 runs and writes the result to a <code>volatile</code> variable. Without that, the compiler may decide the result is unused and delete the whole loop. That is the most common benchmarking mistake.</Walk.Step>
      </Walk>

      <Note>
        <p><strong>Latency</strong> is how long one operation takes. <strong><Term id="throughput">Throughput</Term></strong> is how many complete per unit of time. Every level of hardware in this course, from adders to GPUs to clusters, has more throughput than any single dependency chain can use. Parallel programming means producing enough independent work to cover the latency.</p>
      </Note>

      <GoesWrong
        title="A dependency chain hides behind a clean loop"
        symptom={<>The sum of 4M floats takes several times longer than the memory system needs to deliver 16 MB. <code>perf stat</code> shows low instructions per cycle (IPC) for a core that could retire several per cycle, and adding more arithmetic to the loop body costs almost nothing.</>}
        cause={<>Every add reads the <code>s</code> that the previous add wrote, so the loop retires one add per add latency (about 4 cycles) while the other FP ports sit idle. Without <code>-ffast-math</code> the compiler may not reassociate the sum to break the chain.</>}
        fix={<>Split the sum into 4 to 8 independent accumulators, as in <code>sum_4acc</code>. Confirm the diagnosis by watching the time drop as you raise the accumulator count.</>}
      />

      <H3>Branches: the other ILP killer</H3>
      <p>The classic demonstration: the same loop runs several times faster on sorted data, because the branch becomes predictable.</p>
      <Code lang="cpp" file="branch.cpp">{String.raw`
// Unpredictable if data is random: ~50% mispredictions, ~15-20 cycles each.
long sum_big(const int* v, size_t n) {
    long s = 0;
    for (size_t i = 0; i < n; ++i)
        if (v[i] >= 128) s += v[i];
    return s;
}

// Branchless: compute both outcomes and select. No prediction needed,
// and the compiler can now also vectorise it (module 3).
long sum_big_branchless(const int* v, size_t n) {
    long s = 0;
    for (size_t i = 0; i < n; ++i)
        s += (v[i] >= 128) ? v[i] : 0;   // usually compiles to cmov / select
    return s;
}
`}</Code>

      <GoesWrong
        title="Timing the first run, or timing a loop that was deleted"
        symptom={<>The first call is clearly slower than later calls, or a benchmark reports 0.00 ms for a loop over millions of elements and changes by 10% between builds.</>}
        cause={<>The first run pays for page faults, cold caches and a CPU still ramping its clock. A result that is never used lets the optimizer delete the loop entirely.</>}
        fix={<>Run one untimed warmup, then repeat and keep the minimum or the median. Consume the result, as the <code>volatile</code> sink above does.</>}
      />

      <InPractice>
        <p>Treat a single loop-carried value (a running sum, a max, a pointer chase) as the first suspect when a loop is slower than its memory traffic predicts. Break the chain with independent accumulators, and keep data-dependent branches out of hot loops, or make them predictable. The same habit carries over: SIMD, GPU threads and pipelined kernels all need independent work in flight.</p>
      </InPractice>

      <Checks>
        <Check q="An FP multiply has 4-cycle latency and the core can start 2 per cycle. How many independent multiplies must be in flight to saturate it?">
          <p>Latency × throughput = 4 × 2 = <strong>8</strong>. This is Little's law, and it appears again for memory (bytes in flight) and GPUs (warps in flight).</p>
        </Check>
        <Check q={<>Why can <code>-ffast-math</code> change the printed result of <code>sum_chain</code>?</>}>
          <p>It allows the compiler to reassociate the additions, for example into several accumulators or SIMD lanes. That changes rounding. The result is not wrong, just differently rounded, but it can break code that depends on exact IEEE behaviour (NaN checks, Kahan summation).</p>
        </Check>
      </Checks>

      <TryIt>
        <li>Run <code>sum_ilp.cpp</code> with 1, 2, 4, 8 and 16 accumulators. Plot time against accumulator count and find where it stops improving.</li>
        <li>Add <code>-O3 -ffast-math -march=native</code> and compare. The compiler will now vectorize the chain version as well (module 3).</li>
      </TryIt>

      <FurtherReading
        items={[
          {
            title: 'Agner Fog, The microarchitecture of Intel, AMD and VIA CPUs',
            href: 'https://www.agner.org/optimize/microarchitecture.pdf',
            why: 'Pipelines, ports, latencies and branch predictors of real x86 cores, written for programmers.',
          },
        ]}
      />
    </div>
  )
}
