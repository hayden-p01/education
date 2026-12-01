import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Controls, Fig, Readout, svg, useAnimation } from '../../components'
import { Grid } from './grid'
import './matmul.css'

/* ------------------------------------------------------------------ */
/* Generic animated figure: wipes the svg and redraws frame f.         */
/* ------------------------------------------------------------------ */

type Mode = { value: string; label: string }

type AnimFigProps = {
  steps: number
  initial: number
  intervalMs?: number
  viewBox: string
  aria: string
  caption: ReactNode
  controlsLabel: string
  draw: (sv: SVGSVGElement, f: number) => void
  text: (f: number) => string
  modes?: Mode[]
  mode?: string
  onMode?: (m: string) => void
  modeLabel?: string
  /** What a mode change does to the animation: keep the frame (redraw) or jump to the end / restart (refresh). */
  modeEffect?: 'redraw' | 'refresh'
}

function AnimFig(p: AnimFigProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: p.steps,
    initial: p.initial,
    intervalMs: p.intervalMs ?? 900,
    onFrame: (f) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      p.draw(sv, f)
      return p.text(f)
    },
  })
  const { refresh, redraw } = anim
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (p.modeEffect === 'refresh') refresh()
    else redraw()
  }, [p.mode, p.modeEffect, refresh, redraw])

  return (
    <Fig
      ref={anim.ref}
      controls={
        <Controls anim={anim} label={p.controlsLabel} showBack speeds={[0.5, 1, 2]}>
          {p.modes && (
            <div className="btnrow mm-modes" role="group" aria-label={p.modeLabel}>
              {p.modes.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  className={p.mode === m.value ? 'btn on' : 'btn'}
                  aria-pressed={p.mode === m.value}
                  onClick={() => p.onMode?.(m.value)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </Controls>
      }
      readout={<Readout ref={anim.readout} />}
      caption={p.caption}
    >
      <svg ref={svgRef} viewBox={p.viewBox} role="img" aria-label={p.aria} />
    </Fig>
  )
}

const T = svg.T
const pct = svg.pct

/* ================= K1/K2: warp mapping ================= */

export function WarpFigure({ defaultMode = 'k1' }: { defaultMode?: 'k1' | 'k2' }) {
  const [mode, setMode] = useState<string>(defaultMode)
  const draw = (sv: SVGSVGElement, f: number) => {
    const s = 7
    const ox = [20, 300, 580]
    const oy = 46
    const names = ['A (M×K)', 'B (K×N)', 'C (M×N)']
    const M = ox.map((x) => new Grid(x, oy, 32, 32, s, 1))
    const k1 = mode === 'k1'
    const k = Math.min(f, 7)
    let sum: string
    if (f < 8) {
      if (k1) {
        for (let l = 0; l < 32; l++) M[0].set(l, k, 's-heat')
        M[1].set(k, 0, 's-heat')
      } else {
        M[0].set(0, k, 's-heat')
        for (let l = 0; l < 32; l++) M[1].set(k, l, 's-heat')
      }
      sum = k1 ? 'loads this iteration: A 32 sectors + B 1 sector = 33 for 32 FMAs' : 'loads this iteration: A 1 sector + B 4 sectors = 5 for 32 FMAs'
    } else {
      for (let l = 0; l < 32; l++) {
        if (k1) M[2].set(l, 0, 's-heat')
        else M[2].set(0, l, 's-heat')
      }
      sum = k1 ? 'store: 32 sectors, one float used in each' : 'store: 4 sectors (128 contiguous bytes), fully used'
    }
    M.forEach((g, t) => {
      g.draw(sv)
      T(sv, 't-b', ox[t], oy - 26, names[t])
      T(sv, 't-s', ox[t], oy - 12, 'top-left 32×32 corner')
    })
    T(sv, '', 20, 306, sum)
  }
  const text = (f: number) => {
    const k1 = mode === 'k1'
    const k = Math.min(f, 7)
    if (f < 8) {
      if (k1)
        return `<b>k = ${k}, K1 mapping.</b> Lane l is row l. Loads <code>A[l][${k}]</code>: 32 addresses K·4 bytes apart, <span class='hot'>32 sectors</span> with 4 useful bytes in each. Loads <code>B[${k}][0]</code>: the same address in every lane, one broadcast sector. Total 33 sector requests.`
      return `<b>k = ${k}, K2 mapping.</b> Lane l is column l. Loads <code>A[0][${k}]</code>: one address, one broadcast sector. Loads <code>B[${k}][0..31]</code>: 32 consecutive floats, 128 bytes, <span class='hot'>4 sectors</span>, all bytes used. Total 5 sector requests.`
    }
    return k1
      ? "<b>Store, K1 mapping.</b> Lane l writes <code>C[l][0]</code>: a column, N·4 bytes apart. <span class='hot'>32 sectors</span> for 32 floats."
      : '<b>Store, K2 mapping.</b> Lane l writes <code>C[0][l]</code>: one row, 128 contiguous bytes, 4 sectors.'
  }
  return (
    <AnimFig
      steps={8}
      initial={3}
      viewBox="0 0 820 330"
      aria="One warp of 32 lanes reading the top-left 32 by 32 corner of A, B and C. With the K1 mapping the warp reads a whole column of A and writes a whole column of C, touching 32 memory sectors each time. With the K2 mapping it reads one row of B and writes one row of C, which are contiguous."
      controlsLabel="Warp mapping animation controls"
      modes={[
        { value: 'k1', label: 'K1 mapping: lane = row' },
        { value: 'k2', label: 'K2 mapping: lane = column' },
      ]}
      mode={mode}
      onMode={setMode}
      modeLabel="Thread mapping"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>One warp, three matrices.</strong> Each grid is the top-left 32×32 corner of A, B and C. Magenta cells are touched by the 32 lanes in the current iteration. Memory is row-major, so cells in the same <em>row</em> of a grid are neighbours in memory and cells in the same column are K×4 or N×4 bytes apart.
        </>
      }
    />
  )
}

/* ================= K3: smem tiling ================= */

type SmemFrame = { t: number; p: 'load' | 'comp' | 'store'; bk?: number }
const SMEM_FRAMES: SmemFrame[] = (() => {
  const fr: SmemFrame[] = []
  for (let t = 0; t < 2; t++) {
    fr.push({ t, p: 'load' })
    for (let b = 0; b < 4; b++) fr.push({ t, p: 'comp', bk: b })
  }
  fr.push({ t: 1, p: 'store' })
  return fr
})()

export function SmemFigure() {
  const draw = (sv: SVGSVGElement, f: number) => {
    const s = 22
    const gA = new Grid(20, 50, 8, 8, s, 1)
    const gB = new Grid(250, 50, 8, 8, s, 1)
    const gC = new Grid(480, 50, 8, 8, s, 1)
    const gAs = new Grid(60, 290, 4, 4, 28, 2)
    const gBs = new Grid(250, 290, 4, 4, 28, 2)
    const fr = SMEM_FRAMES[f]
    const tt = fr.t
    for (let i = 4; i < 8; i++) for (let j = 4; j < 8; j++) gC.set(i, j, fr.p === 'store' ? 's-acc' : 's-panel')
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        gA.set(4 + i, 4 * tt + j, 's-acc')
        gB.set(4 * tt + i, 4 + j, 's-acc')
        if (fr.p === 'load') {
          gAs.set(i, j, 's-heat')
          gBs.set(i, j, 's-heat')
        } else if (fr.p === 'comp') {
          gAs.set(i, j, 's-acc')
          gBs.set(i, j, 's-acc')
        }
      }
    let n = 0
    if (fr.p === 'comp' && fr.bk !== undefined) {
      gAs.set(1, fr.bk, 's-heat')
      gBs.set(fr.bk, 2, 's-heat')
      gA.set(5, 4 * tt + fr.bk, 's-heat')
      gB.set(4 * tt + fr.bk, 6, 's-heat')
      n = 4 * tt + fr.bk + 1
    } else if (fr.p === 'load') n = 4 * tt
    else n = 8
    gC.set(5, 6, 's-heat')
    ;[gA, gB, gC, gAs, gBs].forEach((g) => g.draw(sv))
    T(sv, 't-b', 20, 38, 'A (8×8)')
    T(sv, 't-b', 250, 38, 'B (8×8)')
    T(sv, 't-b', 480, 38, 'C (8×8)')
    T(sv, 't-b', 60, 278, 'As (shared, 4×4)')
    T(sv, 't-b', 250, 278, 'Bs (shared, 4×4)')
    T(sv, 't-s', 440, 296, 'highlighted thread:')
    T(sv, 't-s', 440, 312, '(ty = 1, tx = 2) in block (1,1)')
    T(sv, 't-s', 440, 328, 'owns C[5][6]')
    svg.R(sv, 's-none s-lineacc', 20 + 4 * tt * s, 50 + 4 * s, 88, 88, 3)
    svg.R(sv, 's-none s-lineacc', 250 + 4 * s, 50 + 4 * tt * s, 88, 88, 3)
    svg.R(sv, 's-none s-lineacc', 480 + 4 * s, 50 + 4 * s, 88, 88, 3)
    T(sv, 't-xs mid', gC.cx(6), gC.cy(5), n + '/8')
  }
  const text = (f: number) => {
    const fr = SMEM_FRAMES[f]
    const tt = fr.t
    const bk = fr.bk ?? 0
    if (fr.p === 'load')
      return `<b>Window ${tt + 1} of 2, load.</b> All 16 threads of the block copy <code>As = A[4..7][${4 * tt}..${4 * tt + 3}]</code> and <code>Bs = B[${4 * tt}..${4 * tt + 3}][4..7]</code>, one element of each per thread: <span class='hot'>32 global loads</span>. Then <code>__syncthreads()</code>.`
    if (fr.p === 'comp')
      return `<b>Window ${tt + 1}, FMA ${bk + 1} of 4.</b> Thread (1,2): <code>acc += As[1][${bk}] * Bs[${bk}][2]</code>. Both operands come from shared memory, no global load. All 16 threads do this at once: 16 FMAs. Running total for this thread: ${4 * tt + bk + 1} of 8 products.`
    return '<b>Done.</b> After both windows, <code>C[5][6] = α·acc + β·C[5][6]</code>. This thread loaded 4 floats from global memory in total, where the naive kernel loaded 2K = 16.'
  }
  return (
    <AnimFig
      steps={SMEM_FRAMES.length - 1}
      initial={2}
      viewBox="0 0 700 410"
      aria="An 8 by 8 matrix multiply with 4 by 4 tiles. The block computing the lower right C tile loads a 4 by 4 tile of A and of B into shared memory, then each thread multiplies a row of the A tile with a column of the B tile, then the window slides 4 along K and repeats."
      controlsLabel="Shared-memory tiling animation controls"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>Cache-blocking along K.</strong> Top row: global A, B, C with the active tiles outlined. Bottom row: the shared-memory tiles As and Bs. Magenta marks what the highlighted thread reads or writes at this step.
        </>
      }
    />
  )
}

