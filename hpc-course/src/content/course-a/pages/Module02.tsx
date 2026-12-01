import { useEffect, useRef, useState } from 'react'
import { Check, Checks, Code, Controls, Fig, H3, Note, Readout, TryIt, Widget, svg, useAnimation } from '../../../components'
import '../course-a.css'

/* ------------------------------------------------------------------ */
/* Figure: cache lines, row walk versus column walk (8 steps).         */
/* ------------------------------------------------------------------ */

function CacheLineFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: 8,
    intervalMs: 800,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      svg.T(sv, 't-b', 60, 22, 'i-k-j: walk along a row')
      svg.T(sv, 't-b', 390, 22, 'i-j-k: walk down a column')
      const lines = [t >= 1 ? 1 : 0, t]
      // left grid: row 3 is one line; right grid: column 2, each row is a line
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 8; i++) {
          const lx = 60 + i * 20
          const ly = 44 + j * 20
          const rx = 390 + i * 20
          const ry = 44 + j * 20
          const lf = j === 3 && t >= 1
          const rf = j < t
          const lu = j === 3 && i < t
          const ru = i === 2 && j < t
          svg.R(sv, lu ? (i === t - 1 ? 's-accf' : 's-acc') : lf ? 's-panel' : 's-box', lx, ly, 20, 20, 0)
          svg.R(sv, ru ? (j === t - 1 ? 's-heatf' : 's-heat') : rf ? 's-panel' : 's-box', rx, ry, 20, 20, 0)
        }
      if (t >= 1) svg.R(sv, 's-lineacc s-none' + (t === 1 ? ' flash' : ''), 60, 104, 160, 20, 0).setAttribute('style', 'stroke-width:2.2')
      for (let j = 0; j < t; j++) {
        const e = svg.R(sv, 's-lineheat s-none s-dash' + (j === t - 1 ? ' flash' : ''), 390, 44 + j * 20, 160, 20, 0)
        e.setAttribute('style', 'stroke-width:2')
      }
      const used = t
      const fL = lines[0] * 8
      const fR = lines[1] * 8
      svg.T(sv, 't-s', 60, 226, 'cache lines fetched: ' + lines[0])
      svg.T(sv, 't-s', 60, 244, 'values used: ' + used + ' of ' + fL + ' fetched (' + svg.pct(used, fL) + '%)')
      svg.T(sv, 't-s t-heat', 390, 226, 'cache lines fetched: ' + lines[1])
      svg.T(sv, 't-s t-heat', 390, 244, 'values used: ' + used + ' of ' + fR + ' fetched (' + svg.pct(used, fR) + '%)')
      let h: string
      if (t === 0) h = 'Press Step or Play. Each row of a grid is one cache line (8 floats here). A grey row means the line is in cache.'
      else {
        h =
          '<b>Step ' + t + '</b> · row walk: value ' + t + ' of the same line' + (t === 1 ? ' (the line is fetched on this first touch)' : ' (already cached, no new fetch)') +
          '. Column walk: value ' + t + ' lives in a different line, so ' + (t === 1 ? 'line 1 is fetched' : 'line ' + t + ' is fetched') + ' to use one float.'
      }
      if (t === tot)
        h += '<br>Final: row walk <b>1 line, 8 values used (100%)</b>. Column walk <span class="hot">8 lines, 8 values used (12.5%)</span>: 8× the memory traffic for the same 8 numbers.'
      return h
    },
  })
  return (
    <Fig
      ref={anim.ref}
      controls={<Controls anim={anim} label="Cache line animation controls" />}
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>Each row of the grid stands for one cache line.</strong> With <code>i-j-k</code>, the inner loop drags in a whole line of <code>B</code> to use one float. For large <code>N</code> the line is evicted before the next <code>j</code> could reuse it. Expect <code>i-k-j</code> to be several times faster at <code>N = 1024</code>, with no change to the math. Step through to watch the lines arrive and count how many values each line actually delivers.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 640 256"
        role="img"
        aria-label="Two 8 by 8 grids. Left: walking along a row touches one cache line and uses all of it. Right: walking down a column touches eight cache lines and uses one value from each."
      />
    </Fig>
  )
}

