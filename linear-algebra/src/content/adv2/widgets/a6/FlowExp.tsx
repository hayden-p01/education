import { useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep, fmt } from '../../../../components'
import { expm2, type Mat2t } from './so3'

const PRESETS: { id: string; label: string; A: Mat2t }[] = [
  { id: 'rot', label: 'skew: [0 −1; 1 0]', A: [0, -1, 1, 0] },
  { id: 'sym', label: 'symmetric: [1 0; 0 −0.5]', A: [1, 0, 0, -0.5] },
  { id: 'spiral', label: 'spiral: [0.3 −1; 1 0.3]', A: [0.3, -1, 1, 0.3] },
  { id: 'shear', label: 'shear: [0 1; 0 0]', A: [0, 1, 0, 0] },
  { id: 'custom', label: 'custom', A: [0, -1, 1, 0] },
]
const S = 440
const H = 300
const K = 34
const X = (x: number) => S / 2 + x * K
const Y = (y: number) => H / 2 - y * K
const clip = (v: number) => Math.max(-4.2, Math.min(4.2, v))

export function FlowExp() {
  const [t, setT] = useState(1)
  const [preset, setPreset] = useState('rot')
  const [A, setA] = useState<Mat2t>(PRESETS[0].A)
  const [drafts, setDrafts] = useState<string[]>(PRESETS[0].A.map(String))
  const [field, setField] = useState(true)

  const anim = useSweep({ from: 0, to: 3, steps: 30, value: t, setValue: setT })
  const onPreset = (id: string) => {
    const p = PRESETS.find((q) => q.id === id)
    setPreset(id)
    if (p && id !== 'custom') {
      setA(p.A)
      setDrafts(p.A.map(String))
    }
  }
  const onCell = (i: number, s: string) => {
    const d = drafts.slice()
    d[i] = s
    setDrafts(d)
    const nums = d.map((x) => (x.trim() === '' ? NaN : Number(x)))
    if (nums.every(Number.isFinite)) {
      setA(nums as unknown as Mat2t)
      setPreset('custom')
    }
  }

  const E = expm2(A, t)
  const sq = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]
  const img = (M: Mat2t, p: number[]) => [M[0] * p[0] + M[1] * p[1], M[2] * p[0] + M[3] * p[1]]
  const poly = (pts: number[][]) => pts.map((p) => `${X(clip(p[0])).toFixed(1)},${Y(clip(p[1])).toFixed(1)}`).join(' ')
  // trajectory of the corner (1, 0) and of (0, 1) as t runs 0..t
  const traj = (p: number[]) => {
    const out: number[][] = []
    const n = 24
    for (let i = 0; i <= n; i++) out.push(img(expm2(A, (t * i) / n), p))
    return out
  }
  const arrows: { x: number; y: number; dx: number; dy: number }[] = []
  if (field) {
    for (let gx = -3; gx <= 3; gx += 1.5) {
      for (let gy = -2; gy <= 2; gy += 1) {
        const v = [A[0] * gx + A[1] * gy, A[2] * gx + A[3] * gy]
        const L = Math.hypot(v[0], v[1])
        if (L < 1e-9) continue
        const s = Math.min(0.55, L * 0.4) / L
        arrows.push({ x: gx, y: gy, dx: v[0] * s, dy: v[1] * s })
      }
    }
  }
  const detE = E[0] * E[3] - E[1] * E[2]
  const orth = Math.hypot(E[0] * E[0] + E[2] * E[2] - 1, E[1] * E[1] + E[3] * E[3] - 1, E[0] * E[1] + E[2] * E[3])
  const skew = Math.abs(A[0]) < 1e-9 && Math.abs(A[3]) < 1e-9 && Math.abs(A[1] + A[2]) < 1e-9
  return (
    <Widget title="Flow of dx/dt = A x" id="a6-flow">
      <Controls anim={anim}>
        <Select label="A" value={preset} options={PRESETS.map((p) => ({ value: p.id, label: p.label }))} onChange={onPreset} />
        <div className="a6-cells" role="group" aria-label="Matrix entries">
          {['a11', 'a12', 'a21', 'a22'].map((n, i) => (
            <label key={n}>
              {n}
              <input type="number" step={0.1} aria-label={n} value={drafts[i]} onChange={(e) => onCell(i, e.target.value)} />
            </label>
          ))}
        </div>
        <Slider label="time t" min={0} max={3} step={0.1} value={t} onChange={setT} />
        <Toggle label="show the field A x" checked={field} onChange={setField} />
      </Controls>
      <svg className="a6-svg" viewBox={`0 0 ${S} ${H}`} role="img" aria-label={`Unit square carried by the flow of dx/dt = Ax for time ${fmt(t)}, with matrix e^(At) = ${E.map((x) => fmt(x)).join(', ')}.`}>
        <line className="a6-axis" x1={0} x2={S} y1={Y(0)} y2={Y(0)} />
        <line className="a6-axis" x1={X(0)} x2={X(0)} y1={0} y2={H} />
        {arrows.map((a, i) => (
          <line key={i} className="a6-field" x1={X(a.x)} y1={Y(a.y)} x2={X(a.x + a.dx)} y2={Y(a.y + a.dy)} />
        ))}
        <polygon className="a6-sq a6-sq-ghost" points={poly(sq)} strokeDasharray="5 4" />
        <polyline className="a6-traj" points={poly(traj([1, 0]))} />
        <polyline className="a6-traj a6-traj2" points={poly(traj([0, 1]))} />
        <polygon className="a6-sq a6-sq-mean" points={poly(sq.map((p) => img(E, p)))} />
        <circle className="a6-dot" cx={X(clip(E[0]))} cy={Y(clip(E[2]))} r={4.5} />
        <circle className="a6-dot a6-dot2" cx={X(clip(E[1]))} cy={Y(clip(E[3]))} r={4.5} />
      </svg>
      <Readout live>
        <div>e^(At) = [{fmt(E[0])} {fmt(E[1])}; {fmt(E[2])} {fmt(E[3])}] at t = {fmt(t)}</div>
        <div>det = {fmt(detE)} = e^(t tr A) = {fmt(Math.exp(t * (A[0] + A[3])))}</div>
        <div>‖e^(At)ᵀ e^(At) − I‖ = {orth.toExponential(1)} {skew ? '(skew A: a rigid rotation)' : ''}</div>
      </Readout>
    </Widget>
  )
}