/* ================= K4: 1D blocktile ================= */

export function Blocktile1DFigure() {
  const draw = (sv: SVGSVGElement, f: number) => {
    const gA = new Grid(40, 60, 8, 4, 26, 1)
    const gB = new Grid(200, 60, 4, 4, 26, 1)
    const gC = new Grid(380, 60, 8, 4, 26, 1)
    const d = Math.floor(f / 5)
    const s = f % 5
    for (let i = 4; i < 8; i++) {
      for (let j = 0; j < 4; j++) gA.set(i, j, 's-panel')
      gC.set(i, 2, 's-acc')
    }
    for (let i = 0; i < 4; i++) gB.set(i, 2, 's-panel')
    gB.set(d, 2, 's-heat')
    if (s >= 1) {
      gA.set(4 + s - 1, d, 's-heat')
      gC.set(4 + s - 1, 2, 's-heat')
    }
    ;[gA, gB, gC].forEach((g) => g.draw(sv))
    T(sv, 't-b', 40, 36, 'As (BM=8 × BK=4)')
    T(sv, 't-b', 200, 36, 'Bs (BK=4 × BN=4)')
    T(sv, 't-b', 380, 36, 'C tile (8×4)')
    T(sv, 't-s', 40, 290, 'thread (row group 1, column 2): rows 4..7, column 2')
    T(sv, 't-b', 520, 70, 'register b')
    svg.R(sv, 's-heat', 520, 78, 150, 26, 4)
    T(sv, 'mid', 595, 96, `Bs[${d}][2]`)
    for (let i = 0; i < 4; i++) T(sv, 't-xs mid', gC.cx(2), gC.cy(4 + i), `${d + (s >= i + 1 ? 1 : 0)}/4`)
    T(sv, 't-s', 520, 140, 'res[0..3] live in registers;')
    T(sv, 't-s', 520, 156, 'counters show terms added.')
  }
  const text = (f: number) => {
    const d = Math.floor(f / 5)
    const s = f % 5
    const loads = 5 * d + 1 + s
    const fma = 4 * d + s
    const head =
      s === 0
        ? `<b>d = ${d}, load B.</b> One shared load: <code>Bs[${d}][2]</code> into register <code>b</code>.`
        : `<b>d = ${d}, FMA ${s} of 4.</b> <code>res[${s - 1}] += As[${3 + s}][${d}] * b</code>. The As value is a shared load, <code>b</code> is already in a register.`
    return `${head} Totals so far: <b>${loads}</b> shared loads, <b>${fma}</b> FMAs${fma ? ', ' + (loads / fma).toFixed(2) + ' loads per FMA' : ''}. At the end: 20 loads for 16 FMAs, 1.25 (with TM = 8 it is 9 for 8, 1.125). K3 would need 2.`
  }
  return (
    <AnimFig
      steps={19}
      initial={7}
      viewBox="0 0 700 300"
      aria="Toy block tile of 8 by 4 outputs. One thread owns four vertically adjacent outputs in column 2. For each step along K it loads one B value from shared memory into a register and then multiplies it with four A values, updating four accumulators."
      controlsLabel="1D blocktiling animation controls"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>Register reuse in a thread.</strong> Left: the shared tile As (BM×BK). Middle: Bs (BK×BN). Right: the C tile, where the highlighted thread owns four cells. The counter in each C cell is how many of the BK products it has accumulated.
        </>
      }
    />
  )
}

