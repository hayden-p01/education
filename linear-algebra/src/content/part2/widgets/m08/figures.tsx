import { Fig, useUid } from '../../../../components'
import { rad } from './m08Math'

type P = [number, number]
const rot = (v: P, d: number): P => [v[0] * Math.cos(rad(d)) - v[1] * Math.sin(rad(d)), v[0] * Math.sin(rad(d)) + v[1] * Math.cos(rad(d))]

function Markers({ uid, ids }: { uid: string; ids: readonly ('q' | 'fg' | 'ghost')[] }) {
  return (
    <defs>
      {ids.map((id) => (
        <marker key={id} id={`${uid}${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path className={`m08-ah-${id === 'fg' ? 'out' : id}`} d="M0,0 L10,5 L0,10 z" />
        </marker>
      ))}
    </defs>
  )
}

/**
 * A mirror built from a shadow. x is neutral, the unit vector v (the mirror's normal ruler) is a (teal),
 * the shadow of x on v is c (green), and the mirror image Hx is neutral and dashed.
 */
export function MirrorFig() {
  const uid = useUid()
  const k = 48
  const O: P = [190, 112]
  const X = (p: P): P => [O[0] + p[0] * k, O[1] - p[1] * k]
  const x: P = [2, 1]
  const s: P = [1.5, 1.5]
  const mid: P = [0.5, -0.5]
  const hx: P = [-1, -2]
  const v: P = [Math.SQRT1_2, Math.SQRT1_2]
  const [ox, oy] = O
  const line = (p: P, q: P, cls: string, marker?: string) => {
    const a = X(p)
    const b = X(q)
    return <line className={cls} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} markerEnd={marker ? `url(#${uid}${marker})` : undefined} />
  }
  const m1 = X([-1.2, 1.2])
  const m2 = X([1.8, -1.8])
  return (
    <Fig caption="A mirror from a shadow. The shadow of x on the unit vector v (green) is the part the mirror flips. Subtracting it once lands on the mirror line, and subtracting it twice lands at the mirror image Hx.">
      <svg className="m08-fig" viewBox="0 0 480 230" role="img" aria-label="A vector x pointing right and up, a unit vector v at 45 degrees, and the green shadow of x on v. A dashed mirror line runs perpendicular to v through the origin. A dashed segment from the tip of x runs parallel to v, crosses the mirror line at the point x minus one shadow, and ends at Hx, which points left and down.">
        <Markers uid={uid} ids={['q', 'fg', 'ghost']} />
        <line className="m08-mirror" x1={m1[0]} y1={m1[1]} x2={m2[0]} y2={m2[1]} />
        <text className="m08-lab m08-lab-fg" x={m1[0] - 4} y={m1[1] - 8} textAnchor="middle">mirror line</text>
        {line([0, 0], s, 'm08-shadow')}
        {line(x, hx, 'm08-resid')}
        {line([0, 0], hx, 'm08-ghost', 'ghost')}
        {line([0, 0], x, 'm08-arrow-out', 'fg')}
        {line([0, 0], v, 'm08-arrow-q', 'q')}
        <circle className="m08-origin" cx={ox} cy={oy} r={3} />
        <circle className="m08-foot-n" cx={X(mid)[0]} cy={X(mid)[1]} r={4.5} />
        <text className="m08-lab m08-lab-fg" x={X(x)[0] + 14} y={X(x)[1] + 4} textAnchor="start">x</text>
        <text className="m08-lab m08-lab-q" x={X(v)[0] + 12} y={X(v)[1] - 8} textAnchor="middle">v</text>
        <text className="m08-lab m08-lab-c" x={X(s)[0] + 6} y={X(s)[1] - 10} textAnchor="start">shadow of x on v</text>
        <text className="m08-lab m08-lab-fg" x={X(mid)[0] + 16} y={X(mid)[1] + 4} textAnchor="start">x minus shadow: on the mirror</text>
        <text className="m08-lab m08-lab-fg" x={X(hx)[0] + 12} y={X(hx)[1] + 4} textAnchor="start">Hx = x minus the shadow twice</text>
      </svg>
    </Fig>
  )
}

/**
 * Reading coordinates with a ruler set. The rulers q1, q2 are a (teal), b is neutral, its shadows on the rulers are c (green),
 * and the numbers read off (the coordinates, Qᵀb) are d (violet).
 */
export function RulersFig() {
  const uid = useUid()
  const k = 82
  const O: P = [170, 222]
  const X = (p: P): P => [O[0] + p[0] * k, O[1] - p[1] * k]
  const q1: P = [0.6, 0.8]
  const q2: P = [-0.8, 0.6]
  const b: P = [1, 2]
  const f1: P = [2.2 * q1[0], 2.2 * q1[1]]
  const f2: P = [0.4 * q2[0], 0.4 * q2[1]]
  const along = (q: P, t0: number, t1: number) => [X([q[0] * t0, q[1] * t0]), X([q[0] * t1, q[1] * t1])]
  const [r1a, r1b] = along(q1, -0.3, 2.7)
  const [r2a, r2b] = along(q2, -0.3, 1.5)
  const line = (p: P, q: P, cls: string, marker?: string) => {
    const a = X(p)
    const c = X(q)
    return <line className={cls} x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} markerEnd={marker ? `url(#${uid}${marker})` : undefined} />
  }
  return (
    <Fig caption="Reading b in the ruler set q₁, q₂ (teal). A perpendicular drop onto each ruler gives a shadow (green) as long as the dot product, because each ruler has length 1. The two numbers (violet) are the coordinates, and the shadows add up to b.">
      <svg className="m08-fig" viewBox="0 0 480 250" role="img" aria-label="Two perpendicular unit arrows q1 and q2, drawn as rulers through the origin. The vector b = (1, 2) has dashed perpendicular drops onto each ruler. The green shadow on q1 has length 2.2 and the green shadow on q2 has length 0.4, so the coordinates of b are 2.2 and 0.4.">
        <Markers uid={uid} ids={['q', 'fg']} />
        <line className="m08-ruler" x1={r1a[0]} y1={r1a[1]} x2={r1b[0]} y2={r1b[1]} />
        <line className="m08-ruler" x1={r2a[0]} y1={r2a[1]} x2={r2b[0]} y2={r2b[1]} />
        {line([0, 0], f1, 'm08-shadow')}
        {line([0, 0], f2, 'm08-shadow')}
        {line(b, f1, 'm08-resid')}
        {line(b, f2, 'm08-resid')}
        {line([0, 0], b, 'm08-arrow-out', 'fg')}
        {line([0, 0], q1, 'm08-arrow-q', 'q')}
        {line([0, 0], q2, 'm08-arrow-q', 'q')}
        <circle className="m08-origin" cx={O[0]} cy={O[1]} r={3} />
        <text className="m08-lab m08-lab-q" x={X(q1)[0] + 14} y={X(q1)[1] + 14} textAnchor="middle">q₁</text>
        <text className="m08-lab m08-lab-q" x={X(q2)[0] - 14} y={X(q2)[1] + 4} textAnchor="middle">q₂</text>
        <text className="m08-lab m08-lab-fg" x={X(b)[0] + 10} y={X(b)[1] + 4} textAnchor="start">b</text>
        <text className="m08-lab m08-lab-d" x={X(f1)[0] + 12} y={X(f1)[1] + 18} textAnchor="start">q₁·b = 2.2</text>
        <text className="m08-lab m08-lab-d" x={X(f2)[0] - 8} y={X(f2)[1] + 22} textAnchor="end">q₂·b = 0.4</text>
        <text className="m08-lab m08-lab-fg" x={330} y={176} textAnchor="start">Qᵀb = (2.2, 0.4)</text>
        <text className="m08-lab m08-lab-fg" x={330} y={202} textAnchor="start">b = 2.2 q₁ + 0.4 q₂</text>
      </svg>
    </Fig>
  )
}

/** Query and key arrows rotated by their positions: the angle between them depends only on the position difference. Both arrows are neutral (solid and dashed). */
export function RopeFig() {
  const uid = useUid()
  const theta = 20
  const q0: P = [1, 0]
  const k0: P = rot([1, 0], 15)
  const R = 62
  const panel = (cx: number, m: number, n: number) => {
    const q = rot(q0, m * theta)
    const k = rot(k0, n * theta)
    const pt = (v: P): P => [cx + v[0] * R, 100 - v[1] * R]
    const a = pt(q)
    const b = pt(k)
    return (
      <g key={cx}>
        <circle className="m08-axis-circle" cx={cx} cy={100} r={R} />
        <line className="m08-arrow-out" x1={cx} y1={100} x2={a[0]} y2={a[1]} markerEnd={`url(#${uid}fg)`} />
        <line className="m08-ghost" x1={cx} y1={100} x2={b[0]} y2={b[1]} markerEnd={`url(#${uid}ghost)`} />
        <text className="m08-tick" x={cx} y={20} textAnchor="middle">{`query at m = ${m}, key at n = ${n}`}</text>
        <text className="m08-tick" x={cx} y={192} textAnchor="middle">{`angle between them: ${(n - m) * theta + 15}°`}</text>
      </g>
    )
  }
  return (
    <Fig caption="One 2D pair of a query (solid) and a key (dashed), each turned by 20 degrees per position. Moving both three positions along turns both by 60 degrees, so the angle between them, and their dot product, does not change.">
      <svg className="m08-fig" viewBox="0 0 480 205" role="img" aria-label="Two circles. Left: a query at position 1 and a key at position 3. Right: a query at position 4 and a key at position 6. Both pairs are turned by different amounts but the angle between query and key is 55 degrees in both.">
        <Markers uid={uid} ids={['fg', 'ghost']} />
        {panel(120, 1, 3)}
        {panel(360, 4, 6)}
      </svg>
    </Fig>
  )
}
