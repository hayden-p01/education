import { useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { bcBound, costCurve, daggerBound, persistAfter } from './bc'
import '../../styles/a10e.css'

const W = 480
const H = 230
const X0 = 40
const X1 = 470
const YT = 12
const YB = 190
const TMAX = 100
const px = (t: number) => X0 + ((X1 - X0) * t) / TMAX
const py = (c: number) => YB - ((YB - YT) * Math.min(TMAX, c)) / TMAX

export function CompoundingError() {
  const [T, setT] = useState(50)
  const [eps, setEps] = useState(0.01)
  const [n, setN] = useState(2)
  const anim = useSweep({ from: 10, to: 100, steps: 18, value: T, setValue: setT })
  const bc = costCurve(TMAX, eps, 1)
  const dag = costCurve(TMAX, eps, persistAfter(n))
  const line = (c: number[]) => c.map((v, i) => `${px(i + 1).toFixed(1)},${py(v).toFixed(1)}`).join(' ')
  const bound = (f: (t: number, e: number) => number) =>
    Array.from({ length: TMAX }, (_, i) => `${px(i + 1).toFixed(1)},${py(f(i + 1, eps)).toFixed(1)}`).join(' ')
  const cBC = bc[T - 1]
  const cDag = dag[T - 1]
  const vac = bcBound(T, eps) >= T
  return (
    <Widget title="Compounding error: behavior cloning versus DAgger" id="compounding-error">
      <div className="a10e">
        <Controls anim={anim} label="Horizon sweep controls">
          <Slider label="horizon T" min={10} max={100} step={5} value={T} onChange={setT} unit="steps" />
          <Slider label="error per step" min={0.001} max={0.05} step={0.001} value={eps} onChange={setEps} />
          <Slider label="DAgger rounds" min={0} max={8} step={1} value={n} onChange={setN} />
        </Controls>
        <svg className="e-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Expected cost against horizon for behavior cloning and DAgger, with the quadratic and linear bounds">
          <line className="e-axis" x1={X0} x2={X0} y1={YT} y2={YB} />
          <line className="e-axis" x1={X0} x2={X1} y1={YB} y2={YB} />
          <polyline className="e-bound" points={bound((t, e) => bcBound(t, e))} />
          <polyline className="e-bound" points={bound((t, e) => daggerBound(t, e))} />
          <polyline className="e-bc" points={line(bc)} />
          <polyline className="e-dag" points={line(dag)} />
          <line className="e-mark" x1={px(T)} x2={px(T)} y1={YT} y2={YB} />
          <text className="e-t" x={X0 - 4} y={YT + 8} textAnchor="end">{TMAX}</text>
          <text className="e-t" x={X0 - 4} y={YB} textAnchor="end">0</text>
          <text className="e-t" x={X1} y={YB + 16} textAnchor="end">horizon T</text>
          <text className="e-t" x={X0 + 6} y={YT + 10}>cost</text>
          <text className="e-t" x={px(TMAX * 0.62)} y={py(TMAX * 0.62) + 12}>BC</text>
          <text className="e-t" x={px(TMAX * 0.7)} y={YB - 8}>DAgger</text>
          <rect x={X0} y={YB + 26} width={18} height={4} className="e-bc" />
          <text className="e-t" x={X0 + 24} y={YB + 32}>BC</text>
          <rect x={X0 + 60} y={YB + 26} width={18} height={4} className="e-dag" />
          <text className="e-t" x={X0 + 84} y={YB + 32}>DAgger</text>
          <rect x={X0 + 150} y={YB + 26} width={18} height={4} className="e-bound" />
          <text className="e-t" x={X0 + 174} y={YB + 32}>bounds</text>
        </svg>
        <p className="e-cap">
          Cost is the expected number of steps spent off the expert's track. Solid: exact value in the toy model. Dashed: the bounds T squared times error (steep) and T times error (shallow). Each DAgger round teaches the policy to recover from more of its own mistakes.
        </p>
        <Readout live>
          T = {T}, error = {eps.toFixed(3)}, DAgger rounds = {n}
          <br />
          BC cost = {cBC.toFixed(1)} (bound {bcBound(T, eps).toFixed(1)}); DAgger cost = {cDag.toFixed(1)} (bound {daggerBound(T, eps).toFixed(1)})
          <br />
          <span className={vac ? 'e-bad' : undefined}>{vac ? 'BC bound is vacuous: it is at least T, the largest possible cost' : 'BC bound is below T, so it says something'}</span>
        </Readout>
      </div>
    </Widget>
  )
}
