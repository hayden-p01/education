import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { fitNull, normAh, nullPoints } from './m12bMath'

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

const PW = 480
const PH = 270
const OX = 240
const OY = 135
const KP = 62 // px per unit

/** Homogeneous least squares in 2D: 14 points near a line through the origin, a unit vector h swept around, and |Ah| plotted against its angle. */
export function NullVector() {
  const [noise, setNoise] = useState(0.15)
  const [theta, setTheta] = useState(20)
  const [showSvd, setShowSvd] = useState(false)
  const anim = useSweep({ from: 0, to: 180, steps: 18, value: theta, setValue: (v) => setTheta(Math.round(v)) })
  const pts = useMemo(() => nullPoints(noise), [noise])
  const fit = useMemo(() => fitNull(pts), [pts])
  const t = rad(theta)
  const h: [number, number] = [Math.cos(t), Math.sin(t)]
  const cur = normAh(pts, t)
  const sx = (x: number) => OX + x * KP
  const sy = (y: number) => OY - y * KP
  const lineEnds = (a: number): [number, number, number, number] => {
    // the line through the origin perpendicular to h(a): direction (-sin a, cos a)
    const L = 2.4
    return [sx(L * Math.sin(a)), sy(-L * Math.cos(a)), sx(-L * Math.sin(a)), sy(L * Math.cos(a))]
  }
  const mine = lineEnds(t)
  const best = lineEnds(fit.angV2)

  // curve of |Ah| against angle
  const CW = 480
  const CH = 170
  const cl = 40
  const cr = 12
  const ctop = 14
  const cbot = 30
  const sMax = Math.max(fit.sigma[0] * 1.05, 0.1)
  const cx = (d: number) => cl + (d / 180) * (CW - cl - cr)
  const cy = (v: number) => CH - cbot - (v / sMax) * (CH - cbot - ctop)
  const curve = Array.from({ length: 91 }, (_, i) => `${i ? 'L' : 'M'}${cx(i * 2).toFixed(1)},${cy(normAh(pts, rad(i * 2))).toFixed(1)}`).join('')
  const bestDeg = deg(fit.angV2)

  return (
    <Widget title="Find the best null vector" id="m12b-null-vector" ref={anim.ref}>
      <Controls anim={anim} label="Turn h through half a circle">
        <Slider label="Angle of h" min={0} max={180} step={1} value={theta} onChange={setTheta} unit="deg" />
        <Slider label="Noise" min={0} max={0.4} step={0.05} value={noise} onChange={setNoise} />
        <Toggle label="Show the SVD answer" checked={showSvd} onChange={setShowSvd} />
      </Controls>
      <svg className="m12b-svg" viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label={`Fourteen points near a line through the origin. A unit vector h at ${theta} degrees defines the line of vectors perpendicular to h. The orange segments are the entries of A h, the distances of the points from that line.`}>
        <line className="m12b-grid" x1={0} y1={OY} x2={PW} y2={OY} />
        <line className="m12b-grid" x1={OX} y1={0} x2={OX} y2={PH} />
        {pts.map(([x, y], i) => {
          const d = x * h[0] + y * h[1]
          return <line key={i} className="m12b-resid" x1={sx(x)} y1={sy(y)} x2={sx(x - d * h[0])} y2={sy(y - d * h[1])} />
        })}
        {showSvd && <line className="m12b-line-svd" x1={best[0]} y1={best[1]} x2={best[2]} y2={best[3]} />}
        <line className="m12b-line" x1={mine[0]} y1={mine[1]} x2={mine[2]} y2={mine[3]} />
        {pts.map(([x, y], i) => (
          <circle key={i} className="m12b-pt" cx={sx(x)} cy={sy(y)} r={4} />
        ))}
        <line className="m12b-resid" x1={OX} y1={OY} x2={sx(h[0] * 0.9)} y2={sy(h[1] * 0.9)} />
        <circle className="m12b-marker" cx={sx(h[0] * 0.9)} cy={sy(h[1] * 0.9)} r={5} />
        <text className="m12b-lab m12b-lab-h" x={Math.min(PW - 14, Math.max(14, sx(h[0] * 1.15)))} y={Math.min(PH - 6, Math.max(16, sy(h[1] * 1.15)))} textAnchor="middle">
          h
        </text>
      </svg>
      <svg className="m12b-svg" viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={`The length of A h against the angle of h. It is smallest, ${fmt(fit.sigma[1], 2)}, at ${fmt(bestDeg, 0)} degrees, and largest, ${fmt(fit.sigma[0], 2)}, a quarter turn away.`}>
        <line className="m12b-axis" x1={cl} y1={CH - cbot} x2={CW - cr} y2={CH - cbot} />
        <line className="m12b-axis" x1={cl} y1={ctop} x2={cl} y2={CH - cbot} />
        {[0, 90, 180].map((d) => (
          <text key={d} className="m12b-tick" x={cx(d)} y={CH - 12} textAnchor={d === 0 ? 'start' : d === 180 ? 'end' : 'middle'}>
            {`${d}°`}
          </text>
        ))}
        <text className="m12b-tick" x={cl - 4} y={cy(0) + 4} textAnchor="end">
          0
        </text>
        <text className="m12b-tick" x={cl - 4} y={cy(fit.sigma[0]) + 4} textAnchor="end">
          σ1
        </text>
        <path className="m12b-curve" d={curve} />
        {showSvd && <line className="m12b-cut" x1={cx(bestDeg)} y1={ctop} x2={cx(bestDeg)} y2={CH - cbot} />}
        {showSvd && <circle className="m12b-marker-ok" cx={cx(bestDeg)} cy={cy(fit.sigma[1])} r={5} />}
        <circle className="m12b-marker" cx={cx(theta)} cy={cy(cur)} r={5} />
        <text className="m12b-tick" x={CW - cr} y={ctop + 4} textAnchor="end">
          ‖Ah‖ against the angle of h
        </text>
      </svg>
      <Readout live>
        <div className="m12b-pre">
          {`h = (${fmt(h[0], 2)}, ${fmt(h[1], 2)}),  ‖Ah‖ = ${fmt(cur, 3)}\n`}
          {`σ2 (smallest) = ${fmt(fit.sigma[1], 3)},  σ1 = ${fmt(fit.sigma[0], 3)}\n`}
          {showSvd ? `last right singular vector v2 at ${fmt(bestDeg, 1)}°, your h is ${fmt(Math.abs(theta - bestDeg), 1)}° away` : 'tick "Show the SVD answer" to compare'}
        </div>
      </Readout>
    </Widget>
  )
}
