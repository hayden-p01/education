import { useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { reference, renderRay, transmittanceCurve, field } from './volume'

const X0 = 40
const X1 = 470
const px = (s: number) => X0 + (X1 - X0) * s
const P1 = { y0: 14, h: 70 } // density
const P2 = { y0: 112, h: 56 } // transmittance
const P3 = { y0: 196, h: 56 } // weights
const SMAX = 14

export function RayWidget() {
  const [m, setM] = useState(0.4)
  const [w, setW] = useState(0.06)
  const [peak, setPeak] = useState(8)
  const [n, setN] = useState(8)
  const [jitter, setJitter] = useState(false)
  const anim = useSweep({ from: 2, to: 64, steps: 31, value: n, setValue: (v) => setN(Math.round(v)) })
  const p = { m, w, peak }
  const r = renderRay({ ...p, n, jitter, seed: 5 })
  const ref = reference(p)
  const curve = transmittanceCurve(p)
  const dens: string[] = []
  for (let i = 0; i <= 160; i++) {
    const s = i / 160
    dens.push(`${px(s).toFixed(1)},${(P1.y0 + P1.h - (P1.h * Math.min(field(s, p).sigma, SMAX)) / SMAX).toFixed(1)}`)
  }
  const tcurve = curve.map((c) => `${px(c.s).toFixed(1)},${(P2.y0 + P2.h - P2.h * c.T).toFixed(1)}`).join(' ')
  const wmax = Math.max(0.2, ...r.w)
  const barW = Math.max(1.5, (X1 - X0) / n - 1.5)
  const err = Math.abs(r.C - ref)
  return (
    <Widget title="One ray, step by step" id="ray-widget">
      <Controls anim={anim} label="Sample count sweep">
        <Slider label="samples N" min={2} max={64} step={1} value={n} onChange={setN} />
        <Slider label="front bump position" min={0.1} max={0.7} step={0.02} value={m} onChange={setM} />
        <Slider label="front bump width" min={0.01} max={0.15} step={0.01} value={w} onChange={setW} />
        <Slider label="front bump density" min={1} max={14} step={1} value={peak} onChange={setPeak} />
        <Toggle label="jitter samples" checked={jitter} onChange={setJitter} />
      </Controls>
      <svg viewBox="0 0 480 290" role="img" aria-label="Along one ray: the density with the sample positions, the transmittance, and the weight of each sample">
        {[P1, P2, P3].map((q, i) => (
          <g key={i}>
            <line className="w-axis" x1={X0} x2={X1} y1={q.y0 + q.h} y2={q.y0 + q.h} />
            <line className="w-axis" x1={X0} x2={X0} y1={q.y0} y2={q.y0 + q.h} />
          </g>
        ))}
        <polyline className="w-chain" points={dens.join(' ')} />
        {r.s.map((s, i) => (
          <line key={i} className="w-grid" x1={px(s)} x2={px(s)} y1={P1.y0} y2={P3.y0 + P3.h} />
        ))}
        {r.s.map((s, i) => (
          <circle key={i} className="w-dot" cx={px(s)} cy={P1.y0 + P1.h - (P1.h * Math.min(r.sigma[i], SMAX)) / SMAX} r={n > 40 ? 1.8 : 3} />
        ))}
        <polyline className="w-anchor" points={tcurve} />
        {r.T.map((t, i) => (
          <circle key={i} className="w-dot" cx={px(r.s[i])} cy={P2.y0 + P2.h - P2.h * t} r={n > 40 ? 1.8 : 3} />
        ))}
        {r.w.map((v, i) => (
          <rect key={i} className="w-bar" x={px(r.s[i]) - barW / 2} y={P3.y0 + P3.h - (P3.h * v) / wmax} width={barW} height={(P3.h * v) / wmax} opacity={0.5 + 0.5 * r.color[i]} />
        ))}
        <text className="wt-b" x={X0 + 4} y={P1.y0 + 10}>density</text>
        <text className="wt-b" x={X0 + 4} y={P2.y0 + 10}>transmittance T</text>
        <text className="wt-b" x={X0 + 4} y={P3.y0 + 10}>weights T alpha (bar darkness = brightness)</text>
        <text className="wt" x={X0} y={P3.y0 + P3.h + 16}>ray start</text>
        <text className="wt" x={X1} y={P3.y0 + P3.h + 16} textAnchor="end">ray end</text>
        <text className="wt" x={4} y={P1.y0 + P1.h}>0</text>
        <text className="wt" x={4} y={P2.y0 + 10}>1</text>
        <rect className="w-box" x={X0} y={262} width={X1 - X0} height={18} />
        <rect className="w-bar" x={X0} y={262} width={(X1 - X0) * r.C} height={9} />
        <rect className="w-bar3" x={X0} y={271} width={(X1 - X0) * ref} height={9} />
        <text className="wt" x={X0 + 4} y={259}>brightness C: cyan = N samples, green = 2000-sample reference</text>
      </svg>
      <Readout live>
        C = {r.C.toFixed(4)} with N = {n}{jitter ? ' (jittered)' : ''}, reference {ref.toFixed(4)}, error {err.toFixed(4)}
        <br />
        sum of weights = {r.w.reduce((a, b) => a + b, 0).toFixed(4)} = 1 - T_(N+1) = {(1 - r.Tend).toFixed(4)}
      </Readout>
    </Widget>
  )
}
