import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, norm, useSweep, useUid, type Vec2 } from '../../../../components'
import { angleDeg, dial, dialStep, modelDecrease, modelEllipse } from './m16bMath'

const W = 440
const H = 340
const CX = 220
const CY = 170
const S = 52 // pixels per unit of step
const px = (v: Vec2): [number, number] => [CX + S * v[0], CY - S * v[1]]
const path = (pts: readonly Vec2[]) =>
  pts
    .map((p) => px(p))
    .map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(' ')
const LOG_FROM = -3
const LOG_TO = 3

/** One linearized step in the plane of (delta a, delta b): the damped step at every lambda, and the trust circle it implies. */
export function DampingDial() {
  const uid = useUid()
  const [logL, setLogL] = useState(-1)
  const [kappa, setKappa] = useState(3)
  const anim = useSweep({ from: LOG_FROM, to: LOG_TO, steps: 24, value: logL, setValue: setLogL })
  const m = useMemo(() => dial(kappa), [kappa])
  const lambda = 10 ** logL
  const d = dialStep(m, lambda)
  const curve = useMemo(() => {
    const pts: Vec2[] = []
    for (let i = 0; i <= 60; i++) pts.push(dialStep(m, 10 ** (LOG_FROM + ((LOG_TO - LOG_FROM) * i) / 60)))
    return pts
  }, [m])
  const c0 = useMemo(() => 0.5 * (m.dGN[0] * (m.M[0] * m.dGN[0] + m.M[1] * m.dGN[1]) + m.dGN[1] * (m.M[2] * m.dGN[0] + m.M[3] * m.dGN[1])), [m])
  const levels = [c0, c0 / 4, c0 / 16]
  const neg: Vec2 = [-m.g[0], -m.g[1]]
  const far = (v: Vec2, len: number): Vec2 => [(v[0] / norm(v)) * len, (v[1] / norm(v)) * len]
  const gdEnd = far(neg, 3)
  const o = px([0, 0])
  const p = px(d)
  const gn = px(m.dGN)
  const radius = S * norm(d)
  const toGN = angleDeg(d, m.dGN)
  const toGrad = angleDeg(d, neg)
  const dec = modelDecrease(m, d)
  const best = modelDecrease(m, m.dGN)
  return (
    <Widget title="Damping dial: from the Gauss-Newton step to a short gradient step" id="m16b-dial" ref={anim.ref}>
      <Controls anim={anim} label="Sweep the damping from 0.001 to 1000">
        <Slider label="log10 of damping λ" min={LOG_FROM} max={LOG_TO} step={0.25} value={logL} onChange={setLogL} />
        <Slider label="Singular-value ratio σ1/σ2" min={1} max={4} step={0.25} value={kappa} onChange={setKappa} />
      </Controls>
      <svg
        className="m16b-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`The linearized cost around the current point with the damped step for lambda = ${fmt(lambda, 3)}. The step has length ${fmt(norm(d), 2)}, ${fmt(toGN, 0)} degrees from the Gauss-Newton step and ${fmt(toGrad, 0)} degrees from the negative gradient.`}
      >
        <defs>
          <clipPath id={`${uid}c`}>
            <rect x={4} y={4} width={W - 8} height={H - 8} />
          </clipPath>
        </defs>
        <rect className="m16b-plot" x={4} y={4} width={W - 8} height={H - 8} />
        <g clipPath={`url(#${uid}c)`}>
          {levels.map((c, i) => (
            <polygon key={i} className="m16b-model" points={path(modelEllipse(m, c))} />
          ))}
          <line className="m16b-grad" x1={o[0]} y1={o[1]} x2={px(gdEnd)[0]} y2={px(gdEnd)[1]} />
          <circle className="m16b-trust" cx={o[0]} cy={o[1]} r={radius} />
          <polyline className="m16b-path" points={path(curve)} />
        </g>
        <circle className="m16b-origin" cx={o[0]} cy={o[1]} r={5} />
        <circle className="m16b-gnpt" cx={gn[0]} cy={gn[1]} r={5} />
        <line className="m16b-stepline" x1={o[0]} y1={o[1]} x2={p[0]} y2={p[1]} />
        <circle className="m16b-cur" cx={p[0]} cy={p[1]} r={6} />
        <text className="m16b-lab" x={o[0] + 9} y={o[1] - 8}>
          now
        </text>
        <text className="m16b-lab" x={clamp(gn[0] + 9, 8, W - 40)} y={clamp(gn[1] + 4, 16, H - 8)}>
          GN
        </text>
        <text className="m16b-lab m16b-lab-grad" x={clamp(px(gdEnd)[0] + 4, 8, W - 60)} y={clamp(px(gdEnd)[1], 16, H - 8)}>
          −g
        </text>
      </svg>
      <Readout live>
        <div>
          λ = {fmt(lambda, 3)}, step length ‖δ‖ = {fmt(norm(d), 2)} (the circle)
        </div>
        <div>
          angle to the Gauss-Newton step = {fmt(toGN, 0)}°, angle to the negative gradient = {fmt(toGrad, 0)}°
        </div>
        <div>
          model decrease = {fmt(dec, 3)} of the best possible {fmt(best, 3)}
        </div>
      </Readout>
    </Widget>
  )
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
