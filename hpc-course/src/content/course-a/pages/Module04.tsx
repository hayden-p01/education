import { useEffect, useRef, useState } from 'react'
import { Check, Checks, Code, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Readout, ReadingPaper, Refresher, Term, TryIt, Walk, Widget, svg, useAnimation, useUid } from '../../../components'
import { Link } from 'react-router-dom'
import '../course-a.css'

/* ------------------------------------------------------------------ */
/* Figure: false sharing ping-pong (12 writes), with a padding toggle.  */
/* ------------------------------------------------------------------ */

type Group = { g: SVGElement; cells: SVGElement[]; txt: SVGElement[]; lab: SVGElement }
type Els = {
  root: SVGSVGElement
  core: SVGElement[]
  state: SVGElement[]
  ghost: SVGElement[]
  A: Group
  B: Group
  invA: SVGElement
  invB: SVGElement
  fetch: SVGElement[]
  c: SVGElement[]
}

function buildFalseSharing(sv: SVGSVGElement, uid: string): Els {
  const { S, R, T, L } = svg
  svg.wipe(sv)
  svg.defs(sv, [[`${uid}a`, 'ah'], [`${uid}b`, 'ah-heat']])
  const mA = `${uid}a`
  const mB = `${uid}b`
  const core = [R(sv, 's-box', 40, 14, 240, 40, 6), R(sv, 's-box', 360, 14, 240, 40, 6)]
  T(sv, 'mid', 160, 39, 'core 0 · writes partial[0]')
  T(sv, 'mid', 480, 39, 'core 1 · writes partial[1]')
  L(sv, 's-line', 160, 54, 160, 78, mA)
  L(sv, 's-line', 480, 54, 480, 78, mA)
  R(sv, 's-panel', 40, 80, 240, 92, 6)
  R(sv, 's-panel', 360, 80, 240, 92, 6)
  T(sv, 't-s', 52, 98, 'L1 of core 0')
  T(sv, 't-s', 372, 98, 'L1 of core 1')
  const state = [T(sv, 't-s end', 268, 98, ''), T(sv, 't-s end', 588, 98, '')]
  const ghost = [R(sv, 's-pend', 50, 106, 222, 40, 4), R(sv, 's-pend', 370, 106, 222, 40, 4)]
  const group = (dx: number): Group => {
    const g = S(sv, 'g', 'slide', {})
    const cells: SVGElement[] = []
    const txt: SVGElement[] = []
    for (let i = 0; i < 8; i++) {
      cells.push(R(g, 's-box', 52 + i * 27, 110, 25, 30, 0))
      txt.push(T(g, 't-s mid', 64.5 + i * 27, 130, ''))
    }
    const lab = T(g, 't-s', 52, 160, '')
    g.style.transform = `translate(${dx}px,0px)`
    return { g, cells, txt, lab }
  }
  const A = group(0)
  const B = group(320)
  const invA = S(sv, 'g', null, {})
  L(invA, 's-lineheat', 282, 114, 356, 114, mB)
  T(invA, 't-s t-heat mid', 320, 106, 'invalidate')
  const invB = S(sv, 'g', null, {})
  L(invB, 's-lineheat', 358, 142, 284, 142, mB)
  T(invB, 't-s t-heat mid', 320, 158, 'invalidate')
  R(sv, 's-panel', 40, 216, 560, 34, 6)
  T(sv, 'mid', 320, 238, 'shared L3: supplies the line on a miss')
  L(sv, 's-line s-dash', 130, 172, 130, 214, mA)
  L(sv, 's-line s-dash', 450, 172, 450, 214, mA)
  const fetch = [S(sv, 'g', null, {}), S(sv, 'g', null, {})]
  L(fetch[0], 's-lineheat', 190, 214, 190, 174, mB)
  T(fetch[0], 't-s t-heat', 198, 196, 'miss')
  L(fetch[1], 's-lineheat', 510, 214, 510, 174, mB)
  T(fetch[1], 't-s t-heat', 518, 196, 'miss')
  const c = [T(sv, 't-b', 40, 276, ''), T(sv, 't-b t-heat', 200, 276, ''), T(sv, 't-b', 430, 276, '')]
  return { root: sv, core, state, ghost, A, B, invA, invB, fetch, c }
}