/* ------------------------------------------------------------------ */
/* Roofline explorer                                                   */
/* ------------------------------------------------------------------ */

type HwKey = 'h100' | 'cpu'
const HW: Record<HwKey, { peak: number; bw: number }> = {
  h100: { peak: 989e12, bw: 3.35e12 },
  cpu: { peak: 1.0e12, bw: 80e9 },
}
const KERN = [
  { label: 'SAXPY', ai: 0.17 },
  { label: 'Softmax', ai: 0.6 },
  { label: 'LLM decode, batch 1', ai: 1 },
  { label: 'LLM decode, batch 64', ai: 64 },
  { label: 'GEMM 4096³ (BF16)', ai: 1365 },
]
const X0 = 0.05
const X1 = 5000
const sliderToAi = (v: number) => {
  const l0 = Math.log10(X0)
  const l1 = Math.log10(X1)
  return Math.pow(10, l0 + (v / 1000) * (l1 - l0))
}
const aiToSlider = (a: number) => {
  const l0 = Math.log10(X0)
  const l1 = Math.log10(X1)
  return Math.round(((Math.log10(a) - l0) / (l1 - l0)) * 1000)
}
function fmtF(v: number) {
  if (v >= 1e15) return (v / 1e15).toFixed(v >= 1e16 ? 0 : 1) + ' PFLOP/s'
  if (v >= 1e12) return (v / 1e12).toFixed(v >= 1e14 ? 0 : v >= 1e13 ? 1 : 2) + ' TFLOP/s'
  if (v >= 1e9) return (v / 1e9).toFixed(v >= 1e11 ? 0 : 1) + ' GFLOP/s'
  return (v / 1e6).toFixed(0) + ' MFLOP/s'
}
function fmtTick(v: number) {
  if (v >= 1e15) return v / 1e15 + 'P'
  if (v >= 1e12) return v / 1e12 + 'T'
  if (v >= 1e9) return v / 1e9 + 'G'
  return v / 1e6 + 'M'
}
const fmtAi = (a: number) => (a < 1 ? a.toFixed(2) : a < 10 ? a.toFixed(1) : Math.round(a).toString())

