import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, Note, RawSvg, Readout, Refresher, Term, TryIt, Walk, svg, useAnimation } from '../../../components'
import '../course-b.css'

/* ---------------- static figures ---------------- */

const SM_GRID = Array.from({ length: 40 }, (_, i) => {
  const r = Math.floor(i / 8)
  const c = i % 8
  return `<rect class="${i === 0 ? 's-acc' : 's-box'}" x="${354 + c * 32}" y="${44 + r * 28}" width="28" height="24" rx="3"/>`
}).join('')

const WARP_CELLS = Array.from({ length: 32 }, (_, i) => {
  const w = Math.floor(i / 8)
  const k = i % 8
  return `<rect class="s-heat" x="${312 + k * 16}" y="${50 + w * 32}" width="13" height="18" rx="2"/>`
}).join('')

const DIE_SVG = String.raw`
<svg viewBox="0 0 640 250" role="img" aria-label="CPU die with four large cores and a big L3 cache, next to a GPU die covered in a grid of forty small streaming multiprocessors and a thin L2 strip.">
  <text class="t t-h" x="20" y="22">CPU</text><text class="t t-s" x="64" y="22">optimise latency of a few threads</text>
  <rect class="s-panel" x="20" y="30" width="280" height="190" rx="8"/>
  <rect class="s-box" x="34" y="44" width="80" height="60" rx="4"/><text class="t mid" x="74" y="70">core</text><text class="t t-s mid" x="74" y="88">OoO · BP</text>
  <rect class="s-box" x="124" y="44" width="80" height="60" rx="4"/><text class="t mid" x="164" y="70">core</text><text class="t t-s mid" x="164" y="88">OoO · BP</text>
  <rect class="s-box" x="34" y="114" width="80" height="60" rx="4"/><text class="t mid" x="74" y="140">core</text><text class="t t-s mid" x="74" y="158">OoO · BP</text>
  <rect class="s-box" x="124" y="114" width="80" height="60" rx="4"/><text class="t mid" x="164" y="140">core</text><text class="t t-s mid" x="164" y="158">OoO · BP</text>
  <rect class="s-heat" x="214" y="44" width="72" height="130" rx="4"/><text class="t mid" x="250" y="106">L3</text><text class="t t-s mid" x="250" y="122">cache</text>
  <rect class="s-box" x="34" y="186" width="252" height="24" rx="4"/><text class="t t-s mid" x="160" y="202">memory controller · DDR5</text>

  <text class="t t-h" x="340" y="22">GPU</text><text class="t t-s" x="384" y="22">optimise throughput of many</text>
  <rect class="s-panel" x="340" y="30" width="280" height="190" rx="8"/>
  <g>${SM_GRID}</g>
  <rect class="s-heat" x="354" y="186" width="252" height="24" rx="4"/><text class="t t-s mid" x="480" y="202">L2 + HBM controllers</text>
</svg>`

const HIER_SVG = String.raw`
<svg viewBox="0 0 680 250" role="img" aria-label="CUDA hierarchy: a grid of six blocks; one block expanded into four warps of threads; blocks assigned by the hardware scheduler to three SMs.">
  <defs><marker id="m6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs>
  <text class="t t-b" x="10" y="22">grid = one kernel launch</text>
  <rect class="s-panel" x="10" y="30" width="200" height="150" rx="6"/>
  <rect class="s-box" x="24" y="46" width="56" height="56" rx="4"/><text class="t t-s mid" x="52" y="78">b0</text>
  <rect class="s-acc" x="86" y="46" width="56" height="56" rx="4"/><text class="t t-s mid" x="114" y="78">b1</text>
  <rect class="s-box" x="148" y="46" width="56" height="56" rx="4"/><text class="t t-s mid" x="176" y="78">b2</text>
  <rect class="s-box" x="24" y="110" width="56" height="56" rx="4"/><text class="t t-s mid" x="52" y="142">b3</text>
  <rect class="s-box" x="86" y="110" width="56" height="56" rx="4"/><text class="t t-s mid" x="114" y="142">b4</text>
  <rect class="s-box" x="148" y="110" width="56" height="56" rx="4"/><text class="t t-s mid" x="176" y="142">b5</text>
  <line class="s-lineacc s-dash" x1="142" y1="60" x2="248" y2="40"/>
  <line class="s-lineacc s-dash" x1="142" y1="100" x2="248" y2="178"/>

  <text class="t t-b" x="250" y="22">block b1 = 128 threads</text>
  <rect class="s-acc" x="250" y="30" width="196" height="150" rx="6"/>
  <text class="t t-s" x="260" y="64">warp 0</text><text class="t t-s" x="260" y="96">warp 1</text><text class="t t-s" x="260" y="128">warp 2</text><text class="t t-s" x="260" y="160">warp 3</text>
  <g>${WARP_CELLS}</g>

  <text class="t t-b" x="480" y="22">GPU</text>
  <rect class="s-panel" x="480" y="30" width="190" height="150" rx="6"/>
  <rect class="s-box" x="494" y="42" width="162" height="38" rx="4"/><text class="t t-s" x="504" y="66">SM 0 · runs b0, b3</text>
  <rect class="s-box" x="494" y="88" width="162" height="38" rx="4"/><text class="t t-s" x="504" y="112">SM 1 · runs b1, b4</text>
  <rect class="s-box" x="494" y="134" width="162" height="38" rx="4"/><text class="t t-s" x="504" y="158">SM 2 · runs b2, b5</text>

  <line class="s-line" x1="110" y1="214" x2="572" y2="214" marker-end="url(#m6a)"/>
  <line class="s-line" x1="110" y1="182" x2="110" y2="214"/>
  <line class="s-line" x1="575" y1="214" x2="575" y2="184" marker-end="url(#m6a)"/>
  <text class="t t-s mid" x="340" y="236">hardware scheduler places blocks on SMs as room frees up</text>
</svg>`

