import { useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, apply, fmt, fmtMat, mul, useSweep, type Mat2, type Vec2 } from '../../../../components'
import { MatrixPicker } from './MatrixPicker'
import { eigenBasis, stageMatrix } from './eigenMath'

const U = 30
const W = 480
const H = 300
const OX = W / 2
const OY = H / 2
const N = 4
const R = 14

const STAGE_PRESETS = [
  { value: 'example', label: 'Example A (eigenvalues 5 and 2)', m: [4, 1, 2, 3] as Mat2 },
  { value: 'sym', label: 'Symmetric [2 1; 1 2]', m: [2, 1, 1, 2] as Mat2 },
  { value: 'diag', label: 'Diagonal diag(3, 1)', m: [3, 0, 0, 1] as Mat2 },
  { value: 'shear', label: 'Shear (not diagonalizable)', m: [1, 1, 0, 1] as Mat2 },
]

const seg = (m: Mat2, a: Vec2, b: Vec2) => {
  const p = apply(m, a)
  const q = apply(m, b)
  return { x1: OX + p[0] * U, y1: OY - p[1] * U, x2: OX + q[0] * U, y2: OY - q[1] * U }
}

export function EigenbasisStages() {
  const [A, setA] = useState<Mat2>([4, 1, 2, 3])
  const [px, setPx] = useState(1)
  const [py, setPy] = useState(0.5)
  const [eigenGrid, setEigenGrid] = useState(false)
  const [s, setS] = useState(0)
  const anim = useSweep({ from: 0, to: 3, steps: 24, value: s, setValue: setS })

  const b = eigenBasis(A)
  const W_ = stageMatrix(s, b, A)
  const p: Vec2 = [px, py]
  const cur = apply(W_, p)

  // grid lines in source coordinates: standard x = k, y = k, or eigen lines k v1 + t v2
  const g1: Vec2 = eigenGrid && b ? [b.P[0], b.P[2]] : [1, 0]
  const g2: Vec2 = eigenGrid && b ? [b.P[1], b.P[3]] : [0, 1]
  const lines: ReturnType<typeof seg>[] = []
  for (let k = -N; k <= N; k++) {
    lines.push(seg(W_, [k * g1[0] - R * g2[0], k * g1[1] - R * g2[1]], [k * g1[0] + R * g2[0], k * g1[1] + R * g2[1]]))
    lines.push(seg(W_, [k * g2[0] - R * g1[0], k * g2[1] - R * g1[1]], [k * g2[0] + R * g1[0], k * g2[1] + R * g1[1]]))
  }

  const stage = s <= 0 ? 'start: the point p in standard coordinates' : s < 1 ? '1. converting to eigen coordinates (P⁻¹)' : s < 2 ? '2. stretching each eigen axis (D)' : s < 3 ? '3. converting back (P)' : 'done: the point is A p'
  let coords: string
  if (!b) coords = 'no eigenbasis here: the picture morphs straight to A'
  else {
    const c = apply(b.Pinv, p)
    const dc = apply(b.D, c)
    coords = `c = P⁻¹ p = (${fmt(c[0])}, ${fmt(c[1])})   D c = (${fmt(dc[0])}, ${fmt(dc[1])})`
  }
  const Ap = apply(A, p)

  return (
    <Widget title="Eigenbasis grid" id="m10a-eigenbasis" ref={anim.ref}>
      <MatrixPicker idPrefix="a" m={A} onChange={setA} presets={STAGE_PRESETS} />
      <Controls anim={anim} label="Run P, then D, then P⁻¹">
        <Slider label="Stage" min={0} max={3} step={0.05} value={s} onChange={setS} format={(x) => x.toFixed(2)} />
        <Slider label="p x" min={-1.5} max={1.5} step={0.1} value={px} onChange={setPx} />
        <Slider label="p y" min={-1.5} max={1.5} step={0.1} value={py} onChange={setPy} />
        <Toggle label="Draw the eigen grid" checked={eigenGrid} onChange={setEigenGrid} />
      </Controls>
      <svg className="m10a-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The plane at stage ${s.toFixed(2)} of 3. ${stage}.`}>
        {lines.map((l, i) => (
          <line key={i} className={eigenGrid ? 'm10a-grid eig' : 'm10a-grid'} {...l} />
        ))}
        {b && (
          <>
            <line className="m10a-eline1" {...seg(W_, [-R * b.P[0], -R * b.P[2]], [R * b.P[0], R * b.P[2]])} />
            <line className="m10a-eline2" {...seg(W_, [-R * b.P[1], -R * b.P[3]], [R * b.P[1], R * b.P[3]])} />
          </>
        )}
        <circle className="m10a-ghostpt" cx={OX + px * U} cy={OY - py * U} r={5} />
        <line className="m10a-v" x1={OX} y1={OY} x2={OX + cur[0] * U} y2={OY - cur[1] * U} />
        <circle className="m10a-pt" cx={OX + cur[0] * U} cy={OY - cur[1] * U} r={6} />
        <text className="t t-s m10a-lab" x={8} y={18}>{s <= 0 ? 'p' : s >= 3 ? 'A p' : 'moving'}</text>
      </svg>
      <Readout live>
        <div className="m10a-pre">
          {`${stage}\n`}
          {`p = (${fmt(px)}, ${fmt(py)})   now at (${fmt(cur[0])}, ${fmt(cur[1])})\n`}
          {`${coords}\n`}
          {b ? `P D P⁻¹ p = (${fmt(apply(mul(b.P, mul(b.D, b.Pinv)), p)[0])}, ${fmt(apply(mul(b.P, mul(b.D, b.Pinv)), p)[1])})   A p = (${fmt(Ap[0])}, ${fmt(Ap[1])})\n` : ''}
          {b ? `P = ${fmtMat(b.P).join(' / ')}   D = diag(${fmt(b.values[0])}, ${fmt(b.values[1])})` : ''}
        </div>
      </Readout>
    </Widget>
  )
}
