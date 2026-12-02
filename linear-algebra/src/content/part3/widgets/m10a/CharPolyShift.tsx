import { useState } from 'react'
import { Controls, Readout, Slider, Widget, det, eig2, fmt, useSweep, type Mat2 } from '../../../../components'
import { MatrixPicker } from './MatrixPicker'
import { charPoly, shift, trace } from './eigenMath'

const LO = -5
const HI = 10
const PW = 480
const PH = 200
const PL = 14
const PR = 14
const PT = 12
const PB = 26
// plane panel
const U = 16
const OX = 150
const OY = 168
const sx = (x: number) => OX + x * U
const sy = (y: number) => OY - y * U

const CHAR_PRESETS = [
  { value: 'example', label: 'Example A (eigenvalues 5 and 2)', m: [4, 1, 2, 3] as Mat2 },
  { value: 'sym', label: 'Symmetric [2 1; 1 2]', m: [2, 1, 1, 2] as Mat2 },
  { value: 'shear', label: 'Shear [1 1; 0 1] (double root)', m: [1, 1, 0, 1] as Mat2 },
  { value: 'rot', label: 'Rotation by 90° (no real root)', m: [0, -1, 1, 0] as Mat2 },
]

export function CharPolyShift() {
  const [A, setA] = useState<Mat2>([4, 1, 2, 3])
  const [lam, setLam] = useState(0)
  const anim = useSweep({ from: LO, to: HI, steps: 60, value: lam, setValue: setLam })

  const B = shift(A, lam)
  const d = det(B)
  const e = eig2(A)
  const roots = e.kind === 'real' ? [...new Set(e.values.map((x) => Math.round(x * 1e9) / 1e9))] : []
  const flat = Math.abs(d) < 0.15

  // plot of p(lambda)
  const xs = Array.from({ length: 121 }, (_, i) => LO + ((HI - LO) * i) / 120)
  const ys = xs.map((x) => charPoly(A, x))
  const ymin = Math.min(...ys, -1)
  const ymax = Math.max(...ys, 1)
  const px = (x: number) => PL + ((x - LO) / (HI - LO)) * (PW - PL - PR)
  const py = (y: number) => PT + ((ymax - y) / (ymax - ymin)) * (PH - PT - PB)
  const curve = xs.map((x, i) => `${px(x).toFixed(1)},${py(ys[i]).toFixed(1)}`).join(' ')

  const c1: [number, number] = [B[0], B[2]]
  const c2: [number, number] = [B[1], B[3]]
  const para = [[0, 0], c1, [c1[0] + c2[0], c1[1] + c2[1]], c2].map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')

  return (
    <Widget title="Shift the matrix until it loses a dimension" id="m10a-charpoly" ref={anim.ref}>
      <MatrixPicker idPrefix="a" m={A} onChange={setA} presets={CHAR_PRESETS} />
      <Controls anim={anim} label="Sweep lambda">
        <Slider label="λ" min={LO} max={HI} step={0.05} value={lam} onChange={setLam} format={(x) => fmt(x)} />
      </Controls>
      <svg className="m10a-svg" viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label={`The unit square mapped by A minus lambda I, with lambda ${fmt(lam)}. Its area is ${fmt(d)}.`}>
        <line className="m10a-axis" x1={0} y1={OY} x2={PW} y2={OY} />
        <line className="m10a-axis" x1={OX} y1={0} x2={OX} y2={PH} />
        <rect className="m10a-ghostbox" x={sx(0)} y={sy(1)} width={U} height={U} />
        <polygon className={flat ? 'm10a-para flat' : d < 0 ? 'm10a-para neg' : 'm10a-para'} points={para} />
        <text className="t t-s m10a-lab" x={PW - 8} y={18} textAnchor="end">{flat ? 'nearly flat' : 'image of the unit square'}</text>
      </svg>
      <svg className="m10a-svg" viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label="The characteristic polynomial against lambda, with the current lambda marked.">
        <line className="m10a-axis" x1={PL} y1={py(0)} x2={PW - PR} y2={py(0)} />
        <polyline className="m10a-curve" points={curve} />
        {roots.map((r) => (
          <circle key={r} className="m10a-root" cx={px(r)} cy={py(0)} r={6} />
        ))}
        <line className="m10a-cursor" x1={px(lam)} y1={PT} x2={px(lam)} y2={PH - PB} />
        <circle className={flat ? 'm10a-dot on' : 'm10a-dot'} cx={px(lam)} cy={py(Math.max(ymin, Math.min(ymax, d)))} r={5} />
        <text className="t t-s m10a-lab" x={px(LO) + 2} y={PH - 8}>{LO}</text>
        <text className="t t-s m10a-lab" x={px(0)} y={PH - 8} textAnchor="middle">0</text>
        <text className="t t-s m10a-lab" x={px(HI)} y={PH - 8} textAnchor="end">{HI}</text>
        <text className="t t-s m10a-lab" x={PL + 4} y={PT + 10}>det(A − λI)</text>
      </svg>
      <Readout live>
        <div className="m10a-pre">
          {`A - λI = [${fmt(B[0])} ${fmt(B[1])}; ${fmt(B[2])} ${fmt(B[3])}]   λ = ${fmt(lam)}\n`}
          {`det(A - λI) = ${fmt(d)}   (λ² - ${fmt(trace(A))} λ + ${fmt(det(A))})\n`}
          {flat ? 'the square is squashed flat: this λ is an eigenvalue' : d < 0 ? 'orientation flipped' : 'the square still has area'}
          {'\n'}
          {e.kind === 'real' ? `roots: ${roots.map((r) => fmt(r)).join(', ')}` : 'no real root: det(A - λI) never reaches 0'}
        </div>
      </Readout>
    </Widget>
  )
}
