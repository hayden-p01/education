import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { LS_M, lsData, sketchSolve, type SketchKind } from './sketch'

const S_GRID = [3, 4, 6, 8, 12, 16, 24, 32, 48, 96]
const TRIALS = 10
const W = 460
const H1 = 210
const H2 = 170

export function SketchLS() {
  const [si, setSi] = useState(3)
  const [kind, setKind] = useState<SketchKind>('gaussian')
  const [draw, setDraw] = useState(1)
  const data = useMemo(() => lsData(), [])
  const anim = useSweep({ from: 0, to: S_GRID.length - 1, steps: S_GRID.length - 1, value: si, setValue: setSi })
  const i = Math.round(si)
  const s = S_GRID[i]
  const curve = useMemo(() => S_GRID.map((ss) => Array.from({ length: TRIALS }, (_, t) => sketchSolve(data, ss, kind, t + 1).ratio)), [data, kind])
  const shown = useMemo(() => sketchSolve(data, s, kind, draw), [data, s, kind, draw])
  const sub = useMemo(() => Array.from({ length: 200 }, (_, j) => j * 10), [])
  const X = (x: number) => 20 + ((x + 1) / 2) * (W - 40)
  const Y = (y: number) => H1 - 24 - ((y + 3) / 7) * (H1 - 40)
  const line = (c: [number, number]) => `M${X(-1)},${Y(c[0] - c[1])} L${X(1)},${Y(c[0] + c[1])}`
  // residual-ratio panel: log x axis in s, log y axis from 1 to 1.6
  const xs = (ss: number) => 44 + ((Math.log(ss) - Math.log(3)) / (Math.log(96) - Math.log(3))) * (W - 60)
  const ys = (r: number) => H2 - 34 - ((Math.log(Math.min(1.6, Math.max(1, r))) / Math.log(1.6)) * (H2 - 50))
  const med = curve.map((c) => c.slice().sort((a, b) => a - b)[Math.floor(c.length / 2)])
  return (
    <Widget title="Sketched versus exact least squares" id="a4-sketch-ls">
      <Controls anim={anim}>
        <Slider label="sketch size s" min={0} max={S_GRID.length - 1} step={1} value={i} onChange={setSi} format={(v) => String(S_GRID[Math.round(v)])} />
        <Select label="sketch" value={kind} options={[{ value: 'gaussian', label: 'dense Gaussian' }, { value: 'sparse', label: 'sparse (CountSketch)' }]} onChange={(v) => setKind(v as SketchKind)} />
        <Slider label="random draw" min={1} max={10} step={1} value={draw} onChange={setDraw} />
      </Controls>
      <svg className="a4-svg" viewBox={`0 0 ${W} ${H1}`} role="img" aria-label={`A line fitted to 2000 noisy points, exactly (intercept ${fmt(data.exact[0])}, slope ${fmt(data.exact[1])}) and from a sketch of ${s} rows (intercept ${fmt(shown.c[0])}, slope ${fmt(shown.c[1])}).`}>
        <line className="a4-grid" x1={X(-1)} x2={X(1)} y1={Y(0)} y2={Y(0)} />
        {sub.map((j) => (
          <circle key={j} className="a4-pt-data" cx={X(data.x[j])} cy={Y(data.b[j])} r={2} />
        ))}
        <path className="a4-line-exact" d={line(data.exact)} fill="none" />
        <path className="a4-line-sk" d={line(shown.c)} fill="none" />
        <text className="a4-lab-ex" x={24} y={20}>exact fit</text>
        <text className="a4-lab-sk" x={110} y={20}>sketched fit</text>
      </svg>
      <svg className="a4-svg" viewBox={`0 0 ${W} ${H2 + 5}`} role="img" aria-label="Residual ratio of the sketched fit to the exact fit against the sketch size, for ten random sketches at each size.">
        {[1, 1.1, 1.2, 1.4].map((v) => (
          <g key={v}>
            <line className={v === 1 ? 'a4-ref' : 'a4-grid'} x1={44} x2={W - 16} y1={ys(v)} y2={ys(v)} />
            <text className="a4-tick" x={38} y={ys(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <line className="a4-now" x1={xs(s)} x2={xs(s)} y1={12} y2={H2 - 34} />
        {curve.map((c, j) => c.map((r, t) => <circle key={`${j}-${t}`} className={j === i ? 'a4-dot-now' : 'a4-dot'} cx={xs(S_GRID[j]) + ((t % 5) - 2) * 1.5} cy={ys(r)} r={2.6} />))}
        {med.map((m, j) => (
          <line key={j} className="a4-med" x1={xs(S_GRID[j]) - 5} x2={xs(S_GRID[j]) + 5} y1={ys(m)} y2={ys(m)} />
        ))}
        {[3, 6, 12, 24, 48, 96].map((v) => (
          <text key={v} className="a4-tick" x={xs(v)} y={H2 - 18} textAnchor="middle">{v}</text>
        ))}
        <text className="a4-ttl" x={W / 2} y={H2 - 2} textAnchor="middle">sketch size s (rows)</text>
      </svg>
      <Readout live>
        <div>
          A is {LS_M} × 2 (columns 1 and x); the sketch keeps s = {s} rows
        </div>
        <div>
          exact: intercept {fmt(data.exact[0])}, slope {fmt(data.exact[1])}. sketched: intercept {fmt(shown.c[0])}, slope {fmt(shown.c[1])}
        </div>
        <div>
          residual ratio ‖Ax̂ − b‖ / ‖Ax* − b‖ = {fmt(shown.ratio)} for this draw; median over {TRIALS} draws = {fmt(med[i])}
        </div>
      </Readout>
    </Widget>
  )
}