const TILE_SVG = String.raw`
<svg viewBox="0 0 420 275" role="img" aria-label="Tiled matmul: to compute one tile of C, the block walks a strip of A tiles and a strip of B tiles. Each step loads one A tile and one B tile into shared memory, where all threads reuse them.">
  <defs><marker id="m6b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah-acc" d="M0,0 L10,5 L0,10 z"/></marker></defs>
  <rect class="s-acc" x="10" y="20" width="120" height="90" rx="6"/>
  <text class="t t-b mid" x="70" y="40">shared mem</text>
  <text class="t t-s mid" x="70" y="64">As[32][32]</text>
  <text class="t t-s mid" x="70" y="84">Bs[32][32]</text>
  <rect class="s-box" x="150" y="140" width="110" height="110"/>
  <rect class="s-box" x="280" y="10" width="110" height="110"/>
  <rect class="s-box" x="280" y="140" width="110" height="110"/>
  <rect class="s-heat" x="150" y="184" width="110" height="22"/>
  <rect class="s-heat" x="346" y="10" width="22" height="110"/>
  <rect class="s-accf" x="172" y="184" width="22" height="22"/>
  <rect class="s-accf" x="346" y="32" width="22" height="22"/>
  <rect class="s-accf" x="346" y="184" width="22" height="22"/>
  <text class="t t-b mid" x="205" y="268">A</text>
  <text class="t t-b" x="398" y="70">B</text>
  <text class="t t-b" x="398" y="200">C</text>
  <polyline class="s-lineacc" points="344,43 134,43" marker-end="url(#m6b)"/>
  <text class="t t-s mid" x="240" y="36">load B tile t</text>
  <polyline class="s-lineacc" points="170,195 70,195 70,114" marker-end="url(#m6b)"/>
  <text class="t t-s" x="78" y="166">load A tile t</text>
</svg>`

/* ---------------- latency hiding ---------------- */

const LH_C = 60
const LH_K = 3
const LH_X0 = 100
const LH_CW = 10

type LhSim = { issue: number[]; state: number[][]; nw: number }

function lhSim(nw: number, N: number): LhSim {
  const W: { burst: number; ready: number }[] = []
  const issue: number[] = []
  const state: number[][] = []
  for (let w = 0; w < nw; w++) {
    W.push({ burst: LH_K, ready: 0 })
    state.push([])
  }
  let cur = 0
  for (let c = 0; c < LH_C; c++) {
    let pick = -1
    if (W[cur].ready <= c) pick = cur
    else for (let w = 0; w < nw; w++) if (W[w].ready <= c) { pick = w; break }
    for (let w = 0; w < nw; w++) state[w][c] = w === pick ? 1 : W[w].ready > c ? 2 : 0
    if (pick >= 0) {
      cur = pick
      W[pick].burst--
      if (W[pick].burst === 0) { W[pick].ready = c + 1 + N; W[pick].burst = LH_K } else W[pick].ready = c + 1
    }
    issue[c] = pick
  }
  return { issue, state, nw }
}

function lhBusy(s: LhSim, t: number): number {
  let n = 0
  for (let c = 0; c < t; c++) if (s.issue[c] >= 0) n++
  return n
}