/* ================= K5: 2D blocktile ================= */

export function Blocktile2DFigure() {
  const draw = (sv: SVGSVGElement, f: number) => {
    const asCol = new Grid(60, 120, 4, 1, 44, 2)
    const regM = new Grid(150, 120, 4, 1, 44, 2)
    const bsRow = new Grid(220, 8, 1, 4, 44, 2)
    const regN = new Grid(220, 62, 1, 4, 44, 2)
    const acc = new Grid(220, 120, 4, 4, 44, 2)
    const d = Math.floor(f / 6)
    const s = f % 6
    if (s === 0) {
      asCol.all('s-heat')
      regM.all('s-heat')
    } else regM.all('s-acc')
    if (s === 1) {
      bsRow.all('s-heat')
      regN.all('s-heat')
    } else if (s >= 2) regN.all('s-acc')
    if (s >= 2) {
      const r = s - 2
      regM.set(r, 0, 's-heat')
      for (let j = 0; j < 4; j++) acc.set(r, j, 's-heat')
    }
    const cnt: number[] = []
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const done = s >= 2 + i
        if (done && s - 2 !== i) acc.set(i, j, 's-acc')
        cnt.push(d + (done ? 1 : 0))
      }
    ;[asCol, regM, bsRow, regN, acc].forEach((g) => g.draw(sv))
    T(sv, 't-s', 40, 108, 'As col d')
    T(sv, 't-b', 150, 108, 'regM')
    T(sv, 't-s', 410, 34, 'Bs[d][·] (shared)')
    T(sv, 't-b', 410, 88, 'regN (registers)')
    T(sv, 't-b', 410, 190, 'acc[4][4] (registers)')
    T(sv, 't-s', 410, 210, 'counter = k-steps absorbed')
    T(sv, '', 112, 146, '→')
    cnt.forEach((c, n) => T(sv, 't-xs mid', acc.cx(n % 4), acc.cy(Math.floor(n / 4)), String(c)))
  }
  const text = (f: number) => {
    const d = Math.floor(f / 6)
    const s = f % 6
    const loads = 8 * d + (s === 0 ? 4 : 8)
    const fma = 16 * d + 4 * Math.max(0, s - 1)
    const head =
      s === 0
        ? `<b>d = ${d}, load regM.</b> 4 shared loads: <code>As[·][${d}]</code> into 4 registers.`
        : s === 1
          ? `<b>d = ${d}, load regN.</b> 4 shared loads: <code>Bs[${d}][·]</code> into 4 registers.`
          : `<b>d = ${d}, outer-product row ${s - 2}.</b> <code>acc[${s - 2}][j] += regM[${s - 2}] * regN[j]</code> for j = 0..3, four FMAs, no memory access.`
    return `${head} Totals so far: <b>${loads}</b> shared loads, <b>${fma}</b> FMAs${fma ? ', ' + (loads / fma).toFixed(2) + ' loads per FMA' : ''}. A full k-step is 8 loads for 16 FMAs (0.5). With TM = TN = 8 it is 16 loads for 64 FMAs (0.25).`
  }
  return (
    <AnimFig
      steps={23}
      initial={8}
      viewBox="0 0 700 330"
      aria="A thread loads a column of four A values and a row of four B values into registers, then performs the outer product, updating a 4 by 4 register accumulator."
      controlsLabel="2D blocktiling animation controls"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>Outer product in registers.</strong> The column on the left is regM (4 values from As), the row on top is regN (4 values from Bs), and the 4×4 grid is the thread's accumulator. Each cell's counter shows how many k-steps it has absorbed.
        </>
      }
    />
  )
}

