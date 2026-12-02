import { useEffect, useMemo, useState } from 'react'
import { Controls, Readout, Select, Widget, gaussian, rng, useAnimation } from '../../../../components'
import { Exp, apply3, fit, type V3 } from './so3'
import { project } from './view3d'

const W = 440
const H = 330
const ITERS = 7

type Rule = 'exp' | 'add'

function scene() {
  const r = rng(7)
  const P: V3[] = Array.from({ length: 9 }, () => [gaussian(r) * 0.55, gaussian(r) * 0.55, gaussian(r) * 0.55])
  const Rtrue = Exp([0.9, -0.6, 1.2])
  const Q: V3[] = P.map((p) => {
    const q = apply3(Rtrue, p)
    return [q[0] + gaussian(r) * 0.02, q[1] + gaussian(r) * 0.02, q[2] + gaussian(r) * 0.02]
  })
  return { P, Q, Rtrue }
}
const lg = (x: number) => Math.log10(Math.max(x, 1e-17))

export function ManifoldFit() {
  const [rule, setRule] = useState<Rule>('exp')
  const sc = useMemo(() => scene(), [])
  const traces = useMemo(() => {
    const R0 = Exp([0, 0, 0])
    return { exp: fit(R0, sc.P, sc.Q, sc.Rtrue, ITERS, 'exp'), add: fit(R0, sc.P, sc.Q, sc.Rtrue, ITERS, 'add') }
  }, [sc])
  const anim = useAnimation({ steps: ITERS, intervalMs: 900, initial: 0, autoplay: false, onFrame: () => undefined })
  const { refresh } = anim
  useEffect(() => refresh(), [rule, refresh])
  const tr = traces[rule]
  const k = anim.t
  const R = tr.R[k]
  const SX = (v: V3) => project(v, 220, 108, 78)
  const strip = { x0: 52, x1: 420, y0: 300, y1: 232 }
  const gx = (i: number) => strip.x0 + ((strip.x1 - strip.x0) * i) / ITERS
  const gy = (v: number) => strip.y0 - ((strip.y0 - strip.y1) * (Math.max(-16, Math.min(1, v)) + 16)) / 17
  const line = (arr: number[]) => arr.map((v, i) => `${gx(i).toFixed(1)},${gy(lg(v)).toFixed(1)}`).join(' ')
  return (
    <Widget title="Rotation fitting on the manifold" id="a6-fit">
      <Controls anim={anim}>
        <Select
          label="Update rule"
          value={rule}
          options={[
            { value: 'exp', label: 'R ← R Exp(δ)' },
            { value: 'add', label: 'R ← R + R[δ]ₓ (additive)' },
          ]}
          onChange={setRule}
        />
      </Controls>
      <svg className="a6-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Gauss-Newton rotation fit, iteration ${k} of ${ITERS}. Rotation error ${(tr.angErr[k] * 180 / Math.PI).toFixed(2)} degrees.`}>
        {sc.P.map((p, i) => {
          const a = SX(apply3(R, p))
          const b = SX(sc.Q[i])
          return <line key={i} className="a6-resid" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        })}
        {sc.Q.map((q, i) => {
          const b = SX(q)
          return <circle key={i} className="a6-pt-target" cx={b[0]} cy={b[1]} r={5.5} />
        })}
        {sc.P.map((p, i) => {
          const a = SX(apply3(R, p))
          return <circle key={i} className="a6-pt-cur" cx={a[0]} cy={a[1]} r={4} />
        })}
        <text className="t t-s a6-lab-mean" x={12} y={20}>
          rings: target Q
        </text>
        <text className="t t-s a6-lab-prod" x={12} y={40}>
          dots: R p
        </text>
        {[-16, -8, 0].map((v) => (
          <g key={v}>
            <line className="a6-grid" x1={strip.x0} x2={strip.x1} y1={gy(v)} y2={gy(v)} />
            <text className="t t-s a6-tick" x={strip.x0 - 6} y={gy(v) + 4} textAnchor="end">
              1e{v}
            </text>
          </g>
        ))}
        <polyline className="a6-curve" points={line(tr.cost)} />
        <polyline className="a6-curve a6-curve2" points={line(tr.orth)} />
        <line className="a6-mark" x1={gx(k)} x2={gx(k)} y1={strip.y1} y2={strip.y0} />
        <text className="t t-s a6-lab-mean" x={strip.x0 + 6} y={strip.y1 - 6}>
          cost
        </text>
        <text className="t t-s a6-lab-prod" x={strip.x0 + 56} y={strip.y1 - 6}>
          ‖RᵀR−I‖
        </text>
        <text className="t t-s a6-tick" x={strip.x1} y={strip.y0 + 22} textAnchor="end">
          iteration {k}
        </text>
      </svg>
      <Readout live>
        <div>
          iteration {k}: cost {tr.cost[k].toExponential(2)}, rotation error {((tr.angErr[k] * 180) / Math.PI).toFixed(3)}°
        </div>
        <div>
          orthogonality error ‖RᵀR − I‖ = {tr.orth[k].toExponential(1)} {tr.orth[k] > 1e-6 ? '(R has left SO(3))' : '(R is on SO(3))'}
        </div>
        <div>unknowns: 3 per step. J has shape ({3 * sc.P.length}, 3) for {sc.P.length} points.</div>
      </Readout>
    </Widget>
  )
}