const vis = (e: SVGElement, on: boolean) => {
  e.style.visibility = on ? 'visible' : 'hidden'
}
function setCells(grp: Group, kind: 'line' | 'A' | 'B') {
  for (let i = 0; i < 8; i++) {
    let cls = 's-box'
    let s = ''
    if (kind === 'line') {
      if (i === 0) { cls = 's-acc'; s = 'p0' } else if (i === 1) { cls = 's-heat'; s = 'p1' }
    } else if (kind === 'A') {
      if (i === 0) { cls = 's-acc'; s = 'p0' } else cls = 's-panel'
    } else if (i === 0) { cls = 's-heat'; s = 'p1' } else cls = 's-panel'
    grp.cells[i].setAttribute('class', cls)
    grp.txt[i].textContent = s
  }
  grp.lab.textContent = kind === 'line' ? 'one 64-byte line: p0 … p7' : kind === 'A' ? 'line A: p0 + padding' : 'line B: p1 + padding'
}

function FalseSharingFigure() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const els = useRef<Els | null>(null)
  const [pad, setPad] = useState(false)

  const anim = useAnimation({
    steps: 12,
    intervalMs: 900,
    hold: 3,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      if (!els.current || els.current.root !== sv || !sv.firstChild) els.current = buildFalseSharing(sv, uid)
      const e = els.current
      const w = t >= 1 ? (t - 1) % 2 : -1
      e.core[0].setAttribute('class', w === 0 ? 's-acc' : 's-box')
      e.core[1].setAttribute('class', w === 1 ? 's-heat' : 's-box')
      let misses: number
      let hits: number
      let h: string
      vis(e.invA, false)
      vis(e.invB, false)
      vis(e.fetch[0], false)
      vis(e.fetch[1], false)
      if (!pad) {
        setCells(e.A, 'line')
        vis(e.B.g, false)
        vis(e.A.g, t >= 1)
        if (t >= 1) e.A.g.style.transform = `translate(${w * 320}px,0px)`
        vis(e.ghost[0], !(w === 0))
        vis(e.ghost[1], !(w === 1))
        e.state[0].textContent = w === 0 ? 'Modified' : t >= 2 ? 'Invalid' : 'empty'
        e.state[1].textContent = w === 1 ? 'Modified' : t >= 2 ? 'Invalid' : 'empty'
        misses = Math.max(0, t - 1)
        hits = 0
        if (t >= 1) {
          vis(e.fetch[w], true)
          svg.restart(e.fetch[w], 'flash')
        }
        if (t >= 2) {
          const iv = w === 0 ? e.invA : e.invB
          vis(iv, true)
          svg.restart(iv, 'flash')
        }
        if (t === 0) h = 'Press Step or Play. Core 0 increments <code>partial[0]</code> and core 1 increments <code>partial[1]</code>. They never touch the same variable, yet both sit in one 64-byte line.'
        else if (t === 1) h = "<b>Write 1, core 0.</b> Cold miss: the line comes from L3 into core 0's L1 and becomes Modified."
        else h = '<b>Write ' + t + ', core ' + w + '.</b> The line is Modified in core ' + (1 - w) + "'s L1. Core " + w + ' must invalidate that copy and pull the line over: <span class="hot">coherence miss #' + misses + '</span>.'
      } else {
        setCells(e.A, 'A')
        setCells(e.B, 'B')
        e.A.g.style.transform = 'translate(0px,0px)'
        e.B.g.style.transform = 'translate(320px,0px)'
        vis(e.A.g, t >= 1)
        vis(e.B.g, t >= 2)
        vis(e.ghost[0], t < 1)
        vis(e.ghost[1], t < 2)
        e.state[0].textContent = t >= 1 ? 'Modified' : 'empty'
        e.state[1].textContent = t >= 2 ? 'Modified' : 'empty'
        misses = 0
        hits = Math.max(0, t - 2)
        if (t === 1 || t === 2) {
          vis(e.fetch[w], true)
          svg.restart(e.fetch[w], 'flash')
        }
        if (t === 0) h = "Padded: each core's slot sits in its own 64-byte line (<code>alignas(64)</code>). Press Step or Play."
        else if (t <= 2) h = '<b>Write ' + t + ', core ' + w + '.</b> Cold miss: core ' + w + ' loads its own line once.'
        else h = '<b>Write ' + t + ', core ' + w + '.</b> Its line is already Modified in its own L1, so the write is a hit. No invalidation, no traffic between cores.'
      }
      e.c[0].textContent = 'writes: ' + t
      e.c[1].textContent = 'coherence misses: ' + misses
      e.c[2].textContent = 'L1 write hits: ' + hits
      if (t === tot) h += '<br>After ' + tot + ' writes: <b>' + misses + ' coherence misses</b>' + (pad ? ' with padding.' : ' without padding. Each one costs far more than an L1 hit.')
      return h
    },
  })
  const { refresh } = anim
  useEffect(() => refresh(), [pad, refresh])

  return (
    <Fig
      ref={anim.ref}
      controls={
        <Controls anim={anim} label="False sharing animation controls">
          <label>
            <input type="checkbox" checked={pad} onChange={(e) => setPad(e.target.checked)} /> Padded: one cache line per core
          </label>
        </Controls>
      }
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>False sharing.</strong> The two threads never touch the same variable, so there is no race, but coherence works per <em>cache line</em>. Each write by one core forces the other to re-fetch the line. Fix it with thread-local accumulators, as in the code above, or pad each slot to its own line: <code>struct alignas(64) Slot {'{'} double v; {'}'};</code> (use 128 on Apple M-series, or <code>std::hardware_destructive_interference_size</code>). Tick the padding box to see each core keep its own line.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 640 290"
        role="img"
        aria-label="False sharing: core 0 writes partial[0] and core 1 writes partial[1]. Both sit in the same 64-byte cache line, so every write invalidates the other core's copy and the line bounces between caches."
      />
    </Fig>
  )
}