function lhBlock(sv: SVGSVGElement, ytitle: number, rows0: number, s: LhSim, title: string, t: number): number {
  const { R, T, L } = svg
  const u = t ? Math.round((100 * lhBusy(s, t)) / t) : 0
  T(sv, 't-b', 20, ytitle, title)
  T(sv, 't-s end', 700, ytitle, 'SM issue slot busy: ' + u + '%')
  for (let w = 0; w < s.nw; w++) {
    const y = rows0 + w * 22
    T(sv, 't-s', 20, y + 13, 'warp ' + w)
    R(sv, 's-panel', LH_X0, y, LH_C * LH_CW, 18, 2)
    for (let c = 0; c < t; c++) {
      const v = s.state[w][c]
      if (v) R(sv, v === 1 ? 's-accf' : 's-mute', LH_X0 + c * LH_CW, y, LH_CW - 1, 18, 1)
    }
  }
  const y = rows0 + s.nw * 22 + 4
  T(sv, 't-s', 20, y + 13, 'SM issues')
  for (let c = 0; c < t; c++) R(sv, s.issue[c] >= 0 ? 's-okf' : 's-heat', LH_X0 + c * LH_CW, y, LH_CW - 1, 18, 1)
  L(sv, 's-line s-dash', LH_X0 + t * LH_CW, ytitle + 6, LH_X0 + t * LH_CW, y + 20)
  return u
}

function LatencyFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [N, setN] = useState(12)

  const anim = useAnimation({
    steps: LH_C,
    intervalMs: 120,
    hold: 10,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      const { R, T, L, wipe } = svg
      const a = lhSim(1, N)
      const b = lhSim(4, N)
      wipe(sv)
      const u1 = lhBlock(sv, 22, 30, a, '1 warp', t)
      const u4 = lhBlock(sv, 108, 116, b, '4 warps', t)
      for (let c = 0; c <= LH_C; c += 10) {
        T(sv, 't-s mid', LH_X0 + c * LH_CW, 246, String(c))
        L(sv, 's-grid', LH_X0 + c * LH_CW, 232, LH_X0 + c * LH_CW, 236)
      }
      T(sv, 't-s', 20, 246, 'cycle →')
      R(sv, 's-accf', 100, 256, 11, 11, 1); T(sv, 't-s', 116, 266, 'warp issues')
      R(sv, 's-mute', 212, 256, 11, 11, 1); T(sv, 't-s', 228, 266, 'waiting on memory')
      R(sv, 's-okf', 370, 256, 11, 11, 1); T(sv, 't-s', 386, 266, 'SM issues an instruction')
      R(sv, 's-heat', 570, 256, 11, 11, 1); T(sv, 't-s', 586, 266, 'SM idle')
      const need = (LH_K + N) / LH_K
      const ideal = Math.min(100, Math.round((100 * 4 * LH_K) / (LH_K + N)))
      const who = t > 0 ? b.issue[t - 1] : -2
      let h: string
      if (t === 0) h = `Press Step or Play. Each warp issues ${LH_K} instructions, the last one a memory load, then waits ${N} cycles for the data.`
      else h = `<b>Cycle ${t}</b> · 4-warp SM: ` + (who >= 0 ? `the scheduler issues from warp ${who}` : '<span class="hot">no warp is ready, the issue slot idles</span>') + '.'
      h += `<br>Utilization so far: <b>1 warp ${u1}%</b> · <b>4 warps ${u4}%</b>`
      if (t === tot) h += `<br>Covering a ${N}-cycle wait with ${LH_K} instructions per burst takes about (${LH_K} + ${N}) / ${LH_K} = <span class="hot">${need.toFixed(1)} warps</span>. Four warps cap near ${ideal}%.`
      return h
    },
  })

  const { refresh } = anim
  useEffect(() => refresh(), [N, refresh])

  return (
    <Fig
      ref={anim.ref}
      wide
      controls={
        <Controls anim={anim} label="Latency hiding animation controls">
          <label>
            Memory latency{' '}
            <input type="range" min={4} max={30} value={N} onChange={(e) => setN(Number(e.target.value))} />{' '}
            <span className="val" style={{ minWidth: 96 }}>N = {N} cycles</span>
          </label>
        </Controls>
      }
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>Same SM, same latency, different warp counts.</strong> Cyan is a warp issuing, grey is a warp waiting for its load, green is the SM's issue slot doing work and magenta is the slot sitting idle. Drag the slider to make memory slower and see how many warps it takes to cover it.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 720 274"
        role="img"
        aria-label="Timeline of an SM issuing instructions. Top: one warp, which issues three instructions and then waits on memory, leaving the issue slot mostly idle. Bottom: four warps whose waits overlap, keeping the issue slot busy most of the time."
      />
    </Fig>
  )
}

/* ---------------- coalescing ---------------- */

const CO_ROWS = [
  { b: 0, stride: 1, title: 'coalesced: thread i reads a[i]' },
  { b: 132, stride: 4, title: 'strided: thread i reads a[4·i]' },
]
const coX = (j: number) => 42 + 6.5 + Math.floor(j / 8) * 144 + (j % 8) * 17

function CoalesceFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: 5,
    intervalMs: 900,
    hold: 3,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      const { R, T, L, wipe, pct } = svg
      wipe(sv)
      const res: { tx: number; f: number; u: number; total: number }[] = []
      CO_ROWS.forEach((row) => {
        const b = row.b
        const used: Record<number, boolean> = {}
        const segs: number[] = []
        for (let th = 0; th < 8; th++) used[th * row.stride] = true
        for (let sg = 0; sg < 4; sg++) {
          let touched = false
          for (let j = sg * 8; j < sg * 8 + 8; j++) if (used[j]) touched = true
          if (touched) segs.push(sg)
        }
        const idx = (sg: number) => segs.indexOf(sg)
        const lit = (sg: number) => {
          const k = idx(sg)
          return k >= 0 && k + 1 <= t - 1
        }
        T(sv, 't-b', 40, 20 + b, row.title)
        for (let sg = 0; sg < 4; sg++) {
          const k = idx(sg)
          if (k < 0) {
            const e = R(sv, 's-box', 38 + sg * 144, 82 + b, 140, 30, 3)
            e.style.fill = 'none'
          } else if (lit(sg)) R(sv, 's-heat' + (k + 1 === t - 1 ? ' flash' : ''), 38 + sg * 144, 82 + b, 140, 30, 3)
          else {
            const e = R(sv, 's-heat s-dash', 38 + sg * 144, 82 + b, 140, 30, 3)
            e.style.fill = 'none'
          }
        }
        let usedB = 0
        for (let j = 0; j < 32; j++) {
          const isU = !!used[j]
          const sgl = lit(Math.floor(j / 8))
          if (sgl && isU) usedB += 4
          R(sv, sgl ? (isU ? 's-accf' : 's-waste') : isU && t >= 1 ? 's-acc' : 's-box', coX(j) - 6.5, 86 + b, 13, 22, 2)
        }
        for (let th = 0; th < 8; th++) {
          R(sv, t >= 1 ? 's-acc' : 's-box', 40 + th * 36, 30 + b, 30, 22, 3)
          T(sv, 't-s mid', 55 + th * 36, 45 + b, 't' + th)
          if (t >= 1) L(sv, 's-lineacc', 55 + th * 36, 52 + b, coX(th * row.stride), 86 + b)
        }
        const tx = segs.filter(lit).length
        const fetched = tx * 32
        T(sv, 't-s' + (row.stride > 1 ? ' t-heat' : ''), 40, 132 + b, `transactions: ${tx} · bytes fetched: ${fetched} · bytes used: ${usedB}` + (fetched ? ` (${pct(usedB, fetched)}%)` : ''))
        res.push({ tx, f: fetched, u: usedB, total: segs.length })
      })
      let h: string
      if (t === 0) h = 'Press Step or Play. A warp issues one load. Eight of its 32 threads are drawn; each box on the memory line is a 32-byte segment (8 floats).'
      else if (t === 1) h = '<b>Step 1</b> · every thread computes its address. The load unit groups the 8 requests by segment.'
      else
        h = `<b>Step ${t}</b> · coalesced: ${res[0].tx} of ${res[0].total} transaction, ${pct(res[0].u, res[0].f)}% of fetched bytes used · strided: ${res[1].tx} of ${res[1].total} transactions, ${pct(res[1].u, res[1].f)}% used. Grey cells were fetched and thrown away.`
      if (t === tot) h += '<br>Same 32 useful bytes, but the strided load needs <span class="hot">4× the transactions</span> and 4× the memory traffic.'
      return h
    },
  })
  return (
    <Fig
      ref={anim.ref}
      controls={<Controls anim={anim} label="Coalescing animation controls" />}
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>Neighbouring threads should touch neighbouring addresses.</strong> This is the GPU version of the cache-line lesson from <Link to="/course/02-memory-roofline">module 2</Link>. It is why the standard mapping makes <code>threadIdx.x</code> the fastest-varying index, along the contiguous dimension of the array. Each box on the memory line is a 32-byte segment; grey cells are bytes fetched and discarded.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 640 270"
        role="img"
        aria-label="Top: eight threads read eight consecutive floats, all inside one memory segment. Bottom: eight threads read every fourth float, touching four segments and using a quarter of the bytes fetched."
      />
    </Fig>
  )
}

/* ---------------- page ---------------- */