function RooflineWidget() {
  const svgRef = useRef<SVGSVGElement>(null)
  const outRef = useRef<HTMLDivElement>(null)
  const [hwKey, setHwKey] = useState<HwKey>('h100')
  const [slider, setSlider] = useState(aiToSlider(1))
  const [active, setActive] = useState<string | null>('LLM decode, batch 1')

  const ai = sliderToAi(slider)

  useEffect(() => {
    const sv = svgRef.current
    const out = outRef.current
    if (!sv || !out) return
    const hw = HW[hwKey]
    const ridge = hw.peak / hw.bw
    const Y0 = hw.bw * X0
    const Y1 = hw.peak * 4
    const W = 640, H = 340, ml = 64, mr = 18, mt = 16, mb = 46
    const lx0 = Math.log10(X0), lx1 = Math.log10(X1), ly0 = Math.log10(Y0), ly1 = Math.log10(Y1)
    const xs = (v: number) => ml + ((Math.log10(v) - lx0) / (lx1 - lx0)) * (W - ml - mr)
    const ys = (v: number) => H - mb - ((Math.log10(v) - ly0) / (ly1 - ly0)) * (H - mt - mb)
    svg.wipe(sv)
    for (const v of [0.1, 1, 10, 100, 1000]) {
      svg.S(sv, 'line', 's-grid', { x1: xs(v), y1: mt, x2: xs(v), y2: H - mb })
      svg.S(sv, 'text', 't t-s mid', { x: xs(v), y: H - mb + 16 }, String(v))
    }
    for (let d = Math.ceil(ly0); d <= Math.floor(ly1); d++) {
      const v = Math.pow(10, d)
      svg.S(sv, 'line', 's-grid', { x1: ml, y1: ys(v), x2: W - mr, y2: ys(v) })
      svg.S(sv, 'text', 't t-s end', { x: ml - 8, y: ys(v) + 4 }, fmtTick(v))
    }
    svg.S(sv, 'line', 's-line', { x1: ml, y1: H - mb, x2: W - mr, y2: H - mb })
    svg.S(sv, 'line', 's-line', { x1: ml, y1: mt, x2: ml, y2: H - mb })
    svg.S(sv, 'text', 't t-s mid', { x: (ml + W - mr) / 2, y: H - 8 }, 'arithmetic intensity (FLOP / byte), log scale')
    svg.S(sv, 'text', 't t-s', { x: ml + 6, y: mt + 12 }, 'FLOP/s')
    svg.S(sv, 'text', 't t-s t-heat', { x: xs(X0) + 10, y: ys(hw.peak) - 10 }, 'memory-bound')
    svg.S(sv, 'text', 't t-s t-acc end', { x: W - mr - 6, y: ys(hw.peak) - 10 }, 'compute-bound')
    svg.S(sv, 'line', 's-line s-dash', { x1: xs(ridge), y1: ys(hw.peak), x2: xs(ridge), y2: H - mb })
    svg.S(sv, 'text', 't t-s', { x: xs(ridge) + 6, y: H - mb - 8 }, 'ridge ≈ ' + fmtAi(ridge))
    svg.S(sv, 'polyline', 's-lineheat', { style: 'stroke-width:3', points: xs(X0) + ',' + ys(hw.bw * X0) + ' ' + xs(ridge) + ',' + ys(hw.peak) })
    svg.S(sv, 'polyline', 's-lineacc', { style: 'stroke-width:3', points: xs(ridge) + ',' + ys(hw.peak) + ' ' + xs(X1) + ',' + ys(hw.peak) })
    const att = Math.min(hw.peak, ai * hw.bw)
    svg.S(sv, 'line', 's-line s-dash', { x1: xs(ai), y1: ys(att), x2: xs(ai), y2: H - mb })
    svg.S(sv, 'circle', 's-accf', { cx: xs(ai), cy: ys(att), r: 6 })
    const mem = ai < ridge
    const pc = (att / hw.peak) * 100
    out.innerHTML =
      (active ? '<b>' + active + '</b> · ' : '') +
      'intensity ' + fmtAi(ai) + ' FLOP/B → attainable <b>' + fmtF(att) + '</b> (' + (pc < 1 ? pc.toFixed(2) : pc.toFixed(pc < 10 ? 1 : 0)) + '% of peak)<br>' +
      (mem
        ? '<span class="hot">memory-bound</span>: limited by ' + (hw.bw / 1e12 >= 1 ? (hw.bw / 1e12).toFixed(2) + ' TB/s' : (hw.bw / 1e9).toFixed(0) + ' GB/s') +
          '. Needs ' + (ridge / ai).toFixed(ridge / ai < 10 ? 1 : 0) + '× more intensity to reach the ridge.'
        : '<b>compute-bound</b>: running at the FLOP ceiling. Only faster math (lower precision, better kernels) helps now.')
  }, [hwKey, ai, active])

  return (
    <Widget title="Roofline explorer">
      <div className="controls">
        <label>
          Hardware{' '}
          <select value={hwKey} onChange={(e) => setHwKey(e.target.value as HwKey)}>
            <option value="h100">NVIDIA H100 SXM (BF16 tensor)</option>
            <option value="cpu">8-core desktop CPU (FP32)</option>
          </select>
        </label>
        <label>
          Intensity{' '}
          <input
            type="range"
            min={0}
            max={1000}
            value={slider}
            onChange={(e) => {
              setSlider(Number(e.target.value))
              setActive(null)
            }}
          />{' '}
          <span className="val">{fmtAi(ai)} F/B</span>
        </label>
      </div>
      <div className="btnrow" role="group" aria-label="Example kernels">
        {KERN.map((k) => (
          <button
            key={k.label}
            type="button"
            className={active === k.label ? 'btn on' : 'btn'}
            onClick={() => {
              setSlider(aiToSlider(k.ai))
              setActive(k.label)
            }}
          >
            {k.label}
          </button>
        ))}
      </div>
      <div className="fig-scroll" style={{ marginTop: 12 }}>
        <svg ref={svgRef} viewBox="0 0 640 340" role="img" aria-label="Roofline chart of attainable FLOP/s against arithmetic intensity" />
      </div>
      <Readout ref={outRef} live />
    </Widget>
  )
}