/* ================= K6: float4 + transpose ================= */

export function VectorFigure() {
  const draw = (sv: SVGSVGElement, f: number) => {
    const gA = new Grid(40, 70, 4, 8, 32, 2)
    const gS = new Grid(430, 50, 8, 4, 32, 2)
    for (let g = 0; g < Math.min(f, 8); g++) {
      const r = Math.floor(g / 2)
      const c4 = g % 2
      for (let j = 0; j < 4; j++) {
        gA.set(r, 4 * c4 + j, g === f ? 's-heat' : 's-acc')
        gS.set(4 * c4 + j, r, g === f ? 's-heat' : 's-acc')
      }
    }
    if (f < 8) {
      const r2 = Math.floor(f / 2)
      const c2 = f % 2
      for (let j = 0; j < 4; j++) {
        gA.set(r2, 4 * c2 + j, 's-heat')
        gS.set(4 * c2 + j, r2, 's-heat')
      }
    } else for (let j = 0; j < 4; j++) gS.set(0, j, 's-heat')
    gA.draw(sv)
    gS.draw(sv)
    T(sv, 't-b', 40, 44, 'A tile in global memory (BM=4 rows × BK=8)')
    T(sv, 't-b', 430, 28, 'As in shared (8 × 4)')
    T(sv, 't-s', 40, 230, 'each 128-bit load takes 4 adjacent floats of one row')
    T(sv, 't-h', 360, 150, '→')
    T(sv, 't-s', 360, 172, 'transpose')
  }
  const text = (f: number) => {
    if (f < 8) {
      const r = Math.floor(f / 2)
      const c4 = f % 2
      return `<b>Thread ${f}.</b> One <code>LDG.128</code>: <code>float4 v = A[${r}][${4 * c4}..${4 * c4 + 3}]</code>. Four scalar stores: <code>As[${4 * c4}][${r}] = v.x</code>, <code>As[${4 * c4 + 1}][${r}] = v.y</code>, <code>As[${4 * c4 + 2}][${r}] = v.z</code>, <code>As[${4 * c4 + 3}][${r}] = v.w</code>. In the kernel all threads do this in parallel.`
    }
    return '<b>Compute side.</b> For k-step d = 0 a thread needs TM consecutive rows of A\'s column 0, <code>A[0..3][0]</code>. After the transpose these are one contiguous row of As, so a single <code>LDS.128</code> fetches 4 of them. Before the transpose they were BK floats apart.'
  }
  return (
    <AnimFig
      steps={8}
      initial={3}
      viewBox="0 0 700 330"
      aria="Each thread loads four consecutive floats of a row of the A tile with one 128-bit load, then writes the four values down a column of the transposed shared array. After all loads, a row of the transposed array is contiguous and can be read with one 128-bit shared load."
      controlsLabel="float4 load animation controls"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>float4 in, transposed out.</strong> Left: the A tile in global memory (BM = 4 rows, BK = 8 columns). Right: As stored as BK×BM. One thread per frame here; in the kernel all threads do this at once.
        </>
      }
    />
  )
}