/* ------------------------------------------------------------------ */
/* Amdahl versus Gustafson calculator                                   */
/* ------------------------------------------------------------------ */

function AmdahlWidget() {
  const svgRef = useRef<SVGSVGElement>(null)
  const outRef = useRef<HTMLDivElement>(null)
  const [pv, setPv] = useState(950)
  const [nv, setNv] = useState(6)
  const p = pv / 1000
  const N = Math.pow(2, nv)

  useEffect(() => {
    const sv = svgRef.current
    const out = outRef.current
    if (!sv || !out) return
    const W = 640, H = 300, ml = 56, mr = 120, mt = 14, mb = 42
    const xs = (n: number) => ml + (Math.log2(n) / 10) * (W - ml - mr)
    const ys = (s: number) => H - mb - (Math.log2(s) / 10) * (H - mt - mb)
    svg.wipe(sv)
    for (let k = 0; k <= 10; k += 2) {
      const v = Math.pow(2, k)
      svg.S(sv, 'line', 's-grid', { x1: xs(v), y1: mt, x2: xs(v), y2: H - mb })
      svg.S(sv, 'text', 't t-s mid', { x: xs(v), y: H - mb + 16 }, String(v))
      svg.S(sv, 'line', 's-grid', { x1: ml, y1: ys(v), x2: W - mr, y2: ys(v) })
      svg.S(sv, 'text', 't t-s end', { x: ml - 8, y: ys(v) + 4 }, v + '×')
    }
    svg.S(sv, 'text', 't t-s mid', { x: (ml + W - mr) / 2, y: H - 8 }, 'cores N (log scale)')
    const am = (n: number) => 1 / (1 - p + p / n)
    const gu = (n: number) => 1 - p + p * n
    const curve = (f: (n: number) => number) => {
      const pts: string[] = []
      for (let t = 0; t <= 100; t++) {
        const n = Math.pow(2, t / 10)
        pts.push(xs(n) + ',' + ys(Math.min(1024, f(n))))
      }
      return pts.join(' ')
    }
    svg.S(sv, 'polyline', 's-line s-dash', { points: curve((n) => n) })
    svg.S(sv, 'polyline', 's-lineheat', { style: 'stroke-width:2.5', points: curve(gu) })
    svg.S(sv, 'polyline', 's-lineacc', { style: 'stroke-width:2.5', points: curve(am) })
    const lim = 1 / (1 - p)
    if (lim <= 1024) svg.S(sv, 'line', 's-lineacc s-dash', { style: 'stroke-width:1', x1: ml, y1: ys(lim), x2: W - mr, y2: ys(lim) })
    const lx = W - mr + 10
    svg.S(sv, 'text', 't t-s', { x: lx, y: ys(1024) + 4 }, 'ideal')
    svg.S(sv, 'text', 't t-s t-heat', { x: lx, y: ys(Math.min(1024, gu(1024))) + 18 }, 'Gustafson')
    svg.S(sv, 'text', 't t-s t-acc', { x: lx, y: ys(am(1024)) + 4 }, 'Amdahl')
    svg.S(sv, 'line', 's-line s-dash', { x1: xs(N), y1: mt, x2: xs(N), y2: H - mb })
    svg.S(sv, 'circle', 's-accf', { cx: xs(N), cy: ys(am(N)), r: 5 })
    const a = am(N)
    const g = gu(N)
    out.innerHTML =
      'Amdahl (fixed problem): <b>' + a.toFixed(1) + '×</b> on ' + N + ' cores, efficiency ' + ((a / N) * 100).toFixed(0) + '%, ceiling ' + (lim > 9999 ? '∞' : lim.toFixed(0) + '×') +
      '<br>Gustafson (problem grows with N): <span class="hot">' + g.toFixed(1) + '×</span>'
  }, [p, N])

  return (
    <Widget title="Speedup calculator">
      <div className="controls">
        <label>
          Parallel fraction p <input type="range" min={500} max={999} value={pv} onChange={(e) => setPv(Number(e.target.value))} />{' '}
          <span className="val">{(p * 100).toFixed(1)}%</span>
        </label>
        <label>
          Cores N <input type="range" min={0} max={10} value={nv} onChange={(e) => setNv(Number(e.target.value))} /> <span className="val">{N}</span>
        </label>
      </div>
      <div className="fig-scroll">
        <svg ref={svgRef} viewBox="0 0 640 300" role="img" aria-label="Log-log chart of speedup against core count for ideal scaling, Amdahl's law and Gustafson's law" />
      </div>
      <Readout ref={outRef} live />
    </Widget>
  )
}

