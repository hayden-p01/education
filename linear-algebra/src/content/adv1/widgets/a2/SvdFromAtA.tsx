import { useEffect, useMemo, useState } from 'react'
import { Controls, Readout, Select, Widget, useAnimation, useUid, unitCircle, fmt, type Mat2, type Vec2 } from '../../../../components'
import { svdFromAtA } from './a2math'

const PRESETS: { id: string; label: string; m: Mat2 }[] = [
  { id: 'hand', label: 'Worked example [[2, 2], [-1, 1]]', m: [2, 2, -1, 1] },
  { id: 'shear', label: 'Shear [[1, 1], [0, 1]]', m: [1, 1, 0, 1] },
  { id: 'tall', label: 'Stretch and tilt [[3, 1], [0, 1]]', m: [3, 1, 0, 1] },
  { id: 'rank1', label: 'Rank 1 [[1, 2], [2, 4]]', m: [1, 2, 2, 4] },
]
const NAMES = ['a11', 'a12', 'a21', 'a22']
const STAGES = ['1. Eigenvectors of AᵀA', '2. Their images Av', '3. Divide by length', '4. Check UΣVᵀ = A']
const SIZE = 440

export function SvdFromAtA() {
  const [A, setA] = useState<Mat2>(PRESETS[0].m)
  const [drafts, setDrafts] = useState<string[]>(PRESETS[0].m.map(String))
  const [preset, setPreset] = useState(PRESETS[0].id)
  const uid = useUid()
  const anim = useAnimation({ steps: 3, intervalMs: 700, hold: 2, onFrame: () => undefined })
  const { refresh } = anim
  useEffect(() => refresh(), [A, refresh])
  const stage = anim.t
  const f = useMemo(() => svdFromAtA(A), [A])

  const R = Math.max(1.4, f.sigma[0] * 1.25)
  const cx = SIZE / 2
  const cy = 190
  const kk = 150 / R
  const P = (v: Vec2) => [cx + kk * v[0], cy - kk * v[1]] as const
  const ap = (v: Vec2): Vec2 => [A[0] * v[0] + A[1] * v[1], A[2] * v[0] + A[3] * v[1]]
  const circ = useMemo(() => unitCircle(96), [])
  const outline = (pts: readonly Vec2[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${P(p)[0].toFixed(1)},${P(p)[1].toFixed(1)}`).join('')
  const ellipse = outline(circ.map(ap))
  const unit = outline(circ)
  const arrow = (v: Vec2, cls: string, marker: string) => {
    const [x, y] = P(v)
    return <line className={cls} x1={cx} y1={cy} x2={x} y2={y} markerEnd={`url(#${uid}${marker})`} />
  }
  const label = (v: Vec2, text: string, cls: string) => {
    const L = Math.hypot(v[0], v[1]) || 1
    const [x, y] = P(v)
    return (
      <text className={`t t-b a2-lab ${cls}`} x={Math.min(SIZE - 24, Math.max(24, x + (v[0] / L) * 20))} y={Math.min(SIZE - 8, Math.max(24, y - (v[1] / L) * 20 + 5))} textAnchor="middle">
        {text}
      </text>
    )
  }
  // stage 3: points of U Sigma V^T applied to the circle sit on the ellipse
  const recon = useMemo(() => {
    const [v1, v2] = f.v
    const [u1, u2] = f.u
    return circ
      .filter((_, i) => i % 6 === 0)
      .map((p): Vec2 => {
        const c1 = v1[0] * p[0] + v1[1] * p[1]
        const c2 = v2[0] * p[0] + v2[1] * p[1]
        return [u1[0] * f.sigma[0] * c1 + u2[0] * f.sigma[1] * c2, u1[1] * f.sigma[0] * c1 + u2[1] * f.sigma[1] * c2]
      })
  }, [f, circ])

  const setMatrix = (m: Mat2, id: string) => {
    setA(m)
    setDrafts(m.map((x) => String(Math.round(x * 1e4) / 1e4)))
    setPreset(id)
  }
  const onCell = (i: number, s: string) => {
    const next = drafts.slice()
    next[i] = s
    setDrafts(next)
    const nums = next.map((x) => (x.trim() === '' ? NaN : Number(x)))
    if (nums.every(Number.isFinite)) {
      setA(nums as unknown as Mat2)
      setPreset('custom')
    }
  }
  const showOut = stage >= 1
  const aria = `Stage ${stage + 1} of 4: ${STAGES[stage]}. Singular values ${fmt(f.sigma[0])} and ${fmt(f.sigma[1])}.`

  return (
    <Widget title="Build the SVD from AᵀA" id="a2-svd-ata" ref={anim.ref}>
      <div className="a2-mat controls">
        <Select
          label="Matrix"
          value={preset}
          options={[...PRESETS.map((p) => ({ value: p.id, label: p.label })), { value: 'custom', label: 'custom' }]}
          onChange={(id) => {
            const p = PRESETS.find((q) => q.id === id)
            if (p) setMatrix(p.m, id)
          }}
        />
        <div className="a2-cells" role="group" aria-label="Matrix entries">
          {NAMES.map((n, i) => (
            <label key={n}>
              {n}
              <input type="number" step={0.1} aria-label={n} value={drafts[i]} onChange={(e) => onCell(i, e.target.value)} />
            </label>
          ))}
        </div>
      </div>
      <svg className="a2-svg" viewBox={`0 0 ${SIZE} 380`} role="img" aria-label={aria}>
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path className="ah-acc" d="M0,0 L10,5 L0,10 z" />
          </marker>
          <marker id={`${uid}h`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path className="ah-heat" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <line className="a2-axis" x1={10} x2={SIZE - 10} y1={cy} y2={cy} />
        <line className="a2-axis" x1={cx} x2={cx} y1={30} y2={350} />
        <text className="t t-s a2-ax" x={12} y={22}>
          {showOut ? 'output plane: the ellipse A(circle)' : 'input plane: the unit circle'}
        </text>
        {showOut ? <path className="a2-circle" d={ellipse + 'Z'} /> : <path className="a2-circle" d={unit + 'Z'} />}
        {showOut && stage >= 2 && <path className="a2-ghost" d={unit + 'Z'} />}
        {stage === 0 && (
          <>
            {arrow(f.v[0], 'a2-x', 'a')}
            {arrow(f.v[1], 'a2-sx', 'h')}
            {label(f.v[0], 'v₁', 'a2-lab-x')}
            {label(f.v[1], 'v₂', 'a2-lab-sx')}
          </>
        )}
        {stage === 1 && (
          <>
            {arrow(f.Av[0], 'a2-x', 'a')}
            {arrow(f.Av[1], 'a2-sx', 'h')}
            {label(f.Av[0], 'Av₁', 'a2-lab-x')}
            {label(f.Av[1], 'Av₂', 'a2-lab-sx')}
          </>
        )}
        {stage >= 2 && (
          <>
            {arrow(f.Av[0], 'a2-right', 'a')}
            {arrow(f.Av[1], 'a2-right', 'h')}
            {arrow(f.u[0], 'a2-x', 'a')}
            {arrow(f.u[1], 'a2-sx', 'h')}
            {label(f.u[0], 'u₁', 'a2-lab-x')}
            {label(f.u[1], 'u₂', 'a2-lab-sx')}
          </>
        )}
        {stage === 3 && recon.map((p, i) => <circle key={i} className="a2-dot" cx={P(p)[0]} cy={P(p)[1]} r={3} />)}
      </svg>
      <Controls anim={anim} showBack>
        <div className="btnrow" role="group" aria-label="Jump to stage">
          {STAGES.map((s, i) => (
            <button key={s} type="button" className={stage === i ? 'btn on' : 'btn'} onClick={() => anim.goto(i)}>
              {s}
            </button>
          ))}
        </div>
      </Controls>
      <Readout live>
        <div>AᵀA = [[{fmt(f.AtA[0])}, {fmt(f.AtA[1])}], [{fmt(f.AtA[2])}, {fmt(f.AtA[3])}]], eigenvalues λ = {fmt(f.lambda[0], 3)}, {fmt(f.lambda[1], 3)}</div>
        <div>σ = √λ = {fmt(f.sigma[0], 3)}, {fmt(f.sigma[1], 3)}; |Av₁| = {fmt(Math.hypot(...f.Av[0]), 3)}, |Av₂| = {fmt(Math.hypot(...f.Av[1]), 3)}; (Av₁)·(Av₂) = {fmt(f.Av[0][0] * f.Av[1][0] + f.Av[0][1] * f.Av[1][1], 6)}</div>
        {stage >= 2 && <div>max|UᵀU − I| = {f.orthErr.toExponential(1)}</div>}
        {stage >= 3 && <div>max|UΣVᵀ − A| = {f.reconErr.toExponential(1)}</div>}
        {f.rankDeficient && <div>σ₂ = 0: Av₂ = 0, so u₂ cannot come from Av₂ and is any unit vector perpendicular to u₁</div>}
      </Readout>
    </Widget>
  )
}