/* ================= K8: zoom ================= */

type Level = { R: number; C: number; pr: number; pc: number; tag: (i: number, j: number) => string; title: string; lines: string[] }
const LEVELS: Level[] = [
  { R: 128, C: 128, pr: 2, pc: 2, tag: (i, j) => 'warp ' + (i * 2 + j), title: 'Block tile 128 × 128', lines: ['Owner: 1 thread block, 128 threads = 4 warps', 'Stages As, Bs (BK = 16) in shared memory', 'Split 2 × 2 into 64 × 64 warp tiles'] },
  { R: 64, C: 64, pr: 4, pc: 2, tag: (i, j) => i + ',' + j, title: 'Warp tile 64 × 64 (warp 0)', lines: ['Owner: 1 warp = 32 lanes', 'Walked as WMITER × WNITER = 4 × 2 sub-tiles of 16 × 32', 'Each lane keeps accumulators for all 8 sub-tiles'] },
  { R: 16, C: 32, pr: 4, pc: 8, tag: (i, j) => '' + (i * 8 + j), title: 'Warp sub-tile 16 × 32 (sub-tile 0,0)', lines: ['All 32 lanes work on it at once, 4 rows × 8 columns of lanes', 'Each cell here is the 4 × 4 patch of one lane (lane id shown)', 'Lanes in a row share A values, neighbours read adjacent B values'] },
  { R: 4, C: 4, pr: 4, pc: 4, tag: (i, j) => i + ',' + j, title: 'Thread patch 4 × 4 (lane 0)', lines: ['16 accumulators in registers', 'Per k step: regM 16 values + regN 8 values across all 8 sub-tiles', '= 24 shared loads feed 8 × 16 = 128 FMAs'] },
]

function wrapText(txt: string, n: number): string[] {
  const out: string[] = []
  let cur = ''
  for (const x of txt.split(' ')) {
    if ((cur + ' ' + x).trim().length > n) {
      out.push(cur)
      cur = x
    } else cur = (cur + ' ' + x).trim()
  }
  if (cur) out.push(cur)
  return out
}

export function ZoomFigure() {
  const draw = (sv: SVGSVGElement, f: number) => {
    const L = LEVELS[f]
    const sc = Math.min(360 / L.C, 270 / L.R)
    const pw = (L.C * sc) / L.pc
    const ph = (L.R * sc) / L.pr
    for (let i = 0; i < L.pr; i++)
      for (let j = 0; j < L.pc; j++) {
        const hi = i === 0 && j === 0
        svg.R(sv, hi ? (f === 3 ? 's-heat' : 's-acc') : 's-box', 30 + j * pw, 24 + i * ph, pw - 1.5, ph - 1.5, 2)
        T(sv, 't-xs mid', 30 + j * pw + pw / 2, 24 + i * ph + ph / 2 + 4, L.tag(i, j))
      }
    T(sv, 't-h', 430, 50, L.title)
    const ls: string[] = []
    L.lines.forEach((t) => {
      wrapText(t, 50).forEach((x, k) => ls.push((k ? '   ' : '') + x))
      ls.push('')
    })
    ls.forEach((l, i) => {
      if (l) T(sv, '', 430, 84 + i * 20, l)
    })
    T(sv, 't-s', 30, 320, `region shown: ${L.R} rows × ${L.C} columns of C (to scale within each level)`)
  }
  const text = (f: number) => {
    const L = LEVELS[f]
    return `<b>Level ${f + 1} of 4: ${L.title}.</b> ${L.lines.join('. ')}.`
  }
  return (
    <AnimFig
      steps={3}
      initial={1}
      intervalMs={1800}
      viewBox="0 0 820 330"
      aria="Zoom through the tile hierarchy of the warptiled kernel: a 128 by 128 block tile split into four 64 by 64 warp tiles, a warp tile split into eight 16 by 32 warp sub-tiles, a sub-tile split among 32 threads as a 4 by 8 grid, and each thread owning a 4 by 4 patch."
      controlsLabel="Warptiling zoom animation controls"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>Four zoom levels.</strong> Each frame shows the highlighted region from the frame before, divided among the next level of the hierarchy. Parameters: BM = BN = 128, WM = WN = 64, WMITER = 4, WNITER = 2, TM = TN = 4.
        </>
      }
    />
  )
}

/* ================= producer/consumer stage ring ================= */

type Slot = { st: 'empty' | 'load' | 'full' | 'comp'; k: number; rem: number }
type PipeFrame = { t: number; busy: number; kc: number; cur: number | null; slots: { st: Slot['st']; k: number }[] }

