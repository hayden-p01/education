import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, lerpMat, useSweep, type Mat2, type Vec2 } from '../../../../components'
import { ballPoints, norms2, worstPoint, type BallKind } from './normsMath'

const PRESETS: { id: string; label: string; A: Mat2 }[] = [
  { id: 'hand', label: 'the hand example [1 2; 0 1]', A: [1, 2, 0, 1] },
  { id: 'rot', label: 'a rotation by 40° (all norms equal 1 or √2)', A: [0.766, -0.643, 0.643, 0.766] },
  { id: 'rank1', label: 'rank one [2 2; 1 1]', A: [2, 2, 1, 1] },
  { id: 'diag', label: 'diagonal [2 0; 0 0.5]', A: [2, 0, 0, 0.5] },
  { id: 'custom', label: 'custom (type entries)', A: [1, 2, 0, 1] },
]
const BALLS: { value: BallKind; label: string }[] = [
  { value: 'euclid', label: 'Euclidean circle (spectral norm)' },
  { value: 'one', label: '1-norm diamond (largest column sum)' },
  { value: 'inf', label: '∞-norm square (largest row sum)' },
]
const W = 440
const H = 300
const K = 30
const X = (x: number) => W / 2 + x * K
const Y = (y: number) => H / 2 - y * K
const clip = (v: number) => Math.max(-7, Math.min(7, v))
const apply = (m: Mat2, p: Vec2): Vec2 => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]]
const poly = (pts: Vec2[]) => pts.map((p) => `${X(clip(p[0])).toFixed(1)},${Y(clip(p[1])).toFixed(1)}`).join(' ')

export function NormEllipse() {
  const [t, setT] = useState(1)
  const [preset, setPreset] = useState('hand')
  const [A, setA] = useState<Mat2>(PRESETS[0].A)
  const [drafts, setDrafts] = useState<string[]>(PRESETS[0].A.map(String))
  const [ball, setBall] = useState<BallKind>('euclid')
  const anim = useSweep({ from: 0, to: 1, steps: 20, value: t, setValue: setT })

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
      setA(nums.map((x) => Math.max(-4, Math.min(4, x))) as unknown as Mat2)
      setPreset('custom')
    }
  }

  const M = lerpMat([1, 0, 0, 1], A, t)
  const n = norms2(M)
  const pts = ballPoints(ball)
  const img = pts.map((p) => apply(M, p))
  const worst = worstPoint(M, ball)
  const wImg = apply(M, worst.x)
  const short = svdShort(M)
  const label = ball === 'euclid' ? '‖A‖₂' : ball === 'one' ? '‖A‖₁' : '‖A‖∞'
  return (
    <Widget title="Unit ball to its image, with the norms" id="a3-ellipse">
      <Controls anim={anim}>
        <Select label="Matrix" value={preset} options={PRESETS.map((p) => ({ value: p.id, label: p.label }))} onChange={onPreset} />
        <div className="a3-cells" role="group" aria-label="Matrix entries">
          {['a11', 'a12', 'a21', 'a22'].map((nm, i) => (
            <label key={nm}>
              {nm}
              <input type="number" step={0.1} aria-label={nm} value={drafts[i]} onChange={(e) => onCell(i, e.target.value)} />
            </label>
          ))}
        </div>
        <Slider label="morph from I to A" min={0} max={1} step={0.05} value={t} onChange={setT} />
        <Select label="Unit ball" value={ball} options={BALLS} onChange={setBall} />
      </Controls>
      <svg className="a3-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The unit ball in the chosen norm and its image under the matrix. Spectral norm ${fmt(n.spectral)}, Frobenius ${fmt(n.fro)}, nuclear ${fmt(n.nuclear)}.`}>
        <line className="a3-axis" x1={0} x2={W} y1={Y(0)} y2={Y(0)} />
        <line className="a3-axis" x1={X(0)} x2={X(0)} y1={0} y2={H} />
        <polyline className="a3-ball" points={poly(pts)} />
        <polygon className="a3-image" points={poly(img)} />
        {ball === 'euclid' && n.spectral > 1e-9 && (
          <>
            <line className="a3-semi" x1={X(0)} y1={Y(0)} x2={X(clip(wImg[0]))} y2={Y(clip(wImg[1]))} />
            <line className="a3-semi a3-semi-short" x1={X(0)} y1={Y(0)} x2={X(clip(short[0]))} y2={Y(clip(short[1]))} />
          </>
        )}
        {ball !== 'euclid' && (
          <>
            <circle className="a3-src" cx={X(worst.x[0])} cy={Y(worst.x[1])} r={5} />
            <line className="a3-semi" x1={X(0)} y1={Y(0)} x2={X(clip(wImg[0]))} y2={Y(clip(wImg[1]))} />
          </>
        )}
        <circle className="a3-dot" cx={X(clip(wImg[0]))} cy={Y(clip(wImg[1]))} r={5} />
        <text className="a3-tick" x={8} y={20}>
          {label} = {fmt(worst.stretch)}
        </text>
      </svg>
      <Readout live>
        <div>
          ‖A‖₂ = {fmt(n.spectral)} ≤ ‖A‖_F = {fmt(n.fro)} ≤ ‖A‖_* = {fmt(n.nuclear)}
        </div>
        <div>
          σ = ({fmt(n.spectral)}, {fmt(n.s2)}), ‖A‖₁ = {fmt(n.one)}, ‖A‖∞ = {fmt(n.inf)}
        </div>
        <div>
          worst stretch in this ball: {fmt(worst.stretch)} {Math.abs(worst.stretch - (ball === 'euclid' ? n.spectral : ball === 'one' ? n.one : n.inf)) < 0.02 ? '(matches the formula)' : ''}
        </div>
      </Readout>
    </Widget>
  )
}

/** Short semi-axis endpoint u2 * sigma2 of the image ellipse, from the closed-form SVD columns. */
function svdShort(M: Mat2): Vec2 {
  // eigen-decomposition of M M^T for the minor axis: use the circle point that is shortest
  let best: Vec2 = [0, 0]
  let bl = Infinity
  for (const p of ballPoints('euclid', 360)) {
    const q = apply(M, p)
    const l = Math.hypot(q[0], q[1])
    if (l < bl) {
      bl = l
      best = q
    }
  }
  return best
}
