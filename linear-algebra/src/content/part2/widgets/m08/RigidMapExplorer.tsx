import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, apply, det, dot, fmt, fmtMat, norm, useSweep, useUid, type Mat2, type Vec2 } from '../../../../components'
import { colsOf, gram2, rigidMatrix, type RigidMode } from './m08Math'

const W = 440
const H = 300
const CX = W / 2
const CY = H / 2
const K = 40 // px per unit
const X: Vec2 = [2, 1]
const Y: Vec2 = [-1, 1.5]

const MODES: { value: RigidMode; label: string }[] = [
  { value: 'rotation', label: 'Rotation' },
  { value: 'reflection', label: 'Reflection' },
  { value: 'slanted', label: 'Slanted columns (not orthogonal)' },
]

const cosBetween = (u: Vec2, v: Vec2) => dot(u, v) / (norm(u) * norm(v))
const edge = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Rotation, reflection and a "slanted" map side by side: watch lengths, angles, QᵀQ and the determinant. */
export function RigidMapExplorer() {
  const uid = useUid()
  const [mode, setMode] = useState<RigidMode>('rotation')
  const [angle, setAngle] = useState(30)
  const [slant, setSlant] = useState(0.5)
  const top = mode === 'reflection' ? 180 : 360
  const anim = useSweep({ from: 0, to: top, steps: top / 15, value: angle, setValue: setAngle })

  const M: Mat2 = rigidMatrix(mode, angle, mode === 'slanted' ? slant : 0)
  const [c1, c2] = colsOf(M)
  const G = gram2(M)
  const d = det(M)
  const xs = apply(M, X)
  const ys = apply(M, Y)
  const sx = (p: Vec2) => CX + p[0] * K
  const sy = (p: Vec2) => CY - p[1] * K
  const R = 3.6
  const lines = [-3, -2, -1, 0, 1, 2, 3]
  const gridLine = (a: Vec2, b: Vec2, key: string, cls: string) => {
    const p = apply(M, a)
    const q = apply(M, b)
    return <line key={key} className={cls} x1={sx(p)} y1={sy(p)} x2={sx(q)} y2={sy(q)} />
  }
  const square = [apply(M, [0, 0]), apply(M, [1, 0]), apply(M, [1, 1]), apply(M, [0, 1])].map((p) => `${sx(p)},${sy(p)}`).join(' ')
  const unit = [
    [0, 0],
    [K, 0],
    [K, -K],
    [0, -K],
  ]
    .map((p) => `${CX + p[0]},${CY + p[1]}`)
    .join(' ')
  const arrow = (to: Vec2, cls: string, id: string) => <line className={cls} x1={CX} y1={CY} x2={sx(to)} y2={sy(to)} markerEnd={`url(#${uid}${id})`} />
  const mirror = (angle * Math.PI) / 180
  const orth = Math.abs(G[0] - 1) + Math.abs(G[1]) + Math.abs(G[3] - 1) < 1e-9
  const g = (v: number) => fmt(v, 2)
  const verdict = orth ? (d > 0 ? 'orthogonal, det +1: a rotation' : 'orthogonal, det -1: a reflection') : 'not orthogonal: lengths and angles change'

  return (
    <Widget title="Rotation, reflection and a map that is neither" id="m08-rigid-map" ref={anim.ref}>
      <Controls anim={anim} label={mode === 'reflection' ? 'Turn the mirror line' : 'Turn the map'}>
        <Select<RigidMode>
          label="Map"
          value={mode}
          options={MODES}
          onChange={(m) => {
            setMode(m)
            anim.reset()
          }}
        />
        <Slider label={mode === 'reflection' ? 'Mirror line angle' : 'Angle'} min={0} max={top} step={5} value={angle} onChange={setAngle} unit="deg" />
        {mode === 'slanted' && <Slider label="Slant" min={0} max={1} step={0.05} value={slant} onChange={setSlant} />}
      </Controls>
      <svg
        className="m08-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`The plane after the map. Column 1 lands at (${g(c1[0])}, ${g(c1[1])}) and column 2 at (${g(c2[0])}, ${g(c2[1])}). The test vector (2, 1) has length ${g(norm(X))} before and ${g(norm(xs))} after. Determinant ${g(d)}.`}
      >
        <defs>
          {(['a', 'b', 'x', 'y'] as const).map((id) => (
            <marker key={id} id={`${uid}${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
              <path className={`m08-ah-${id}`} d="M0,0 L10,5 L0,10 z" />
            </marker>
          ))}
        </defs>
        {lines.map((i) => (
          <g key={i}>
            <line className="m08-grid0" x1={sx([i, -R])} y1={sy([i, -R])} x2={sx([i, R])} y2={sy([i, R])} />
            <line className="m08-grid0" x1={sx([-R, i])} y1={sy([-R, i])} x2={sx([R, i])} y2={sy([R, i])} />
          </g>
        ))}
        {lines.map((i) => gridLine([i, -R], [i, R], `v${i}`, i === 0 ? 'm08-grid m08-grid-axis' : 'm08-grid'))}
        {lines.map((i) => gridLine([-R, i], [R, i], `h${i}`, i === 0 ? 'm08-grid m08-grid-axis' : 'm08-grid'))}
        {mode === 'reflection' && (
          <line className="m08-mirror" x1={CX - 190 * Math.cos(mirror)} y1={CY + 190 * Math.sin(mirror)} x2={CX + 190 * Math.cos(mirror)} y2={CY - 190 * Math.sin(mirror)} />
        )}
        <polygon className="m08-unit0" points={unit} />
        <polygon className="m08-unit" points={square} />
        <line className="m08-ghost" x1={CX} y1={CY} x2={sx(X)} y2={sy(X)} />
        <line className="m08-ghost" x1={CX} y1={CY} x2={sx(Y)} y2={sy(Y)} />
        {arrow(xs, 'm08-arrow-x', 'x')}
        {arrow(ys, 'm08-arrow-y', 'y')}
        {arrow(c1, 'm08-arrow-a', 'a')}
        {arrow(c2, 'm08-arrow-b', 'b')}
        <text className="m08-lab m08-lab-a" x={edge(sx(c1) + 12, 14, W - 14)} y={edge(sy(c1) - 8, 16, H - 8)} textAnchor="middle">
          q₁
        </text>
        <text className="m08-lab m08-lab-b" x={edge(sx(c2) + 12, 14, W - 14)} y={edge(sy(c2) - 8, 16, H - 8)} textAnchor="middle">
          q₂
        </text>
      </svg>
      <Readout live>
        <div className="m08-pre">
          {`Q = ${fmtMat(M)[0]}   QᵀQ = ${fmtMat(G)[0]}\n`}
          {`    ${fmtMat(M)[1]}        ${fmtMat(G)[1]}\n`}
          {`det Q = ${g(d)}   (${verdict})\n`}
          {`‖x‖ = ${g(norm(X))} → ‖Qx‖ = ${g(norm(xs))}   ‖y‖ = ${g(norm(Y))} → ‖Qy‖ = ${g(norm(ys))}\n`}
          {`cos(x, y) = ${g(cosBetween(X, Y))} → ${g(cosBetween(xs, ys))}`}
        </div>
      </Readout>
      <p className="m08-note">
        Gray: the original unit square and the vectors x = (2, 1) and y = (−1, 1.5). Cyan and magenta are the columns q₁ and q₂, the shaded square is the image of the unit square, and the green and yellow arrows are Qx and Qy.
      </p>
    </Widget>
  )
}