function simPipe(S: number): PipeFrame[] {
  const n = 10
  const tl = 3
  const tc = 2
  const slots: Slot[] = Array.from({ length: S }, () => ({ st: 'empty', k: -1, rem: 0 }))
  let kp = 0
  let kc = 0
  let cur: number | null = null
  let busy = 0
  let t = 0
  const out: PipeFrame[] = []
  const snap = () => out.push({ t, busy, kc, cur, slots: slots.map((q) => ({ st: q.st, k: q.k })) })
  snap()
  while (kc < n && t < 400) {
    t++
    if (kp < n && slots[kp % S].st === 'empty') {
      const q = slots[kp % S]
      q.st = 'load'
      q.k = kp
      q.rem = tl + 1
      kp++
    }
    slots.forEach((q) => {
      if (q.st === 'load') {
        q.rem--
        if (q.rem === 0) q.st = 'full'
      }
    })
    const idx = kc % S
    if (cur === null && slots[idx].st === 'full' && slots[idx].k === kc) {
      slots[idx].st = 'comp'
      slots[idx].rem = tc
      cur = idx
    }
    let fin = false
    if (cur !== null) {
      busy++
      slots[cur].rem--
      if (slots[cur].rem === 0) fin = true
    }
    snap()
    if (fin && cur !== null) {
      slots[cur].st = 'empty'
      slots[cur].k = -1
      cur = null
      kc++
    }
  }
  snap()
  return out
}

export function PipelineRingFigure() {
  const [S, setS] = useState(4)
  const frames = useMemo(() => simPipe(S), [S])
  const draw = (sv: SVGSVGElement, f: number) => {
    const fr = frames[Math.min(f, frames.length - 1)]
    T(sv, 't-b', 30, 26, 'Producer: issues async loads (TMA / cp.async) into free stages')
    T(sv, 't-b', 30, 218, 'Consumer: Tensor Core MMA on the oldest full stage, then frees it')
    const cls = { empty: 's-box', load: 's-heat', full: 's-acc', comp: 's-accf' }
    for (let i = 0; i < S; i++) {
      const q = fr.slots[i]
      const x = 30 + i * 195
      const on = q.st === 'comp'
      svg.R(sv, cls[q.st], x, 62, 175, 90, 4)
      T(sv, (on ? 't-b t-on' : 't-b') + ' mid', x + 87, 96, 'stage ' + i)
      T(sv, (on ? 't-on ' : '') + 'mid', x + 87, 122, q.st === 'empty' ? 'empty' : q.st === 'load' ? 'loading tile ' + q.k : q.st === 'full' ? 'full: tile ' + q.k : 'MMA: tile ' + q.k)
    }
    T(sv, 't-s', 30, 184, fr.cur !== null ? 'consumer: computing tile ' + fr.slots[fr.cur].k : f >= frames.length - 1 ? 'consumer: finished' : 'consumer: idle, waiting for a full stage')
    svg.R(sv, 's-panel', 30, 240, 760, 14, 4)
    if (fr.t) svg.R(sv, 's-accf', 30, 240, (760 * fr.busy) / fr.t, 14, 4)
    T(sv, 't-s', 30, 274, `consumer busy ${fr.busy} of ${fr.t} ticks (${pct(fr.busy, fr.t)}%)`)
  }
  const text = (f: number) => {
    const fr = frames[Math.min(f, frames.length - 1)]
    const last = f >= frames.length - 1
    if (f === 0) return `<b>Start.</b> ${S} stage${S > 1 ? 's' : ''}, 10 tiles to process. A load takes 3 ticks and a compute takes 2, so with enough stages compute-bound steady state is 2 ticks per tile.`
    if (last)
      return `<b>Done in ${fr.t} ticks.</b> Compute needed 20 ticks, so the consumer was busy ${pct(fr.busy, fr.t)}% of the time. ${
        S === 1
          ? 'One stage serializes load then compute, so the Tensor Cores wait during every load.'
          : S === 2
            ? 'Two stages overlap one load with one compute, but a 3-tick load still outlasts a 2-tick compute.'
            : 'Four stages keep loads far enough ahead that the consumer almost never waits.'
      }`
    return `<b>Tick ${fr.t}.</b> ${fr.cur !== null ? 'The consumer is running MMAs on tile ' + fr.slots[fr.cur].k + '.' : 'The consumer is waiting: no stage holds the next tile yet.'} Busy so far: ${fr.busy}/${fr.t} ticks (${pct(fr.busy, fr.t)}%). Tiles finished: ${fr.kc} of 10.`
  }
  return (
    <AnimFig
      steps={frames.length - 1}
      initial={Math.min(8, frames.length - 1)}
      intervalMs={420}
      viewBox="0 0 820 300"
      aria="A producer issues loads of K tiles into a ring of shared-memory stages. A consumer computes on a stage when it is full and frees it. With one stage the consumer idles during each load. With four stages loads run ahead and the consumer stays busy."
      controlsLabel="Stage ring animation controls"
      modes={[
        { value: '1', label: '1 stage' },
        { value: '2', label: '2 stages' },
        { value: '4', label: '4 stages' },
      ]}
      mode={String(S)}
      onMode={(m) => setS(parseInt(m, 10))}
      modeLabel="Number of shared-memory stages"
      modeEffect="refresh"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>Producer and consumer over a ring of stages.</strong> Slot colours: grey empty, magenta being loaded, cyan full and waiting, solid cyan being computed on. Ten K tiles in total. The bar underneath is the consumer's duty cycle so far.
        </>
      }
    />
  )
}

/* ================= Triton program-id grouping ================= */

const NT = 8
const W = 8

