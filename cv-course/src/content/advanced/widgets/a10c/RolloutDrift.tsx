import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { simulate, spectralRadius } from './drift'

const W = 480
const OX = 120
const OY = 100
const OR = 70
const PX0 = 44
const PX1 = 468
const PY0 = 222
const PY1 = 340
const EMIN = -3 // log10 of the lowest error drawn
const EMAX = 2
const ty = (e: number) => PY1 - ((Math.log10(Math.max(e, 1e-9)) - EMIN) / (EMAX - EMIN)) * (PY1 - PY0)
const clampY = (y: number) => Math.min(PY1 + 2, Math.max(PY0 - 2, y))

export function RolloutDrift() {
  const [eps, setEps] = useState(0.02)
  const [g, setG] = useState(1.05)
  const [c, setC] = useState(0)
  const [T, setT] = useState(40)
  const [aligned, setAligned] = useState(false)
  const anim = useSweep({ from: 1, to: 100, steps: 99, value: T, setValue: (v) => setT(Math.round(v)) })
  const d = useMemo(() => simulate({ eps, g, c, T: 100, aligned }), [eps, g, c, aligned])
  const t = Math.min(100, Math.max(1, Math.round(T)))
  const rho = spectralRadius(g, c)
  const sx = (i: number) => PX0 + ((PX1 - PX0) * i) / 100
  const path = (arr: number[]) => arr.map((e, i) => `${sx(i).toFixed(1)},${clampY(ty(e)).toFixed(1)}`).join(' ')
  const px = (p: [number, number]) => `${(OX + OR * p[0]).toFixed(1)},${(OY - OR * p[1]).toFixed(1)}`
  const truthPts = d.truth.slice(0, t + 1).map(px).join(' ')
  const predPts = d.pred.slice(0, t + 1).map(px).join(' ')
  const end = d.pred[t]
  const verdict = rho < 0.999 ? 'error saturates' : rho <= 1.001 ? 'error grows linearly' : 'error grows geometrically'
  return (
    <Widget title="Rollout drift" id="rollout-drift">
      <div className="a10c">
        <Controls anim={anim} label="Rollout length controls">
          <Slider label="per-step error" min={0.005} max={0.1} step={0.005} value={eps} onChange={setEps} />
          <Slider label="gain g" min={0.8} max={1.2} step={0.01} value={g} onChange={setG} />
          <Slider label="contraction c (noised history)" min={0} max={0.3} step={0.01} value={c} onChange={setC} />
          <Slider label="rollout steps" min={1} max={100} step={1} value={t} onChange={setT} />
          <Toggle label="worst-case noise (aligned)" checked={aligned} onChange={setAligned} />
        </Controls>
        <svg viewBox={`0 0 ${W} 360`} role="img" aria-label="Top: a true state circling on a ring and the predicted state drifting off it. Bottom: error against rollout step on a log axis, with the geometric bound.">
          <circle className="rd-ring" cx={OX} cy={OY} r={OR} />
          <polyline className="rd-true" points={truthPts} />
          <polyline className="rd-pred" points={predPts} />
          <circle className="rd-dot-true" cx={OX + OR * d.truth[t][0]} cy={OY - OR * d.truth[t][1]} r={4} />
          <circle className="rd-dot-pred" cx={Math.min(OX + 110, Math.max(OX - 110, OX + OR * end[0]))} cy={Math.min(OY + 90, Math.max(OY - 90, OY - OR * end[1]))} r={4} />
          <text className="rd-t" x={250} y={36}>solid: true state</text>
          <text className="rd-t rd-t-heat" x={250} y={56}>dashed: prediction</text>
          <text className="rd-t" x={250} y={76}>the ring has radius 1</text>
          {[-3, -2, -1, 0, 1, 2].map((p) => (
            <g key={p}>
              <line className="rd-grid" x1={PX0} x2={PX1} y1={ty(10 ** p)} y2={ty(10 ** p)} />
              <text className="rd-t" x={PX0 - 4} y={ty(10 ** p) + 4} textAnchor="end">{p === 0 ? '1' : `1e${p}`}</text>
            </g>
          ))}
          <line className="rd-axis" x1={PX0} x2={PX0} y1={PY0} y2={PY1} />
          <polyline className="rd-bound" points={path(d.bound)} />
          <polyline className="rd-err" points={path(d.err)} />
          <line className="rd-now" x1={sx(t)} x2={sx(t)} y1={PY0} y2={PY1} />
          <text className="rd-t" x={PX0} y={PY1 + 16}>0</text>
          <text className="rd-t" x={PX1} y={PY1 + 16} textAnchor="end">100 steps</text>
          <text className="rd-t" x={PX1} y={PY0 + 12} textAnchor="end">grey dashed: bound</text>
        </svg>
        <Readout live>
          step {t}: error = {d.err[t].toFixed(3)}, bound = {d.bound[t].toFixed(3)}
          <br />
          spectral radius = g (1 - c) = {rho.toFixed(3)}: {verdict}
          <br />
          error at step 100 = {d.err[100].toFixed(3)} ({d.err[100] >= 1 ? 'larger than the scene' : 'smaller than the scene'})
        </Readout>
      </div>
    </Widget>
  )
}
