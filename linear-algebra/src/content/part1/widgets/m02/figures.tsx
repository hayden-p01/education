import { Fig, apply, type Mat2, type Vec2 } from '../../../../components'
import { F_SHAPE, UNIT_SQUARE } from '../gridTransformMath'

const S = 30
const KS = [-3, -2, -1, 0, 1, 2, 3]

/** Two panels: a linear map keeps the origin, a shift of every point moves it. */
export function ShiftFig() {
  const L: Mat2 = [1, 0.5, 0.3, 1]
  const px = (cx: number, p: Vec2) => `${cx + S * p[0]},${100 - S * p[1]}`
  const lines = (cx: number, f: (p: Vec2) => Vec2, cls: string) =>
    KS.flatMap((k) => [
      <line key={`v${k}`} className={cls} x1={cx + S * f([k, -3.5])[0]} y1={100 - S * f([k, -3.5])[1]} x2={cx + S * f([k, 3.5])[0]} y2={100 - S * f([k, 3.5])[1]} />,
      <line key={`h${k}`} className={cls} x1={cx + S * f([-3.5, k])[0]} y1={100 - S * f([-3.5, k])[1]} x2={cx + S * f([3.5, k])[0]} y2={100 - S * f([3.5, k])[1]} />,
    ])
  const f = (cx: number, g: (p: Vec2) => Vec2) => F_SHAPE.map((p) => px(cx, g(p))).join(' ')
  const ident = (p: Vec2): Vec2 => p
  const lin = (p: Vec2) => apply(L, p)
  const shift = (p: Vec2): Vec2 => [p[0] + 1, p[1]]
  return (
    <Fig caption="Left: a linear map bends the grid but the origin (filled dot) stays put. Right: shifting every point right by 1 keeps every line straight, parallel and evenly spaced, but the origin (hollow ring) lands on a new point (filled dot), so the shift is not linear.">
      <svg className="m02-svg" viewBox="0 0 480 200" role="img" aria-label="Two panels. On the left a grid transformed by a matrix with its origin unchanged. On the right the same grid shifted one unit to the right, so the origin has moved.">
        <defs>
          <clipPath id="m02-shift-l"><rect x={2} y={2} width={236} height={196} /></clipPath>
          <clipPath id="m02-shift-r"><rect x={242} y={2} width={236} height={196} /></clipPath>
        </defs>
        <g clipPath="url(#m02-shift-l)">
          {lines(120, ident, 'm02-grid')}
          {lines(120, lin, 'm02-tgrid')}
          <polygon className="m02-ghost" points={f(120, ident)} />
          <polygon className="m02-shape" points={f(120, lin)} />
          <circle className="m02-dot1" cx={120} cy={100} r={5} />
        </g>
        <g clipPath="url(#m02-shift-r)">
          {lines(360, ident, 'm02-grid')}
          {lines(360, shift, 'm02-tgrid')}
          <polygon className="m02-ghost" points={f(360, ident)} />
          <polygon className="m02-shape" points={f(360, shift)} />
          <circle className="m02-ring" cx={360} cy={100} r={6} />
          <circle className="m02-dot1" cx={360 + S} cy={100} r={5} />
        </g>
        <rect className="m02-frame" x={2} y={2} width={236} height={196} />
        <rect className="m02-frame" x={242} y={2} width={236} height={196} />
        <text className="m02-lab m02-lab-mute" x={120} y={20} textAnchor="middle">linear: origin stays</text>
        <text className="m02-lab m02-lab-mute" x={360} y={20} textAnchor="middle">shift: origin moves</text>
      </svg>
    </Fig>
  )
}

/** Tiny before and after picture of one map: dotted F and unit square, and the mapped ones. */
export function MiniMap({ m, label }: { m: Mat2; label: string }) {
  const s = 20
  const p = (v: Vec2) => {
    const q = apply(m, v)
    return `${(26 + s * q[0]).toFixed(1)},${(46 - s * q[1]).toFixed(1)}`
  }
  const o = (v: Vec2) => `${26 + s * v[0]},${46 - s * v[1]}`
  return (
    <svg className="m02-mini" viewBox="0 0 72 72" role="img" aria-label={label}>
      <rect className="m02-frame" x={0.5} y={0.5} width={71} height={71} />
      <polygon className="m02-ghost" points={F_SHAPE.map(o).join(' ')} />
      <polygon className="m02-sq" points={UNIT_SQUARE.map(p).join(' ')} />
      <polygon className="m02-shape" points={F_SHAPE.map(p).join(' ')} />
    </svg>
  )
}