function pidOrder(G: number): number[][] {
  const ids: number[][] = Array.from({ length: NT }, () => new Array<number>(NT).fill(0))
  for (let pid = 0; pid < NT * NT; pid++) {
    const inGroup = G * NT
    const gid = Math.floor(pid / inGroup)
    const first = gid * G
    const gsz = Math.min(NT - first, G)
    const pm = first + (pid % gsz)
    const pn = Math.floor((pid % inGroup) / gsz)
    ids[pm][pn] = pid
  }
  return ids
}

function waveStats(ids: number[][], w: number) {
  const rs = new Set<number>()
  const cs = new Set<number>()
  for (let i = 0; i < NT; i++)
    for (let j = 0; j < NT; j++) {
      const p = ids[i][j]
      if (p >= W * w && p < W * w + W) {
        rs.add(i)
        cs.add(j)
      }
    }
  return { r: rs.size, c: cs.size, rs, cs }
}

export function PidFigure() {
  const [G, setG] = useState(4)
  const ids = useMemo(() => pidOrder(G), [G])
  const draw = (sv: SVGSVGElement, f: number) => {
    const s = 40
    const ox = 70
    const oy = 60
    const st = waveStats(ids, f)
    T(sv, 't-s', ox, 34, 'B column-panels (top) and A row-panels (left) read by the wave')
    T(sv, 't-s', 4, oy - 8, 'A rows')
    for (let i = 0; i < NT; i++)
      for (let j = 0; j < NT; j++) {
        const p = ids[i][j]
        svg.R(sv, p < W * f ? 's-done' : p < W * f + W ? 's-heat' : 's-box', ox + j * s, oy + i * s, s - 2, s - 2, 3)
        T(sv, 't-xs mid', ox + j * s + s / 2 - 1, oy + i * s + s / 2 + 3, String(p))
      }
    for (let j = 0; j < NT; j++) svg.R(sv, st.cs.has(j) ? 's-heat' : 's-box', ox + j * s, 40, s - 2, 10, 2)
    for (let i = 0; i < NT; i++) svg.R(sv, st.rs.has(i) ? 's-heat' : 's-box', 52, oy + i * s, 10, s - 2, 2)
    T(sv, 't-h', 430, 90, `Wave ${f + 1} of 8`)
    T(sv, '', 430, 120, `programs ${W * f} to ${W * f + W - 1}`)
    T(sv, '', 430, 144, `A row-panels: ${st.r}   B col-panels: ${st.c}`)
    T(sv, '', 430, 168, `panel reads: ${st.r + st.c} for 8 tiles`)
  }
  const text = (f: number) => {
    const st = waveStats(ids, f)
    let tot = 0
    for (let w = 0; w < 8; w++) {
      const q = waveStats(ids, w)
      tot += q.r + q.c
    }
    return `<b>GROUP_M = ${G}, wave ${f + 1}.</b> The 8 resident programs cover ${st.r} distinct row-panel${st.r > 1 ? 's' : ''} of A and ${st.c} column-panel${st.c > 1 ? 's' : ''} of B, so <span class='hot'>${st.r + st.c} panel reads</span> feed 8 tiles. Averaged over all 8 waves: ${(tot / 8).toFixed(1)} panel reads per wave. Fewer is better, since panels shared within a wave are fetched once and then hit in L2.`
  }
  return (
    <AnimFig
      steps={7}
      initial={0}
      intervalMs={1100}
      viewBox="0 0 820 400"
      aria="An 8 by 8 grid of output tiles with program ids. A wave of 8 programs runs at a time. The panels of A (rows) and B (columns) that the current wave must read are shaded along the grid edges. A compact group of tiles needs fewer distinct panels than a full row of tiles."
      controlsLabel="Program grouping animation controls"
      modes={[
        { value: '1', label: 'GROUP_M = 1 (row-major)' },
        { value: '2', label: '2' },
        { value: '4', label: '4' },
        { value: '8', label: '8' },
      ]}
      mode={String(G)}
      onMode={(m) => setG(parseInt(m, 10))}
      modeLabel="GROUP_M"
      draw={draw}
      text={text}
      caption={
        <>
          <strong>Which tiles run together.</strong> Numbers are program ids. Magenta tiles are the current wave, dark tiles are finished. Bars on the top and left show the B column-panels and A row-panels that wave reads. Fewer shaded panels per wave means more L2 hits.
        </>
      }
    />
  )
}

/* ================= ladder bar chart ================= */

const LADDER: [string, number, number][] = [
  ['K1 Naive', 309.0, 1.3],
  ['K2 Coalescing', 1986.5, 8.5],
  ['K3 Shared-memory tiles', 2980.3, 12.8],
  ['K4 1D blocktiling', 8474.7, 36.5],
  ['K5 2D blocktiling', 15971.7, 68.7],
  ['K6 Vectorized loads', 18237.3, 78.4],
  ['K7 Autotuned', 19721.0, 84.8],
  ['K8 Warptiling', 21779.3, 93.7],
  ['cuBLAS', 23249.6, 100],
]

