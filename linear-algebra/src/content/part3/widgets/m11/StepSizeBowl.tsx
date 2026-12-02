import { useEffect, useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, useAnimation, type Vec2 } from '../../../../components'
import { HESS, clamp, descent, etaFromShare } from './m11Math'

const N = 30
const W = 400
const K = 105
const CX = 200
const CY = 150
const DEG = Math.PI / 180

const logPos = (v: number, lo: number, hi: number, top: number, bottom: number): number => {
  const l = clamp(Math.log10(Math.max(v, 1e-12)), lo, hi)
  return bottom - ((l - lo) / (hi - lo)) * (bottom - top)
}

/** Gradient descent on f = 1/2 x^T H x with eigenvalues 100 and 1, as a share of the limit 2 / lambda_max. */
export function StepSizeBowl() {
  const [r, setR] = useState(0.6)
  const anim = useAnimation({ steps: N, intervalMs: 160, autoplay: false, hold: 3, onFrame: () => undefined })
  const { refresh } = anim
  useEffect(() => refresh(), [r, refresh])
  const t = anim.t
  const d = useMemo(() => descent(r, N), [r])
  const eta = etaFromShare(r)
  const px = (p: Vec2) => `${(CX + p[0] * K).toFixed(1)},${(CY - p[1] * K).toFixed(1)}`
  const pathPts = d.x.slice(0, t + 1).map(px).join(' ')
  const q1: Vec2 = [Math.cos(HESS.thetaDeg * DEG), Math.sin(HESS.thetaDeg * DEG)]
  const q2: Vec2 = [-q1[1], q1[0]]
  const levels = [0.1, 0.4, 1, 1.6]
  const ring = (c: number): string =>
    Array.from({ length: 73 }, (_, i) => {
      const a = (2 * Math.PI * i) / 72
      const u = Math.sqrt((2 * c) / HESS.l1) * Math.cos(a)
      const v = Math.sqrt(2 * c / HESS.l2) * Math.sin(a)
      return `${i ? 'L' : 'M'}${px([u * q1[0] + v * q2[0], u * q1[1] + v * q2[1]])}`
    }).join('')
  const verdict = Math.abs(d.g1) >= 1 ? 'diverges (|1 − ηλ₁| ≥ 1)' : d.g1 < 0 ? 'converges, but zig-zags across the valley' : 'converges, no zig-zag'

  // lower plot: |y1|, |y2| on a log axis
  const lo = -4
  const hi = 2
  const top = 20
  const bottom = 130
  const gx = (k: number) => 50 + (k / N) * 330
  const line = (idx: 0 | 1) => d.y.slice(0, t + 1).map((p, k) => `${k ? 'L' : 'M'}${gx(k).toFixed(1)},${logPos(Math.abs(p[idx]), lo, hi, top, bottom).toFixed(1)}`).join('')

  return (
    <Widget title="Step size on an elongated bowl" id="m11-step-size" ref={anim.ref}>
      <Controls anim={anim} label="Run gradient descent one step at a time">
        <Slider label="Step size η, as a share of 2/λmax" min={0.05} max={1.2} step={0.05} value={r} onChange={setR} format={(v) => `${fmt(v, 2)} × 2/λmax`} />
      </Controls>
      <svg className="m11-svg m11-svg-wide" viewBox={`0 0 ${W} 300`} role="img" aria-label={`Gradient descent on a bowl with Hessian eigenvalues 100 and 1, step size ${fmt(eta, 4)}, after ${t} steps. The slow eigen-component is multiplied by ${fmt(d.g2, 3)} per step and the fast one by ${fmt(d.g1, 3)}.`}>
        <defs><clipPath id="m11-sb-clip"><rect x={0} y={0} width={W} height={300} /></clipPath></defs>
        <g clipPath="url(#m11-sb-clip)">
          {levels.map((c) => (
            <path key={c} className="m11-level" d={ring(c)} />
          ))}
          <line className="m11-q1" x1={CX - q1[0] * 130} y1={CY + q1[1] * 130} x2={CX + q1[0] * 130} y2={CY - q1[1] * 130} />
          <line className="m11-q2" x1={CX - q2[0] * 140} y1={CY + q2[1] * 140} x2={CX + q2[0] * 140} y2={CY - q2[1] * 140} />
          <polyline className="m11-path" points={pathPts} />
          {d.x.slice(0, t + 1).map((p, k) => (
            <circle key={k} className={k === t ? 'm11-dot-now' : 'm11-dot-path'} cx={CX + p[0] * K} cy={CY - p[1] * K} r={k === t ? 5 : 2.5} />
          ))}
        </g>
        <text className="m11-lab m11-lab-2" x={W - 8} y={28} textAnchor="end">slow: λ = 1</text>
        <text className="m11-lab m11-lab-1" x={8} y={290}>fast: λ = 100</text>
      </svg>
      <svg className="m11-svg m11-svg-wide" viewBox={`0 0 ${W} 160`} role="img" aria-label="Size of the two eigen-components of the position at each step, on a log scale.">
        {[-4, -2, 0, 2].map((e) => (
          <g key={e}>
            <line className="m11-grid" x1={50} y1={logPos(10 ** e, lo, hi, top, bottom)} x2={380} y2={logPos(10 ** e, lo, hi, top, bottom)} />
            <text className="m11-tick" x={44} y={logPos(10 ** e, lo, hi, top, bottom) + 4} textAnchor="end">{`1e${e}`}</text>
          </g>
        ))}
        <path className="m11-curve-1" d={line(0)} />
        <path className="m11-curve-2" d={line(1)} />
        <text className="m11-tick" x={50} y={152}>0</text>
        <text className="m11-tick" x={380} y={152} textAnchor="end">{`step ${N}`}</text>
        <text className="m11-lab m11-lab-1" x={214} y={16}>|y₁| fast</text>
        <text className="m11-lab m11-lab-2" x={300} y={16}>|y₂| slow</text>
      </svg>
      <Readout live>
        <div className="m11-pre">
          {`η = ${fmt(eta, 4)}   (2/λmax = 0.0200)   step ${t} of ${N}\n`}
          {`fast factor 1 − ηλ₁ = ${fmt(d.g1, 3)},  slow factor 1 − ηλ₂ = ${fmt(d.g2, 3)}\n`}
          {`|y₁| = ${fmt(Math.abs(d.y[t][0]), 4)},  |y₂| = ${fmt(Math.abs(d.y[t][1]), 4)},  f = ${fmt(d.f[t], 4)}\n`}
          {verdict}
        </div>
      </Readout>
    </Widget>
  )
}
