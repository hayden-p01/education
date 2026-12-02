import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { G, STEP, makeProblem, side } from './raft'

const CS = 11 // cell size of the flow grid
const OX = 6
const OY = 22
const ARROW = 5 // px per cell of flow

export function RaftIterations() {
  const [iter, setIter] = useState(0)
  const [r, setR] = useState(2)
  const [smooth, setSmooth] = useState(true)
  const [objMag, setObjMag] = useState(3.6)
  const [px, setPx] = useState(4)
  const [py, setPy] = useState(4)
  const anim = useSweep({ from: 0, to: 12, steps: 12, value: iter, setValue: (v) => setIter(Math.round(v)) })
  const problem = useMemo(() => makeProblem(objMag), [objMag])
  const hist = useMemo(() => problem.run(r, smooth, 12), [problem, r, smooth])
  const s = hist[Math.min(12, Math.max(0, iter))]
  const f = s.flow[py * G + px]
  const win = useMemo(() => problem.lookup(px, py, f[0], f[1], r), [problem, px, py, f, r])
  const n = side(r)
  const wmax = Math.max(...win)
  const k = win.indexOf(wmax)
  const best: [number, number] = [f[0] - r + (k % n) * STEP, f[1] - r + Math.floor(k / n) * STEP]
  const t = problem.trueFlow(px, py)
  // EPE curve
  const CX0 = 232
  const CX1 = 430
  const CY0 = 28
  const CY1 = 108
  const emax = Math.max(...hist.map((h) => h.epe), 1)
  const ex = (i: number) => CX0 + ((CX1 - CX0) * i) / 12
  const ey = (e: number) => CY1 - ((CY1 - CY0) * e) / emax
  const MC = Math.min(12, Math.floor(100 / n))
  return (
    <Widget title="RAFT-style iterations (toy)" id="raft-iterations">
      <div className="flw">
        <Controls anim={anim} label="Iteration sweep controls">
          <Slider label="iteration" min={0} max={12} step={1} value={iter} onChange={setIter} />
          <Slider label="lookup radius r" min={1} max={4} step={1} value={r} onChange={setR} unit="cells" />
          <Slider label="object motion" min={1} max={8} step={0.5} value={objMag} onChange={setObjMag} unit="cells" />
          <Toggle label="share flow with confident neighbours" checked={smooth} onChange={setSmooth} />
          <Slider label="inspect cell x" min={0} max={G - 1} step={1} value={px} onChange={setPx} />
          <Slider label="inspect cell y" min={0} max={G - 1} step={1} value={py} onChange={setPy} />
        </Controls>
        <svg viewBox="0 0 440 232" role="img" aria-label="Left: the current flow field on a 16 by 16 grid as arrows, with true flow in grey. Top right: end-point error over iterations. Bottom right: the correlation lookup window of the inspected cell.">
          <text className="flw-t" x={OX} y={16}>flow at iteration {iter}</text>
          <rect className="flw-bg" x={OX} y={OY} width={G * CS} height={G * CS} />
          {Array.from({ length: G * G }, (_, q) => {
            const x = q % G
            const y = Math.floor(q / G)
            const cx = OX + x * CS + CS / 2
            const cy = OY + y * CS + CS / 2
            const tt = problem.trueFlow(x, y)
            const ff = s.flow[q]
            return (
              <g key={q}>
                <line className="flw-gt" x1={cx} y1={cy} x2={cx + tt[0] * ARROW} y2={cy + tt[1] * ARROW} />
                <line className="flw-arrow" x1={cx} y1={cy} x2={cx + ff[0] * ARROW} y2={cy + ff[1] * ARROW} />
              </g>
            )
          })}
          <rect className="flw-qry" x={OX + px * CS} y={OY + py * CS} width={CS} height={CS} />
          <text className="flw-t" x={CX0} y={16}>end-point error (cells)</text>
          <line className="flw-axis" x1={CX0} x2={CX1} y1={CY1} y2={CY1} />
          <line className="flw-axis" x1={CX0} x2={CX0} y1={CY0} y2={CY1} />
          <polyline className="flw-curve" points={hist.map((h, i) => `${ex(i).toFixed(1)},${ey(h.epe).toFixed(1)}`).join(' ')} />
          <circle className="flw-dot" cx={ex(iter)} cy={ey(s.epe)} r={4} />
          <text className="flw-t" x={CX1} y={CY1 + 14} textAnchor="end">12 iterations</text>
          <text className="flw-t" x={CX0 + 4} y={CY0 + 8}>{emax.toFixed(1)}</text>
          <text className="flw-t" x={CX0} y={134}>lookup of cell ({px}, {py})</text>
          <g transform={`translate(${CX0} 142)`}>
            {win.map((c, q) => (
              <rect key={q} className="flw-cell" x={(q % n) * MC} y={Math.floor(q / n) * MC} width={MC - 1} height={MC - 1} style={{ fillOpacity: Math.max(0.04, c) }} />
            ))}
            <rect className="flw-argmax" x={(k % n) * MC} y={Math.floor(k / n) * MC} width={MC - 1} height={MC - 1} />
          </g>
          <text className="flw-t" x={CX0 + n * MC + 8} y={158}>window {n} x {n}</text>
          <text className="flw-t" x={CX0 + n * MC + 8} y={174}>box: best match</text>
        </svg>
        <Readout live>
          iteration {iter}: mean end-point error {s.epe.toFixed(2)} cells (start {hist[0].epe.toFixed(2)})
          <br />
          cell ({px}, {py}): flow ({f[0].toFixed(2)}, {f[1].toFixed(2)}), true ({t[0].toFixed(2)}, {t[1].toFixed(2)}), best match in window ({best[0].toFixed(2)}, {best[1].toFixed(2)})
          <br />
          lookup reach: {r} cells per iteration, correlation entries per cell: {n * n}
        </Readout>
      </div>
    </Widget>
  )
}