export function LadderChart() {
  const x0 = 220
  const wmax = 520
  const y0 = 20
  const rh = 40
  const n = LADDER.length
  return (
    <Fig
      caption={
        <>
          <strong>Measured by Simon Boehm on an RTX A6000, FP32.</strong> Bar length is percent of cuBLAS (23249.6 GFLOP/s). Labels give GFLOP/s.
        </>
      }
    >
      <svg
        className="mm-bars"
        viewBox="0 0 800 420"
        role="img"
        aria-label="Horizontal bar chart of measured GFLOP/s as a percent of cuBLAS for each kernel on the ladder, from 1.3 percent for the naive kernel to 93.7 percent for warptiling, with cuBLAS at 100 percent."
      >
        {[0, 1, 2, 3, 4].map((k) => {
          const x = x0 + (wmax * k) / 4
          return (
            <g key={k}>
              <line className="s-grid" x1={x} y1={y0 - 6} x2={x} y2={y0 + rh * n} />
              <text className="t t-s mid" x={x} y={y0 + rh * n + 16}>
                {k * 25}%
              </text>
            </g>
          )
        })}
        <text className="t t-s mid" x={x0 + wmax / 2} y={y0 + rh * n + 36}>
          percent of cuBLAS (23249.6 GFLOP/s)
        </text>
        {LADDER.map((d, i) => {
          const y = y0 + i * rh
          const w = (wmax * d[2]) / 100
          const lab = `${d[1].toFixed(1)} GFLOP/s · ${d[2]}%`
          return (
            <g key={d[0]}>
              <text className="t end" x={x0 - 10} y={y + 22}>
                {d[0]}
              </text>
              <rect className={i === n - 1 ? 'mm-bar mm-top' : 'mm-bar'} x={x0} y={y + 5} width={w} height={24} rx={3} />
              {d[2] > 62 ? (
                <text className="t end" x={x0 + w - 8} y={y + 22}>
                  {lab}
                </text>
              ) : (
                <text className="t" x={x0 + w + 8} y={y + 22}>
                  {lab}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/* ================= tile-size calculator ================= */

function Sel({ label, aria, value, opts, onChange }: { label: string; aria: string; value: number; opts: number[]; onChange: (v: number) => void }) {
  return (
    <label>
      {label}{' '}
      <select aria-label={aria} value={value} onChange={(e) => onChange(parseInt(e.target.value, 10))}>
        {opts.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  )
}

export function TileCalculator() {
  const [bm, setBm] = useState(128)
  const [bn, setBn] = useState(128)
  const [bk, setBk] = useState(16)
  const [tm, setTm] = useState(8)
  const [tn, setTn] = useState(8)
  const N = 4096
  const warn: string[] = []
  const inten = (bm * bn) / (2 * (bm + bn))
  const gb = (4 * Math.pow(N, 3) * (1 / bn + 1 / bm) + 4 * N * N) / 1e9
  const thr = (bm * bn) / (tm * tn)
  const smem = (bm + bn) * bk * 4
  const acc = tm * tn
  const regs = acc + tm + tn
  const ceil = Math.min(38.7, inten * 0.768)
  if (tm > bm || tn > bn || thr < 1 || thr !== Math.floor(thr)) warn.push('thread patch does not fit the block tile')
  else {
    if (thr > 1024) warn.push('over the 1024 threads-per-block limit')
    if (thr < 32) warn.push('fewer than one warp of threads')
    if (smem > 48 * 1024) warn.push('over 48 KiB of static shared memory')
    if (regs > 200) warn.push(`probably too many registers (${regs} for operands and accumulators alone), expect spills`)
  }
  return (
    <Fig
      caption="Global intensity depends only on BM and BN. Threads per block, registers and shared memory depend on all five, and they are what stop you from simply picking the biggest tile. Sizes assume N = 4096 and the A6000 numbers from the table (768 GB/s)."
    >
      <div className="mm-calc">
        <Sel label="BM" aria="Block tile rows BM" value={bm} opts={[1, 8, 16, 32, 64, 128, 256]} onChange={setBm} />
        <Sel label="BN" aria="Block tile columns BN" value={bn} opts={[1, 8, 16, 32, 64, 128, 256]} onChange={setBn} />
        <Sel label="BK" aria="K slice per iteration BK" value={bk} opts={[8, 16, 32]} onChange={setBk} />
        <Sel label="TM" aria="Rows per thread TM" value={tm} opts={[1, 4, 8]} onChange={setTm} />
        <Sel label="TN" aria="Columns per thread TN" value={tn} opts={[1, 4, 8]} onChange={setTn} />
      </div>
      <div className="readout" aria-live="polite">
        Global intensity <b>{inten.toFixed(2)} FLOP/byte</b> (machine balance about 50). Global traffic for N = 4096: <b>{gb.toFixed(1)} GB</b>, at least {((gb / 768) * 1000).toFixed(1)} ms at 768 GB/s. Bandwidth-implied ceiling: <b>{ceil.toFixed(1)} TFLOP/s</b> (capped at 38.7).
        <br />
        Threads per block {thr}, accumulators per thread {acc}, shared memory {(smem / 1024).toFixed(1)} KiB, shared loads per FMA {((tm + tn) / (tm * tn)).toFixed(3)}.
        {warn.length > 0 && (
          <>
            <br />
            <span className="hot">Check: {warn.join('; ')}.</span>
          </>
        )}
      </div>
    </Fig>
  )
}
