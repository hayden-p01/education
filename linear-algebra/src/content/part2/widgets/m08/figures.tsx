import { Fig, useUid } from '../../../../components'
import { rad } from './m08Math'

type P = [number, number]
const rot = (v: P, d: number): P => [v[0] * Math.cos(rad(d)) - v[1] * Math.sin(rad(d)), v[0] * Math.sin(rad(d)) + v[1] * Math.cos(rad(d))]

function Markers({ uid }: { uid: string }) {
  return (
    <defs>
      {(['a', 'b'] as const).map((id) => (
        <marker key={id} id={`${uid}${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path className={`m08-ah-${id === 'a' ? 'a' : 'b'}`} d="M0,0 L10,5 L0,10 z" />
        </marker>
      ))}
    </defs>
  )
}

/** The standard grid next to the same grid after a 30 degree turn: unit square, and two vectors with equal length and angle. */
export function RigidTurnFig() {
  const uid = useUid()
  const k = 26
  const u: P = [2, 1]
  const w: P = [-1, 1.5]
  const panel = (cx: number, turn: number, title: string) => {
    const X = (v: P): P => {
      const r = rot(v, turn)
      return [cx + r[0] * k, 108 - r[1] * k]
    }
    const lines = [-3, -2, -1, 0, 1, 2, 3]
    const sq = ([[0, 0], [1, 0], [1, 1], [0, 1]] as P[]).map((v) => X(v).join(',')).join(' ')
    const a = X(u)
    const b = X(w)
    const o = X([0, 0])
    return (
      <g key={title}>
        {lines.map((i) => {
          const p1 = X([i, -3]); const p2 = X([i, 3]); const p3 = X([-3, i]); const p4 = X([3, i])
          return (
            <g key={i}>
              <line className="m08-grid" x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />
              <line className="m08-grid" x1={p3[0]} y1={p3[1]} x2={p4[0]} y2={p4[1]} />
            </g>
          )
        })}
        <polygon className="m08-unit" points={sq} />
        <line className="m08-arrow-a" x1={o[0]} y1={o[1]} x2={a[0]} y2={a[1]} markerEnd={`url(#${uid}a)`} />
        <line className="m08-arrow-b" x1={o[0]} y1={o[1]} x2={b[0]} y2={b[1]} markerEnd={`url(#${uid}b)`} />
        <text className="m08-tick" x={cx} y={20} textAnchor="middle">{title}</text>
        <text className="m08-tick" x={cx} y={206} textAnchor="middle">‖u‖ = 2.24, ‖w‖ = 1.80, 97°</text>
      </g>
    )
  }
  return (
    <Fig caption="The grid before and after a rigid turn (30 degrees). Every grid square is still a unit square. The vectors u (cyan) and w (magenta) keep their lengths and the 97 degree angle between them. Only their direction in the picture changed.">
      <svg className="m08-fig" viewBox="0 0 480 220" role="img" aria-label="Two grids. The right one is the left one turned by 30 degrees. The unit square, the lengths of vectors u and w and the angle between them are the same in both.">
        <Markers uid={uid} />
        {panel(120, 0, 'before')}
        {panel(360, 30, 'after a 30° turn')}
      </svg>
    </Fig>
  )
}

/** Query and key arrows rotated by their positions: the angle between them depends only on the position difference. */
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
        <line className="m08-arrow-a" x1={cx} y1={100} x2={a[0]} y2={a[1]} markerEnd={`url(#${uid}a)`} />
        <line className="m08-arrow-b" x1={cx} y1={100} x2={b[0]} y2={b[1]} markerEnd={`url(#${uid}b)`} />
        <text className="m08-tick" x={cx} y={20} textAnchor="middle">{`query at m = ${m}, key at n = ${n}`}</text>
        <text className="m08-tick" x={cx} y={192} textAnchor="middle">{`angle between them: ${(n - m) * theta + 15}°`}</text>
      </g>
    )
  }
  return (
    <Fig caption="One 2D pair of a query (cyan) and a key (magenta), each turned by an angle proportional to its position (20 degrees per position here). Moving both three positions along turns both arrows by the same 60 degrees, so the angle between them, and therefore their dot product, does not change.">
      <svg className="m08-fig" viewBox="0 0 480 205" role="img" aria-label="Two circles. Left: a query at position 1 and a key at position 3. Right: a query at position 4 and a key at position 6. Both pairs are turned by different amounts but the angle between query and key is 55 degrees in both.">
        <Markers uid={uid} />
        {panel(120, 1, 3)}
        {panel(360, 4, 6)}
      </svg>
    </Fig>
  )
}
