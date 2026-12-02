import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { randomAngles, separatingMask } from './rp'

const W = 480
const H = 270
const CX = 240
const CY = 132
const R = 100
const MAXM = 200
const D2R = Math.PI / 180

export function Hyperplanes() {
  const [deg, setDeg] = useState(50)
  const [m, setM] = useState(8)
  const [draw, setDraw] = useState(1)
  const anim = useSweep({ from: 4, to: MAXM, steps: 20, value: m, setValue: (v) => setM(Math.round(v)) })

  const phis = useMemo(() => randomAngles(MAXM, draw), [draw])
  const theta = deg * D2R
  const mm = Math.round(m)
  const mask = separatingMask(theta, phis, mm)
  const sep = mask.filter(Boolean).length
  const frac = sep / mm
  const est = frac * Math.PI

  const segs = (want: boolean) => {
    let d = ''
    for (let i = 0; i < mm; i++) {
      if (mask[i] !== want) continue
      const c = -Math.sin(phis[i])
      const s = Math.cos(phis[i])
      d += `M${(CX - R * c).toFixed(1)} ${(CY + R * s).toFixed(1)}L${(CX + R * c).toFixed(1)} ${(CY - R * s).toFixed(1)}`
    }
    return d
  }
  const ex = CX + R * 1.12
  const zx = CX + R * Math.cos(theta)
  const zy = CY - R * Math.sin(theta)
  const arcR = 34
  const bits = (v: [number, number]) => Array.from({ length: 16 }, (_, i) => (Math.cos(phis[i]) * v[0] + Math.sin(phis[i]) * v[1] >= 0 ? '1' : '0')).join('')
  const bx = bits([1, 0])
  const bz = bits([Math.cos(theta), Math.sin(theta)])

  return (
    <Widget title="Random hyperplanes in the plane" id="a1-hyper">
      <Controls anim={anim}>
        <Slider label="Angle θ between x and z" min={0} max={180} step={1} value={deg} onChange={setDeg} unit="°" />
        <Slider label="Bits m (random lines)" min={4} max={MAXM} step={1} value={m} onChange={setM} />
        <Slider label="Random draw" min={1} max={20} step={1} value={draw} onChange={setDraw} />
      </Controls>
      <svg className="a1-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${mm} random lines through the origin. ${sep} of them separate the two vectors at angle ${deg} degrees, a fraction of ${frac.toFixed(3)} against theta over pi equal to ${(theta / Math.PI).toFixed(3)}.`}>
        <circle className="a1-circle" cx={CX} cy={CY} r={R} />
        <path className="a1-hp" d={segs(false)} />
        <path className="a1-hp-sep" d={segs(true)} />
        <path className="a1-arc" d={`M${CX + arcR} ${CY}A${arcR} ${arcR} 0 0 0 ${(CX + arcR * Math.cos(theta)).toFixed(1)} ${(CY - arcR * Math.sin(theta)).toFixed(1)}`} />
        <line className="a1-vec-x" x1={CX} y1={CY} x2={CX + R} y2={CY} />
        <line className="a1-vec-z" x1={CX} y1={CY} x2={zx} y2={zy} />
        <text className="t t-s a1-lab-a" x={Math.min(ex, W - 16)} y={CY + 16} textAnchor="middle">
          x
        </text>
        <text className="t t-s a1-lab-h" x={CX + (R + 14) * Math.cos(theta)} y={CY - (R + 14) * Math.sin(theta) + 4} textAnchor="middle">
          z
        </text>
        <text className="t t-s a1-ax" x={CX} y={H - 8} textAnchor="middle">
          highlighted lines fall between x and z
        </text>
      </svg>
      <Readout live>
        <div>
          {sep} of {mm} lines separate x and z: fraction {frac.toFixed(3)}, theory θ/π = {(theta / Math.PI).toFixed(3)}
        </div>
        <div>
          estimated angle π × fraction = {(est / D2R).toFixed(1)}°, cosine {Math.cos(est).toFixed(3)} (true {Math.cos(theta).toFixed(3)})
        </div>
        <pre className="a1-bits">
          first 16 bits of x: {bx}
          {'\n'}first 16 bits of z: {bz}
        </pre>
      </Readout>
    </Widget>
  )
}