export default function Module06() {
  return (
    <div className="m06">
      <Refresher>
        <p>
          <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">Arithmetic intensity and the roofline</Link> tell you whether a kernel waits on memory or on arithmetic, and <Link to="/course/02-memory-roofline#the-memory-wall">the memory wall</Link> explains why neighbouring addresses are cheap. <Link to="/course/01-single-core#the-idea">Latency hiding</Link> by running independent work is the same idea this page applies with thousands of threads. Module 4 introduced the threads-share-memory model, with its <Link to="/course/04-threads#code-a-parallel-sum-done-right">races and reductions</Link>.
        </p>
      </Refresher>
      <H3>The idea: spend transistors on throughput</H3>
      <p>A CPU core spends most of its area on making <em>one</em> thread fast: big caches, branch predictors, out-of-order logic. A GPU drops most of that and spends the area on many simple arithmetic units. It <Term id="latency-hiding">hides memory latency</Term> not with caches but by keeping <strong>thousands of threads</strong> resident and switching to another group whenever one stalls.</p>

      <Fig
        caption={
          <>
            <strong>Where the silicon goes.</strong> Each small square on the right is a <Term id="streaming-multiprocessor">streaming multiprocessor</Term> (SM): its own scheduler, register file, shared memory and many arithmetic lanes. An H100 has 132 SMs and can hold over 250,000 threads in flight at once.
          </>
        }
      >
        <RawSvg markup={DIE_SVG} />
      </Fig>

      <H3>The execution model</H3>
      <ul>
        <li>You write a <Term id="cuda-kernel"><strong>kernel</strong></Term>: a function that one thread runs.</li>
        <li>You launch it on a <Term id="cuda-grid"><strong>grid</strong></Term> of <Term id="thread-block"><strong>blocks</strong></Term>, each block holding up to 1024 <strong>threads</strong>. Each thread finds its data from <code>blockIdx</code>, <code>blockDim</code> and <code>threadIdx</code>. SPMD again.</li>
        <li>The hardware assigns each block to one SM. A block's threads can share fast on-chip <Term id="shared-memory"><strong>shared memory</strong></Term> and synchronize with <Term id="syncthreads"><code>__syncthreads()</code></Term>. Different blocks cannot synchronize with each other inside a kernel.</li>
        <li>Inside an SM, threads run in <Term id="warp"><strong>warps of 32</strong></Term> that execute the same instruction together. That is the SIMD underneath <Term id="simt">SIMT</Term>.</li>
      </ul>

      <Fig
        wide
        caption={
          <>
            <strong>Software hierarchy, hardware mapping.</strong> You pick the grid and block sizes. The GPU decides which SM runs which block, in any order. That is why blocks must be independent, and why the same binary scales from a 20-SM laptop GPU to a 132-SM H100.
          </>
        }
      >
        <RawSvg markup={HIER_SVG} />
      </Fig>

      <h4>Latency hiding in action</h4>
      <p>An SM keeps several warps resident and, every cycle, issues one instruction from a warp that is ready. A warp waiting on memory is skipped. The toy SM below runs warps that each issue 3 instructions, the last a load, then wait <em>N</em> cycles for the data. <strong>Utilization</strong> is the share of cycles in which the SM issues something. One warp leaves the SM idle during every wait. Several warps fill each other's gaps, and Little's law gives the count needed: (3 + N) / 3 warps.</p>
      <LatencyFigure />

      <H3>Code: the complete first program</H3>
      <Code lang="cpp" file="vec_add.cu">{String.raw`
#include <cstdio>
#include <vector>
#include <cuda_runtime.h>

// __global__ = runs on the GPU, launched from the CPU. One thread handles one element.
__global__ void vec_add(const float* a, const float* b, float* c, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;   // my global index
    if (i < n) c[i] = a[i] + b[i];                   // guard: the last block may overhang
}

int main() {
    const int n = 1 << 24;                           // 16M elements
    const size_t bytes = n * sizeof(float);
    std::vector<float> h_a(n, 1.0f), h_b(n, 2.0f), h_c(n);

    float *d_a, *d_b, *d_c;                          // device (GPU) pointers
    cudaMalloc(&d_a, bytes); cudaMalloc(&d_b, bytes); cudaMalloc(&d_c, bytes);
    cudaMemcpy(d_a, h_a.data(), bytes, cudaMemcpyHostToDevice);
    cudaMemcpy(d_b, h_b.data(), bytes, cudaMemcpyHostToDevice);

    const int threads = 256;                         // per block: a multiple of 32
    const int blocks  = (n + threads - 1) / threads; // enough blocks to cover n
    vec_add<<<blocks, threads>>>(d_a, d_b, d_c, n);  // asynchronous launch
    cudaError_t err = cudaGetLastError();            // catches bad launch configs
    if (err != cudaSuccess) { std::printf("%s\n", cudaGetErrorString(err)); return 1; }

    cudaMemcpy(h_c.data(), d_c, bytes, cudaMemcpyDeviceToHost);  // waits for the kernel
    std::printf("c[0] = %.1f, c[n-1] = %.1f\n", h_c[0], h_c[n - 1]);

    cudaFree(d_a); cudaFree(d_b); cudaFree(d_c);
}
// build: nvcc -O2 vec_add.cu -o vec_add && ./vec_add
`}</Code>

      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>CPU and GPU have <strong>separate memories</strong> (unless you use unified memory). You allocate on the device, copy across PCIe or NVLink, compute, and copy back. On a real workload those copies often cost more than the kernel. Keep data on the GPU.</Walk.Step>
        <Walk.Step><code>&lt;&lt;&lt;blocks, threads&gt;&gt;&gt;</code> launches 65,536 blocks of 256 threads. The launch returns immediately; the CPU continues while the GPU works.</Walk.Step>
        <Walk.Step>Each thread computes <code>blockIdx.x * blockDim.x + threadIdx.x</code>. This is the CUDA version of "which slice is mine", and the <code>if (i &lt; n)</code> guard is the tail loop again.</Walk.Step>
        <Walk.Step>This kernel is about as memory-bound as SAXPY (AI ≈ 0.08). On an H100 it should reach 80–90% of HBM bandwidth, which is good, but the Tensor Cores sit idle. Next we make the GPU do real arithmetic.</Walk.Step>
      </Walk>

      <GoesWrong
        title="A launch error nobody checks"
        symptom={<>The output buffer is all zeros, or stale values from a previous run, and the program exits cleanly. A kernel that "takes 0.01 ms" for 16M elements never ran.</>}
        cause={<>The <code>{'<<<>>>'}</code> launch returns nothing and the kernel runs asynchronously, so a bad configuration, such as 2048 threads per block when the limit is 1024, is recorded as an error code and then ignored. A fault inside the kernel, such as an out-of-bounds write, only surfaces at a later call.</>}
        fix={<>Call <code>cudaGetLastError()</code> right after every launch, which catches bad configurations. In debug builds, follow it with <code>cudaDeviceSynchronize()</code> and check that result as well, which catches faults during execution. Wrap both in a macro, and run suspicious kernels under <code>compute-sanitizer</code>.</>}
      />

      <H3>The memory rules that matter</H3>
      <h4>Coalescing</h4>
      <p>When a warp loads memory, the hardware merges the 32 addresses into as few 32-byte sectors (grouped in 128-byte lines) as possible. If consecutive threads read consecutive addresses, the load is <Term id="memory-coalescing"><strong>coalesced</strong></Term> and costs one wide transaction. Strided access wastes most of every transaction.</p>
      <CoalesceFigure />

      <h4>Divergence</h4>
      <Code lang="cpp" file="divergence.cu">{String.raw`
// Lanes of one warp disagree: the warp runs path A with odd lanes masked off,
// then path B with even lanes masked off. Up to 2x slower.
if (threadIdx.x % 2 == 0) pathA(); else pathB();

// Whole warps agree (32 consecutive threads take the same branch): no divergence.
if ((threadIdx.x / 32) % 2 == 0) pathA(); else pathB();
`}</Code>
      <p>Divergence costs time only when lanes of the same warp disagree, so a data-dependent branch (for example, skipping low-confidence detections in a box-filtering kernel) can silently halve throughput.</p>

      <GoesWrong
        title="Array of structs: uncoalesced loads"
        symptom={<>A kernel over detection boxes reaches about a quarter of HBM bandwidth. Nsight Compute flags uncoalesced global accesses, with about 16 sectors per load request where 4 would do.</>}
        cause={<>With <code>struct Box {'{'} float x, y, w, h; {'}'}</code>, thread <em>i</em> reading <code>boxes[i].x</code> touches addresses 16 bytes apart. A warp's 32 loads span 512 bytes, 16 sectors, and use 4 bytes out of every 16.</>}
        fix={<>Store each field in its own array (structure of arrays, as in <Link to="/course/03-simd#branches-become-masks-layouts-matter">module 3</Link>), so consecutive threads read consecutive floats. If you need the whole struct, load it as one <code>float4</code>.</>}
      />

      <H3>Matmul on the GPU: naive, then tiled</H3>
      <p>One thread per output element. The naive kernel reads a row of A and a column of B straight from HBM for every output, so every value is fetched N times.</p>
      <Code lang="cpp" file="matmul_naive.cu">{String.raw`
__global__ void matmul_naive(const float* A, const float* B, float* C, int N) {
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    int col = blockIdx.x * blockDim.x + threadIdx.x;     // x = fastest -> coalesced on B and C
    if (row < N && col < N) {
        float acc = 0.0f;
        for (int k = 0; k < N; ++k)
            acc += A[row * N + k] * B[k * N + col];
        C[row * N + col] = acc;
    }
}
`}</Code>
      <p>The fix is <Link to="/course/02-memory-roofline">module 2</Link>'s <Term id="tiling">tiling</Term>, using shared memory as a cache you manage yourself. A block of 32×32 threads loads one 32×32 tile of A and one of B into shared memory. Every thread then reuses those values 32 times before the next tile loads.</p>

      <div style={{ maxWidth: 560 }}>
        <Fig
          caption={
            <>
              <strong>One block computes one C tile</strong> (bottom right, filled). It steps <code>t</code> along the magenta strips. Each step loads one A tile and one B tile into shared memory, so global reads drop by a factor of 32 compared with the naive kernel.
            </>
          }
        >
          <RawSvg markup={TILE_SVG} />
        </Fig>
      </div>

      <Code lang="cpp" file="matmul_tiled.cu">{String.raw`
#define TILE 32

__global__ void matmul_tiled(const float* A, const float* B, float* C, int N) {
    __shared__ float As[TILE][TILE];                 // on-chip, shared by the block
    __shared__ float Bs[TILE][TILE];

    const int tx = threadIdx.x, ty = threadIdx.y;
    const int row = blockIdx.y * TILE + ty;          // the C element this thread owns
    const int col = blockIdx.x * TILE + tx;
    float acc = 0.0f;                                // lives in a register

    for (int t = 0; t < (N + TILE - 1) / TILE; ++t) {
        // 1. cooperative load: each thread fetches ONE element of each tile (coalesced in tx)
        const int a_col = t * TILE + tx;
        const int b_row = t * TILE + ty;
        As[ty][tx] = (row < N && a_col < N) ? A[row * N + a_col] : 0.0f;
        Bs[ty][tx] = (b_row < N && col < N) ? B[b_row * N + col] : 0.0f;
        __syncthreads();                             // 2. wait until the whole tile is loaded

        for (int k = 0; k < TILE; ++k)               // 3. 32 FMAs from shared memory
            acc += As[ty][k] * Bs[k][tx];
        __syncthreads();                             // 4. don't overwrite tiles others still read
    }
    if (row < N && col < N) C[row * N + col] = acc;
}

// launch:
//   dim3 block(TILE, TILE);                                   // 1024 threads
//   dim3 grid((N + TILE - 1) / TILE, (N + TILE - 1) / TILE);
//   matmul_tiled<<<grid, block>>>(dA, dB, dC, N);
`}</Code>

      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>__shared__</code> arrays live in the SM's on-chip SRAM (up to 228 KB per SM on H100), roughly 20–30× faster than HBM. All 1024 threads of the block see the same <code>As</code> and <code>Bs</code>.</Walk.Step>
        <Walk.Step>The load is <strong>cooperative</strong>: 1024 threads each load one element, so a 32×32 tile arrives in one step. Because <code>tx</code> indexes the contiguous dimension, each warp's load is coalesced.</Walk.Step>
        <Walk.Step>The first <code>__syncthreads()</code> makes sure no thread reads the tile before everyone has written their part. The second makes sure nobody overwrites the tile for step <code>t+1</code> while others are still reading step <code>t</code>. Forgetting either one gives wrong answers that come and go.</Walk.Step>
        <Walk.Step>Intensity: each element loaded from HBM is used 32 times, so global traffic falls 32×. In the inner loop, <code>Bs[k][tx]</code> is conflict-free (consecutive threads hit consecutive banks), and <code>As[ty][k]</code> is the same address for the whole warp, which the hardware broadcasts.</Walk.Step>
        <Walk.Step>Expect several times the naive kernel's speed. It is still well short of cuBLAS: this kernel uses plain FP32 cores and only reuses data at one level.</Walk.Step>
      </Walk>

      <H3>The road to cuBLAS speed</H3>
      <p>Each step below is a refinement of "reuse data at every level of the hierarchy". Simon Boehm's article (see <Link to="/course/09-putting-it-together#references">references</Link>) walks the FP32 steps one by one, from about 1% to over 90% of cuBLAS.</p>
      <ol>
        <li><strong>Register tiling.</strong> Each thread computes a 4×4 or 8×8 patch of C instead of one element, so values read from shared memory are reused from registers.</li>
        <li><strong>Vectorized loads</strong> (<code>float4</code>) and padding to avoid shared-memory bank conflicts.</li>
        <li><strong>Double buffering / async copies.</strong> Load tile t+1 while computing tile t (<code>cp.async</code> on Ampere, the TMA engine on Hopper).</li>
        <li><strong><Term id="tensor-core">Tensor Cores</Term>.</strong> Dedicated units doing a small matrix multiply-accumulate (for example 16×16×16) per warp-level instruction, in FP16, BF16, FP8 or FP4. They provide most of a modern GPU's FLOPs, roughly 15× the FP32 cores on an H100.</li>
      </ol>
      <Code lang="cpp" file="wmma_sketch.cu  (sketch)">{String.raw`
#include <mma.h>
using namespace nvcuda;

// One WARP computes one 16x16 tile of C = A (row-major, M x K) * B (col-major, K x N)
__device__ void warp_tile(const half* A, const half* B, float* C,
                          int tileRow, int tileCol, int K, int N) {
    wmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a;
    wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::col_major> b;
    wmma::fragment<wmma::accumulator, 16, 16, 16, float> c;   // FP32 accumulate
    wmma::fill_fragment(c, 0.0f);

    for (int k = 0; k < K; k += 16) {
        wmma::load_matrix_sync(a, A + tileRow * 16 * K + k, K);
        wmma::load_matrix_sync(b, B + tileCol * 16 * K + k, K);
        wmma::mma_sync(c, a, b, c);          // 16x16x16 multiply-add, the whole warp cooperates
    }
    wmma::store_matrix_sync(C + tileRow * 16 * N + tileCol * 16, c, N, wmma::mem_row_major);
}
// Real kernels also stage A and B through shared memory, as in matmul_tiled.
// Hopper adds wgmma (warpgroup MMA) and TMA; that is where CUTLASS and Triton take over.
`}</Code>

      <div className="two">
        <div className="card"><h4>Tools</h4><p><strong>Nsight Systems</strong> shows the timeline: CPU, GPU, copies, gaps. <strong>Nsight Compute</strong> gives per-kernel detail: achieved bandwidth, occupancy, stall reasons, and a roofline view. <code>compute-sanitizer</code> finds out-of-bounds accesses and races.</p></div>
        <div className="card"><h4>Ecosystem</h4><p>Libraries: cuBLAS, cuDNN, NCCL, Thrust, CUB. On AMD, <strong>HIP</strong> is a near-clone of CUDA (ROCm). <strong>SYCL</strong> targets several vendors. On a Mac the GPU API is <strong>Metal</strong>, which uses the same ideas (threadgroups correspond to blocks, SIMD-groups of 32 to warps).</p></div>
      </div>

      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><strong>Launch overhead</strong> is about 2–5 µs per kernel. Thousands of tiny kernels (common in eager-mode PyTorch) are launch-bound. Fixes: fusion (<Link to="/course/07-triton">module 7</Link>) and CUDA Graphs.</li>
          <li><strong>Hidden synchronizations</strong>: <code>cudaMemcpy</code>, <code>.item()</code> and printing a tensor all stall the CPU until the GPU catches up.</li>
          <li><strong><Term id="occupancy">Occupancy</Term></strong>: too many registers or too much shared memory per block means fewer warps resident on each SM, and less latency hiding.</li>
        </ul>
      </Note>

      <InPractice>
        <p>Before writing any kernel, count bytes and use the roofline: most ML ops are memory-bound, and the fix is fewer trips to HBM, not more threads. Check <code>cudaGetLastError()</code>, keep consecutive threads on consecutive addresses, and keep warps branch-uniform. Measure in Nsight Systems first and Nsight Compute second, so you tune the kernel that actually dominates.</p>
      </InPractice>

      <Checks>
        <Check q="Why does a GPU need so many more threads than it has arithmetic lanes?">
          <p>Little's law again. HBM latency is around 500+ cycles. To keep the lanes busy while loads are pending, each SM needs many warps ready to switch to. Threads are the GPU's way of keeping enough memory requests in flight to cover the latency.</p>
        </Check>
        <Check q="A kernel reads a row-major matrix column-wise, with threadIdx.x indexing rows. What happens, and what's the fix?">
          <p>Consecutive threads read addresses N floats apart, so every lane needs its own memory transaction and the load is uncoalesced. Swap the mapping so <code>threadIdx.x</code> walks the contiguous dimension, or load a tile into shared memory coalesced and read it transposed from there.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>On Colab: time <code>matmul_naive</code>, <code>matmul_tiled</code> and <code>cublasSgemm</code> for N = 4096 and report TFLOP/s.</li>
        <li>Change <code>TILE</code> to 16 and compare. Then make each thread compute 2 outputs (register tiling) and measure again.</li>
      </TryIt>

      <Note label="Go deeper">
        <p>The thread, warp and block ideas here get a slower treatment in <Link to="/deep/mindset">Thinking in Threads and Tiles</Link>, which sets CUDA and Triton side by side. To climb from the tiled kernel above to Tensor Core speed one step at a time, read <Link to="/deep/matmul">Matmul, Kernel by Kernel</Link>.</p>
      </Note>

      <FurtherReading
        items={[
          { title: 'CUDA C++ Programming Guide', href: 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html', why: 'The reference for the execution model, memory spaces and launch semantics used on this page.' },
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'Simon Boehm walks the tiled kernel up to over 90% of cuBLAS, with the profiler output at each step.' },
        ]}
      />
    </div>
  )
}
