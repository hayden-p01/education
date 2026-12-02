import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { SignedPanel } from './Signed'
import { M, basis, direct, patch, responseCurve, steer } from './steerable'
import './widgets.css'

const ORDERS = [1, 2, 3].map((k) => ({ value: k, label: k === 1 ? 'k = 1 (Gaussian derivative, edges)' : k === 2 ? 'k = 2 (second order, lines)' : 'k = 3 (third order, edges)' }))
const CELL = 8
const PW = M * CELL
const CX = 290
const CW = 180
const CY = 24
const CH = 90
const maxAbs = (a: ArrayLike<number>) => Math.max(...Array.from(a, Math.abs), 1e-9)

export function SteerablePlayground() {
  const [alpha, setAlpha] = useState(0)
  const [theta, setTheta] = useState(30)
  const [k, setK] = useState(1)
  const anim = useSweep({ from: 0, to: 360, steps: 24, value: alpha, setValue: setAlpha })
  const a = (alpha * Math.PI) / 180
  const th = (theta * Math.PI) / 180

  const m = useMemo(() => {
    const b = basis(k)
    const alphas = Array.from({ length: 73 }, (_, i) => (i * 5 * Math.PI) / 180)
    const curve = responseCurve(k, th, alphas)
    return { b, scale: maxAbs(b.c), p: patch(k, th), curve, alphas }
  }, [k, th])

  const filt = steer(m.b, k, a)
  const dev = Math.max(...filt.map((v, i) => Math.abs(v - direct(k, a)[i])))
  const r = Math.cos(k * a) * m.curve.rc + Math.sin(k * a) * m.curve.rs
  const rmax = maxAbs(m.curve.values)
  const X = (deg: number) => CX + (deg / 360) * CW
  const Y = (v: number) => CY + CH / 2 - (v / rmax) * (CH / 2 - 4)
  const line = m.curve.values.map((v, i) => `${X(i * 5).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')
  const peakDeg = m.curve.values.indexOf(Math.max(...m.curve.values)) * 5

  return (
    <Widget title="Steerable filter playground" id="steerable-playground">
      <div className="stp">
        <Controls anim={anim} label="Filter angle sweep controls">
          <Select label="Harmonic order" value={k} options={ORDERS} onChange={setK} />
          <Slider label="filter angle" min={0} max={360} step={5} value={alpha} onChange={setAlpha} unit="deg" />
          <Slider label="edge direction" min={0} max={180} step={5} value={theta} onChange={setTheta} unit="deg" />
        </Controls>
        <svg viewBox="0 0 480 160" role="img" aria-label="The steered filter, the test image, and the filter response as a function of filter angle">
          <text className="stp-t" x={0} y={11}>filter at {alpha} deg</text>
          <SignedPanel values={filt} cols={M} x={0} y={18} cell={CELL} scale={m.scale} />
          <text className="stp-t" x={PW + 24} y={11}>{k % 2 === 1 ? 'edge' : 'line'} image</text>
          <SignedPanel values={m.p} cols={M} x={PW + 24} y={18} cell={CELL} scale={1} />
          <text className="stp-t" x={CX} y={11}>response vs filter angle</text>
          <line className="stp-axis" x1={CX} x2={CX + CW} y1={Y(0)} y2={Y(0)} />
          <polyline className="stp-curve" points={line} />
          <line className="stp-mark" x1={X(alpha)} x2={X(alpha)} y1={CY} y2={CY + CH} />
          <circle className="stp-dot" cx={X(alpha)} cy={Y(r)} r={4} />
          <text className="stp-t" x={CX} y={CY + CH + 16}>0</text>
          <text className="stp-t" x={CX + CW} y={CY + CH + 16} textAnchor="end">360 deg</text>
        </svg>
        <Readout live>
          two basis responses: c = {m.curve.rc.toFixed(2)}, s = {m.curve.rs.toFixed(2)}; response at {alpha} deg = {r.toFixed(2)}
          <br />
          steered filter vs the rotated filter written directly: max difference {dev.toExponential(1)}
          <br />
          strongest response at {peakDeg} deg; the curve repeats {k} {k === 1 ? 'time' : 'times'} per turn
        </Readout>
      </div>
    </Widget>
  )
}
