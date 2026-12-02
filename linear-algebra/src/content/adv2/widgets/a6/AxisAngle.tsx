import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { useState } from 'react'
import { Exp, Log, apply3, cross3, hat, norm3, orthErr, type V3 } from './so3'
import { project } from './view3d'

const W = 440
const H = 270
const CX = 220
const CY = 140
const K = 92
const D2R = Math.PI / 180
const f = (x: number) => (Math.abs(x) < 5e-4 ? '0.000' : x.toFixed(3))

export function AxisAngle() {
  const [az, setAz] = useState(40)
  const [el, setEl] = useState(35)
  const [deg, setDeg] = useState(70)
  const anim = useSweep({ from: 0, to: 360, steps: 36, value: deg, setValue: setDeg })

  const n: V3 = [Math.cos(el * D2R) * Math.cos(az * D2R), Math.cos(el * D2R) * Math.sin(az * D2R), Math.sin(el * D2R)]
  const th = deg * D2R
  const w: V3 = [n[0] * th, n[1] * th, n[2] * th]
  const R = Exp(w)
  const back = Log(R)
  const err = norm3([back[0] - w[0], back[1] - w[1], back[2] - w[2]])
  const wrapped = deg > 180

  const P = (v: V3) => project(v, CX, CY, K)
  const pt = (v: V3) => P(v).map((x) => x.toFixed(1)).join(',')
  const o = P([0, 0, 0])
  // arc of the angle: a vector perpendicular to n swept by theta about n
  const seed: V3 = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]
  const pp = cross3(n, seed)
  const u: V3 = [pp[0] / norm3(pp), pp[1] / norm3(pp), pp[2] / norm3(pp)]
  const arc: string[] = []
  const steps = Math.max(2, Math.round(deg / 5))
  for (let i = 0; i <= steps; i++) {
    const v = apply3(Exp([n[0] * ((th * i) / steps), n[1] * ((th * i) / steps), n[2] * ((th * i) / steps)]), u)
    arc.push(pt([v[0] * 0.55, v[1] * 0.55, v[2] * 0.55]))
  }
  const axes: { c: string; e: V3; label: string }[] = [
    { c: 'a6-ax-x', e: [1, 0, 0], label: 'x' },
    { c: 'a6-ax-y', e: [0, 1, 0], label: 'y' },
    { c: 'a6-ax-z', e: [0, 0, 1], label: 'z' },
  ]
  const hm = hat(w)
  const rows = [0, 1, 2].map((r) => `[${[0, 1, 2].map((c) => f(hm[3 * r + c]).padStart(7)).join(' ')} ]`)
  return (
    <Widget title="Axis-angle explorer: ω, [ω]ₓ and Exp(ω)" id="a6-axis">
      <Controls anim={anim}>
        <Slider label="axis azimuth" min={0} max={360} step={5} value={az} onChange={setAz} unit="°" />
        <Slider label="axis elevation" min={-90} max={90} step={5} value={el} onChange={setEl} unit="°" />
        <Slider label="angle θ" min={0} max={360} step={5} value={deg} onChange={setDeg} unit="°" />
      </Controls>
      <svg className="a6-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Rotation frame obtained by turning the axes ${deg} degrees about the axis at azimuth ${az} and elevation ${el}.`}>
        {axes.map((a) => (
          <line key={a.label} className="a6-ghost" x1={o[0]} y1={o[1]} x2={P(a.e)[0]} y2={P(a.e)[1]} />
        ))}
        <line className="a6-axisline" x1={P([-n[0] * 1.15, -n[1] * 1.15, -n[2] * 1.15])[0]} y1={P([-n[0] * 1.15, -n[1] * 1.15, -n[2] * 1.15])[1]} x2={P([n[0] * 1.15, n[1] * 1.15, n[2] * 1.15])[0]} y2={P([n[0] * 1.15, n[1] * 1.15, n[2] * 1.15])[1]} />
        <polyline className="a6-arc" points={arc.join(' ')} />
        {axes.map((a) => {
          const v = apply3(R, a.e)
          const q = P(v)
          return (
            <g key={a.label}>
              <line className={`a6-frame ${a.c}`} x1={o[0]} y1={o[1]} x2={q[0]} y2={q[1]} />
              <text className="t t-b a6-lab" x={Math.min(W - 12, Math.max(12, q[0] + (q[0] - o[0]) * 0.1))} y={Math.min(H - 6, Math.max(16, q[1] + (q[1] - o[1]) * 0.1))} textAnchor="middle">
                {a.label}′
              </text>
            </g>
          )
        })}
        <text className="t t-s a6-lab-prod" x={12} y={20}>
          dashed: original axes
        </text>
        <text className="t t-s a6-lab-axis" x={12} y={40}>
          straight line: the axis n
        </text>
      </svg>
      <Readout live>
        <pre className="a6-pre">{`ω = θn = (${f(w[0])}, ${f(w[1])}, ${f(w[2])})\nθ = ${deg}°\n[ω]ₓ =\n${rows.join('\n')}\n‖ExpᵀExp − I‖ = ${orthErr(R).toExponential(1)}\nLog(Exp(ω)) = (${f(back[0])}, ${f(back[1])}, ${f(back[2])})\nround-trip error ${err.toExponential(1)}`}</pre>
        {wrapped && <div>θ is above 180°: Log returns the same rotation as a turn of {(360 - deg).toFixed(0)}° about −n, so the round trip changes ω.</div>}
      </Readout>
    </Widget>
  )
}