export default function Module04() {
  return (
    <div className="m04">
      <Refresher>
        <p>
          <Link to="/course/02-memory-roofline#the-memory-wall">Module 02</Link> explained cache lines and why memory bandwidth, not arithmetic, often limits a loop. <Link to="/course/03-simd#the-idea">Module 03</Link> used one thread to fill vector lanes. This page adds more cores, and both ideas return: coherence works per cache line, and DRAM bandwidth is shared.
        </p>
      </Refresher>
      <H3>The idea</H3>
      <p>After 2005, clock speed stopped rising (the power wall), so vendors put several cores on one chip. Each core runs its own instruction stream, which is <Term id="mimd">MIMD</Term>, and all cores see the same memory. Threads are the software side: independent instruction streams inside one process that share its address space.</p>
      <ul>
        <li><strong>Shared memory is convenient</strong>: any thread can read any data, with no copying.</li>
        <li><strong>Shared memory is dangerous</strong>: two threads writing the same location without coordination is a <Term id="data-race">data race</Term>, which is undefined behaviour in C++.</li>
        <li><strong>Caches must stay coherent.</strong> When one core writes a <Term id="cache-line">cache line</Term>, copies in other cores' caches are invalidated (the MESI protocol). This is correct, but it can be very slow.</li>
      </ul>

      <H3>Code: a parallel sum, done right</H3>
      <Code lang="cpp" file="parallel_sum.cpp">{String.raw`
#include <algorithm>
#include <numeric>
#include <thread>
#include <vector>

double parallel_sum(const std::vector<double>& x, unsigned nthreads) {
    std::vector<double> partial(nthreads, 0.0);
    std::vector<std::thread> pool;
    const size_t n = x.size();
    const size_t chunk = (n + nthreads - 1) / nthreads;      // ceil division

    for (unsigned t = 0; t < nthreads; ++t) {
        pool.emplace_back([&, t] {                            // t by value, rest by reference
            const size_t begin = std::min(n, t * chunk);
            const size_t end   = std::min(n, begin + chunk);
            double s = 0.0;                                   // thread-LOCAL accumulator
            for (size_t i = begin; i < end; ++i) s += x[i];
            partial[t] = s;                                   // one shared write, at the end
        });
    }
    for (auto& th : pool) th.join();                          // wait for all threads
    return std::accumulate(partial.begin(), partial.end(), 0.0);
}

int main() {
    std::vector<double> x(50'000'000, 1.0);
    unsigned hw = std::max(1u, std::thread::hardware_concurrency());
    return parallel_sum(x, hw) == 5e7 ? 0 : 1;
}
// build: clang++ -O2 -std=c++17 -pthread parallel_sum.cpp
`}</Code>

      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>This is SPMD again: every thread runs the same lambda, and <code>t</code> ("who am I") picks the slice. Contiguous chunks keep each thread's accesses sequential, so prefetchers stay effective.</Walk.Step>
        <Walk.Step><code>[&amp;, t]</code> captures <code>t</code> by value. Capturing it by reference is a classic bug: the loop variable keeps changing while threads start.</Walk.Step>
        <Walk.Step>Each thread accumulates into a local <code>s</code>, which lives in a register, and writes to shared memory once. The two tempting alternatives below are both wrong or slow.</Walk.Step>
        <Walk.Step><code>join()</code> is a barrier: the main thread waits until every worker has finished. The final combine is tiny and serial.</Walk.Step>
      </Walk>

      <Code lang="cpp" file="what_not_to_do.cpp">{String.raw`
// WRONG: data race. "total += x[i]" is load, add, store; two threads interleave and lose updates.
double total = 0.0;
// in each thread:  for (...) total += x[i];

// CORRECT BUT SLOW: every add is an atomic read-modify-write on ONE cache line that
// all cores fight over. Often slower than the single-threaded version.
std::atomic<double> total_a{0.0};                    // fetch_add on double needs C++20
// in each thread:  for (...) total_a.fetch_add(x[i], std::memory_order_relaxed);

// CORRECT, NO RACE, STILL SLOW: false sharing (see figure below)
// in each thread:  for (...) partial[t] += x[i];   // partial[0..7] share one 64-byte line
`}</Code>

      <GoesWrong
        title="A race on the reduction"
        symptom={<>The parallel sum of 50 million ones should give 50000000. It gives a different, smaller number on every run, and the error grows with the thread count. With one thread it is exact.</>}
        cause={<><code>total += x[i]</code> is three steps: load, add, store. Two threads load the same old value, both add, and one store overwrites the other. The loop is also undefined behaviour in C++, so the compiler may keep <code>total</code> in a register and make things worse.</>}
        fix={<>Give each thread a local accumulator and combine at the end (as in the code above), or use <code>reduction(+:total)</code> in OpenMP. ThreadSanitizer (<code>-fsanitize=thread</code>) reports this race directly.</>}
      />

      <FalseSharingFigure />

      <GoesWrong
        title="Per-thread slots that still fight"
        symptom={<>8 threads each update their own slot of <code>partial[]</code>. The answer is correct, yet 8 threads run slower than 1. <code>perf c2c</code> reports cache lines contended by several cores.</>}
        cause={<>Eight 8-byte doubles fill one 64-byte line, so each write invalidates the other seven cores' copies. This is <Term id="false-sharing">false sharing</Term>, not a race, so no race detector flags it.</>}
        fix={<>Accumulate in a local variable and write the slot once, or pad each slot to its own line with <code>alignas(64)</code>. Padding only helps if the slots really sit 64 bytes apart.</>}
      />

      <H3>The same thing, with less code</H3>
      <p><Term id="openmp">OpenMP</Term> and the standard parallel algorithms hide the thread bookkeeping. Both express the sum as a <Term id="reduction">reduction</Term>.</p>
      <Code lang="cpp" file="openmp_and_std.cpp">{String.raw`
#include <execution>
#include <numeric>

// OpenMP: one pragma. reduction(+:s) gives each thread a private s and combines them at the end.
double sum_omp(const double* x, long n) {
    double s = 0.0;
    #pragma omp parallel for reduction(+:s) schedule(static)
    for (long i = 0; i < n; ++i) s += x[i];
    return s;
}

// Standard C++17 parallel algorithms (GCC needs -ltbb; Apple libc++ support is partial)
double sum_std(const std::vector<double>& x) {
    return std::reduce(std::execution::par_unseq, x.begin(), x.end(), 0.0);
}
// par_unseq = threads AND SIMD. Lambdas you pass must not lock or allocate.
// build: g++ -O2 -fopenmp openmp_and_std.cpp -ltbb
`}</Code>

      <InTheWild title="PyTorch's CPU thread pool">
        <p>PyTorch runs many CPU ops in parallel inside one op. <code>torch.set_num_threads(n)</code> sets how many threads that intra-op parallelism uses, and the docs say to call it before running eager, JIT or autograd code. If you also run several worker processes or a nested parallel library, the thread counts multiply, which is the oversubscription pitfall listed below.</p>
      </InTheWild>

      <H3>The memory model, in one example</H3>
      <p>Compilers and CPUs reorder memory operations. The rules for what other threads may see are the <Term id="memory-model">memory model</Term>. <Term id="atomic-operation">Atomics</Term> with <strong>release/acquire</strong> ordering are how one thread safely publishes data to another:</p>
      <Code lang="cpp" file="publish.cpp">{String.raw`
#include <atomic>
#include <cassert>
#include <thread>

int payload = 0;                         // plain data
std::atomic<bool> ready{false};          // the flag

void producer() {
    payload = 42;                                    // (1) write data
    ready.store(true, std::memory_order_release);    // (2) everything before this is visible...
}
void consumer() {
    while (!ready.load(std::memory_order_acquire))   // (3) ...to whoever sees true here
        ;                                            // spin (use a condition variable in real code)
    assert(payload == 42);                           // guaranteed
}
int main() { std::thread a(producer), b(consumer); a.join(); b.join(); }
`}</Code>
      <p>Without the release/acquire pair, the compiler or the CPU (especially ARM, including Apple Silicon) may make the flag visible before the payload. Locks (<code>std::mutex</code>) give you these guarantees automatically. Reach for raw atomics only when profiling shows the lock is the problem.</p>

      <GoesWrong
        title="Relaxed atomics used as a publish flag"
        symptom={<>The producer and consumer above pass every test on your x86 laptop. On an ARM server or an M-series Mac the consumer occasionally sees <code>ready == true</code> but <code>payload == 0</code>, and the assert fires once in millions of runs.</>}
        cause={<><code>memory_order_relaxed</code> makes the flag itself atomic but orders nothing around it. x86 keeps stores in order, which hides the bug. ARM may make the flag visible before the payload, and the compiler may reorder too.</>}
        fix={<>Store the flag with <code>memory_order_release</code> and load it with <code>memory_order_acquire</code>, or use a mutex or condition variable. Test on ARM as well as x86 if you ship on both.</>}
      />

      <H3>How much faster can it get? Amdahl versus Gustafson</H3>
      <p><strong><Term id="amdahls-law">Amdahl's law</Term> (1967):</strong> if a fraction <em>p</em> of the runtime can be parallelized, speedup on <em>N</em> cores is <code>1 / ((1 − p) + p / N)</code>, which can never exceed <code>1 / (1 − p)</code>. With 5% serial work, you will never go past 20×, even on a million cores. <strong><Term id="gustafsons-law">Gustafson's law</Term> (1988)</strong> is the optimistic counterpart: people use more cores to solve <em>bigger</em> problems, and the serial part usually doesn't grow with the problem. Scaled speedup is <code>(1 − p) + p · N</code>. Training larger models on larger clusters is Gustafson's regime. Timing a fixed problem on more cores is <Term id="strong-scaling">strong scaling</Term>. Growing the problem with the cores, so each core keeps the same work, is <Term id="weak-scaling">weak scaling</Term>.</p>

      <AmdahlWidget />

      <ReadingPaper
        paper="Gustafson, Reevaluating Amdahl's Law (Communications of the ACM, 1988)"
        href="https://doi.org/10.1145/42411.42415"
        read={[
          <>The whole paper. It is two pages (CACM vol. 31, no. 5, pp. 532 to 533). Start with the opening paragraph, which states the claim and the 1024-processor results.</>,
          <>The second page: why <em>p</em> depends on <em>N</em>, then the scaled-speedup formula and the two-panel Figure 2.</>,
        ]}
        skip={[
          <>The reference list, unless you want the Sandia technical report that holds the full measurements.</>,
          <>Amdahl's own 1967 paper (AFIPS Conference Proceedings vol. 30, pp. 483 to 485, doi 10.1145/1465482.1465560). Read it later as history. Gustafson restates the argument, so you do not need it first.</>,
        ]}
        notation={[
          [<code key="k1">s</code>, <code key="k2">1 − p</code>, 'Serial fraction of run time'],
          [<code key="k3">p</code>, <code key="k4">p</code>, 'Parallelizable fraction of run time'],
          [<code key="k5">N</code>, <code key="k6">N</code>, 'Number of processors (cores here)'],
          [<><code key="k7">s′</code>, <code key="k8">p′</code></>, <>the serial and parallel shares of the scaled run</>, 'Times measured on the parallel machine, with the total normalised to 1'],
          [<code key="k9">N + (1 − N) · s′</code>, <code key="k10">(1 − p) + p · N</code>, 'Scaled speedup, a straight line in N'],
        ]}
        keyFigure={<>Figure 1 plots Amdahl speedup for N = 1024 against serial fraction. It is steep near zero. Then look at Figures 2a and 2b side by side: in the fixed-size model the time on the parallel machine is s + p/N, in the scaled-size model it is 1 and the hypothetical serial time is s′ + N·p′. The question changes from "how fast is this job" to "how big a job fits in the same time".</>}
        claims={[
          [<>Amdahl's assumption that <em>p</em> is independent of <em>N</em> is "virtually never" true in practice, because users grow the problem to fit the machine.</>, 'Argument only. It rests on the observation that grid size, timesteps and similar settings are tuned to a target run time.'],
          [<>On a 1024-processor hypercube, three applications with serial fractions of 0.4 to 0.8 percent reached speedups of 1021, 1020 and 1016.</>, <>Measured at Sandia (beam stress, wave simulation, fluid flow). By my arithmetic Amdahl's formula would predict roughly 110x to 200x for those fractions, so the fixed-size reading is far too pessimistic for this regime.</>],
          [<>Scaled speedup is a line with a gentle slope, so high efficiency on thousands of processors is not ruled out.</>, <>Derived from the formula (credited to E. Barsis). Caveat: it assumes the serial part does not grow with the problem, which fails when communication grows with N.</>],
        ]}
      />

      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><strong><Term id="load-imbalance">Load imbalance</Term></strong>: if some iterations are expensive, static chunks leave threads idle. Use <code>schedule(dynamic, 64)</code> in OpenMP, or work stealing (oneTBB).</li>
          <li><strong>Oversubscription</strong>: 64 threads on 8 cores just adds context switches. Nested parallel libraries (BLAS inside your OpenMP loop) are a common cause. In PyTorch, see <code>OMP_NUM_THREADS</code>.</li>
          <li><strong>NUMA</strong>: on multi-socket servers, memory belongs to the socket that first <em>touched</em> it. Initialize data in parallel with the same thread layout you compute with ("first touch").</li>
          <li><strong>Memory bandwidth is shared.</strong> A memory-bound loop may stop scaling at 4–6 threads because DRAM is saturated, not the cores.</li>
        </ul>
      </Note>

      <InPractice>
        <ul>
          <li>Start every parallel loop with thread-local accumulators or an OpenMP reduction. Never share a hot counter.</li>
          <li>Before adding cores, estimate the serial fraction and check memory bandwidth. A bandwidth-bound loop stops scaling early, and no thread count fixes that.</li>
          <li>Decide which regime you are in. Making one fixed job faster is Amdahl territory. Training a bigger model on a bigger cluster is Gustafson territory.</li>
        </ul>
      </InPractice>

      <Checks>
        <Check q="Your parallel sum scales to 6× on 8 cores, then stays flat at 16 cores. Most likely cause?">
          <p>Memory bandwidth. Summing is about 0.125 FLOP/byte, so a few cores saturate DRAM. Check by running the same code on data that fits in L2 per thread. If that scales, bandwidth is the limit.</p>
        </Check>
        <Check q={<>Is <code>partial[t] += x[i]</code> a data race?</>}>
          <p>No. Each thread writes a different element, so it is correct. It is still slow because of false sharing. Correctness and performance are different questions in shared-memory code.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>Implement all four sums (racy, atomic, false-sharing, local accumulator) and time them with 1–16 threads. Check that the racy one also returns wrong answers.</li>
        <li>Parallelize the tiled matmul from <Link to="/course/02-memory-roofline">module 2</Link> with <code>#pragma omp parallel for</code> on the <code>ii</code> loop. Compare its scaling against the parallel sum. Matmul should scale far better. Why?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: "Gustafson, Reevaluating Amdahl's Law (CACM, 1988)", href: 'https://doi.org/10.1145/42411.42415', why: 'Two pages on why large machines are judged with scaled problems.' },
          { title: 'Amdahl, Validity of the single processor approach (AFIPS, 1967)', href: 'https://doi.org/10.1145/1465482.1465560', why: 'The original argument that Gustafson answers.' },
        ]}
      />
    </div>
  )
}
