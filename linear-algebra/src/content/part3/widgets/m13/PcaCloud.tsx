import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { center, leftoverAlong, makeCloud, pca2, varianceAlong, varianceCurve } from './m13Math'

const W = 400
const C = W / 2
const K = 34 // px per unit
const N = 120
const clampPx = (v: number) => Math.min(W - 6, Math.max(6, v))
const tx = (v: number) => Math.min(W - 28, Math.max(28, v))
const ty = (v: number) => Math.min(W - 8, Math.max(18, v))
const rad = (d: number) => (d * Math.PI) / 180

/** A tilted Gaussian cloud, a line through its center at a chosen angle, the shadows of every point on it, and the variance curve. */
export function PcaCloud() {
  const [s1, setS1] = useState(2)
  const [s2, setS2] = useState(0.7)
  const [tilt, setTilt] = useState(30)
  const [theta, setTheta] = useState(0)
  const [snap, setSnap] = useState(false)
  const [shadows, setShadows] = useState(true)
  const anim = useSweep({ from: 0, to: 175, steps: 35, value: theta, setValue: setTheta })

  const pts = useMemo(() => center(makeCloud(N, s1, s2, tilt)), [s1, s2, tilt])
  const p = useMemo(() => pca2(pts), [pts])
  const curve = useMemo(() => varianceCurve(pts, 5), [pts])
  const ang = snap ? p.angleDeg : theta
  const varLine = varianceAlong(pts, ang)
  const left = leftoverAlong(pts, ang)
  const share = p.total > 0 ? varLine / p.total : 1
  const c = Math.cos(rad(ang))
  const s = Math.sin(rad(ang))
  const X = (x: number) => C + x * K
  const Y = (y: number) => C - y * K
  const L = 7.5
  const maxV = Math.max(...curve, 1e-9)
  const PW = 400
  const PH = 120
  const px = (a: number) => 30 + (a / 180) * (PW - 50)
  const py = (v: number) => PH - 26 - (v / maxV) * (PH - 46)
  const curvePath = curve.map((v, i) => `${i ? 'L' : 'M'}${px(i * 5).toFixed(1)},${py(v).toFixed(1)}`).join('')

  return (
    <Widget title="A line through a cloud" id="m13-cloud" ref={anim.ref}>
      <Controls anim={anim} label="Spin the line">
        <Slider label="Line angle" min={0} max={175} step={5} value={theta} onChange={setTheta} unit="deg" />
        <Toggle label="Snap to the best line (PC1)" checked={snap} onChange={setSnap} />
        <Toggle label="Show shadows" checked={shadows} onChange={setShadows} />
      </Controls>
      <div className="m13-sliders">
        <Slider label="Long spread" min={0.8} max={2.2} step={0.1} value={s1} onChange={setS1} />
        <Slider label="Short spread" min={0.2} max={1.6} step={0.1} value={s2} onChange={setS2} />
        <Slider label="Cloud tilt" min={0} max={170} step={10} value={tilt} onChange={setTilt} unit="deg" />
      </div>
      <svg
        className="m13-svg"
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={`A cloud of ${N} points with top variance ${fmt(p.l1)} along ${fmt(p.angleDeg, 0)} degrees and ${fmt(p.l2)} across it. A line at ${fmt(ang, 0)} degrees carries shadow variance ${fmt(varLine)}, which is ${fmt(share * 100, 0)} percent of the total.`}
      >
        <line className="m13-axis" x1={0} y1={C} x2={W} y2={C} />
        <line className="m13-axis" x1={C} y1={0} x2={C} y2={W} />
        {shadows &&
          pts.map((q, i) => {
            const t = q[0] * c + q[1] * s
            return <line key={i} className="m13-resid" x1={clampPx(X(q[0]))} y1={clampPx(Y(q[1]))} x2={clampPx(X(t * c))} y2={clampPx(Y(t * s))} />
          })}
        <line className="m13-pc2" x1={X(-L * p.u2[0])} y1={Y(-L * p.u2[1])} x2={X(L * p.u2[0])} y2={Y(L * p.u2[1])} />
        <line className="m13-pc1" x1={X(-L * p.u1[0])} y1={Y(-L * p.u1[1])} x2={X(L * p.u1[0])} y2={Y(L * p.u1[1])} />
        <line className="m13-line" x1={X(-L * c)} y1={Y(-L * s)} x2={X(L * c)} y2={Y(L * s)} />
        {pts.map((q, i) => (
          <circle key={i} className="m13-pt" cx={clampPx(X(q[0]))} cy={clampPx(Y(q[1]))} r={2.6} />
        ))}
        {shadows &&
          pts.map((q, i) => {
            const t = q[0] * c + q[1] * s
            return <circle key={`s${i}`} className="m13-shadow" cx={clampPx(X(t * c))} cy={clampPx(Y(t * s))} r={2.2} />
          })}
        <text className="m13-lab m13-lab-pc" x={tx(X(5.2 * p.u1[0]) + 4)} y={ty(Y(5.2 * p.u1[1]) - 6)} textAnchor="middle">
          PC1
        </text>
        <text className="m13-lab m13-lab-pc" x={tx(X(3.4 * p.u2[0]) + 4)} y={ty(Y(3.4 * p.u2[1]) - 6)} textAnchor="middle">
          PC2
        </text>
      </svg>
      <svg className="m13-svg m13-plot" viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label="Variance of the shadows against the angle of the line, from 0 to 180 degrees. It peaks at the angle of PC1 and bottoms out 90 degrees away.">
        <line className="m13-axis" x1={30} y1={PH - 26} x2={PW - 20} y2={PH - 26} />
        <path className="m13-curve" d={curvePath} />
        <line className="m13-pc1" x1={px(p.angleDeg)} y1={8} x2={px(p.angleDeg)} y2={PH - 26} />
        <line className="m13-marker" x1={px(ang)} y1={8} x2={px(ang)} y2={PH - 26} />
        <circle className="m13-dot" cx={px(ang)} cy={py(varLine)} r={5} />
        {[0, 90, 180].map((a) => (
          <text key={a} className="m13-tick" x={px(a)} y={PH - 8} textAnchor="middle">
            {a}°
          </text>
        ))}
        <text className="m13-tick" x={34} y={20}>
          variance
        </text>
      </svg>
      <Readout live>
        <div className="m13-pre">
          {`line at ${fmt(ang, 0)}°: shadow variance ${fmt(varLine)}\n`}
          {`λ1 = ${fmt(p.l1)} at ${fmt(p.angleDeg, 0)}°,  λ2 = ${fmt(p.l2)}\n`}
          {`variance kept ${fmt(share * 100, 0)}%,  shadow + leftover = ${fmt(varLine)} + ${fmt(left)} = ${fmt(varLine + left)}\n`}
          {`1D reconstruction error = leftover / total = ${fmt((p.total > 0 ? left / p.total : 0) * 100, 0)}%`}
        </div>
      </Readout>
    </Widget>
  )
}