export default function Module02() {
  return (
    <div className="m02">
      <H3>The memory wall</H3>
      <p>From the 1980s on, processor speed grew much faster than DRAM speed. Today a core can do hundreds of floating-point operations in the time one value arrives from main memory. Hardware hides the gap with a <strong>hierarchy</strong> of small, fast memories close to the core:</p>

      <div className="ladder" role="img" aria-label="Memory hierarchy latencies: registers about 1 cycle, L1 about 4 to 5 cycles, L2 about 14, L3 about 40 to 70, DRAM about 300 cycles.">
        <div className="rung"><span className="nm">Registers</span><div className="bar" style={{ width: '6%' }}><span>~1 cycle</span></div><span className="sz">~1–2 KB / core</span></div>
        <div className="rung"><span className="nm">L1 cache</span><div className="bar" style={{ width: '26%' }}><span>~4–5 cycles</span></div><span className="sz">32–128 KB / core</span></div>
        <div className="rung"><span className="nm">L2 cache</span><div className="bar" style={{ width: '44%' }}><span>~14 cycles</span></div><span className="sz">1–4 MB / core</span></div>
        <div className="rung"><span className="nm">L3 cache</span><div className="bar" style={{ width: '68%' }}><span>~40–70 cycles</span></div><span className="sz">tens of MB, shared</span></div>
        <div className="rung"><span className="nm">DRAM</span><div className="bar slow" style={{ width: '100%' }}><span>~300 cycles (~80–100 ns)</span></div><span className="sz">GBs to TBs</span></div>
      </div>
      <p className="small-note">Bar length is on a log scale. Figures are typical for recent desktop CPUs and vary by chip. GPUs have the same shape: registers, shared memory/L1, L2, then HBM.</p>

      <p>Two rules make caches work:</p>
      <ul>
        <li><strong>Data moves in cache lines</strong>, not single values: 64 bytes on x86 (16 floats), 128 bytes on Apple M-series. Touching one float loads its neighbours too, which is <em>spatial locality</em>.</li>
        <li><strong>Recently used data stays nearby</strong>, which is <em>temporal locality</em>. Reusing a value while it is still in L1 is about 50–100× cheaper than fetching it again from DRAM.</li>
      </ul>

      <H3>Code: same math, different speed</H3>
      <p>Matrix multiply, <code>C = A × B</code>, row-major. Changing only the loop order makes a large difference.</p>

      <Code lang="cpp" file="matmul_cpu.cpp">{String.raw`
// N x N, row-major: element (r, c) lives at M[r * N + c]

// i-j-k: the inner loop walks DOWN a column of B -> stride N floats
void matmul_ijk(const float* A, const float* B, float* C, int N) {
    for (int i = 0; i < N; ++i)
        for (int j = 0; j < N; ++j) {
            float acc = 0.0f;
            for (int k = 0; k < N; ++k)
                acc += A[i * N + k] * B[k * N + j];   // B jumps N*4 bytes each step
            C[i * N + j] = acc;
        }
}

// i-k-j: the inner loop walks ALONG rows of B and C -> stride 1
// (C must be zeroed first)
void matmul_ikj(const float* A, const float* B, float* C, int N) {
    for (int i = 0; i < N; ++i)
        for (int k = 0; k < N; ++k) {
            const float a = A[i * N + k];             // reused for a whole row
            for (int j = 0; j < N; ++j)
                C[i * N + j] += a * B[k * N + j];     // contiguous, and vectorisable
        }
}
`}</Code>

      <CacheLineFigure />

      <h4>Going further: tiling (blocking)</h4>
      <p>Even <code>i-k-j</code> streams all of <code>B</code> through the cache once for every row of <code>A</code>. Tiling works on small square blocks that fit in cache, so each loaded value is reused many times before it is evicted. <strong>This is the single most important optimization in HPC.</strong> You will see the same shape again in CUDA shared memory (module 6), Triton (module 7) and TPU systolic arrays (module 8).</p>
      <Code lang="cpp" file="matmul_tiled.cpp">{String.raw`
#include <algorithm>
constexpr int T = 64;   // 64x64 floats = 16 KB per tile; tune for your L1/L2

void matmul_tiled(const float* A, const float* B, float* C, int N) {
    for (int ii = 0; ii < N; ii += T)
      for (int kk = 0; kk < N; kk += T)
        for (int jj = 0; jj < N; jj += T)
          // multiply one T x T tile of A by one tile of B, accumulate into a tile of C
          for (int i = ii; i < std::min(ii + T, N); ++i)
            for (int k = kk; k < std::min(kk + T, N); ++k) {
              const float a = A[i * N + k];
              for (int j = jj; j < std::min(jj + T, N); ++j)
                C[i * N + j] += a * B[k * N + j];
            }
}
`}</Code>

      <H3>Arithmetic intensity and the roofline</H3>
      <p>To decide whether a kernel can be sped up by more compute or only by better memory use, measure its <strong>arithmetic intensity</strong>:</p>
      <p className="formula">AI = FLOPs performed / bytes moved to or from memory</p>
      <ul>
        <li><strong>SAXPY</strong> <code>y = a·x + y</code>: 2 FLOPs per element, 12 bytes moved (read x, read y, write y). AI ≈ 0.17. Hopelessly memory-bound.</li>
        <li><strong>Matmul</strong> N×N: 2N³ FLOPs over about 3N² values. AI grows with N (≈ N/6 in FP32). It can be compute-bound, but only if tiling actually achieves the reuse.</li>
      </ul>
      <p>The <strong>roofline model</strong> (Williams, Waterman and Patterson, 2009) says attainable performance = <code>min(peak FLOP/s, AI × memory bandwidth)</code>. Plotted on log-log axes it looks like a roof: a slanted bandwidth line rising to a flat compute ceiling. The corner is the <strong>ridge point</strong>. Move the slider, or pick a kernel:</p>

      <RooflineWidget />
      <p className="small-note">H100 figures are NVIDIA's published dense BF16 peak (~989 TFLOP/s) and HBM3 bandwidth (3.35 TB/s). The CPU is a representative 8-core part (~1 TFLOP/s FP32 with AVX2 FMA, ~80 GB/s DRAM). Kernel intensities are rounded.</p>

      <Note kind="key">
        <p>On an H100 the ridge is near <strong>300 FLOP per byte</strong>. Below that you are paying for compute you cannot feed. Elementwise ops, norms, softmax and batch-1 LLM decoding all sit far to the left. This one chart explains why kernel fusion, FlashAttention, batching, quantization and the HBM-heavy inference chips of module 8 exist. Each one either moves a workload to the right or raises the slanted line.</p>
      </Note>

      <Checks>
        <Check q="What is the arithmetic intensity of a dot product of two FP32 vectors of length n?">
          <p>2n FLOPs (multiply and add per element) over 8n bytes read, so <strong>0.25 FLOP/byte</strong>. Memory-bound on every machine ever built.</p>
        </Check>
        <Check q="You quantize LLM weights from BF16 to 4-bit. What happens on the roofline during batch-1 decode?">
          <p>The FLOPs stay about the same, but bytes per weight drop 4×, so intensity rises about 4× and the kernel slides up the bandwidth slope. That is roughly up to 4× faster decode, which is why weight-only quantization helps inference so much.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>Time <code>ijk</code>, <code>ikj</code> and tiled matmul for N = 256, 512, 1024 and 2048. Report GFLOP/s = 2N³ / seconds / 1e9.</li>
        <li>Sweep tile size T from 16 to 256 and find the best value for your machine. Relate it to your L1 and L2 sizes.</li>
      </TryIt>
    </div>
  )
}
