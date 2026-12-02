import { Fig, type Vec2 } from '../../../../components'

type P3 = readonly [number, number, number]
const O: Vec2 = [60, 240]
/** Oblique view of the unit RGB cube: R to the right, G up, B receding up and to the right. */
const proj = ([r, g, b]: P3): Vec2 => [O[0] + r * 150 + b * 70, O[1] - g * 150 - b * 70]
const corners: P3[] = [0, 1].flatMap((r) => [0, 1].flatMap((g) => [0, 1].map((b) => [r, g, b] as P3)))
const edges = corners.flatMap((a, i) => corners.slice(i + 1).filter((b) => a.filter((x, k) => x !== b[k]).length === 1).map((b) => [a, b] as const))

const C1: P3 = [0.9, 0.2, 0.1]
const C2: P3 = [0.1, 0.3, 0.9]
const MIX: P3 = [0.5, 0.25, 0.5]
const pt = (p: P3) => proj(p)

/** A pixel colour is a point in the RGB cube; blending two colours is a point on the segment between them. */
export function RgbCubeFig() {
  const a = pt(C1)
  const b = pt(C2)
  const m = pt(MIX)
  return (
    <Fig caption="The RGB cube. Colour c1 and colour c2 are 3-vectors. The blend 0.5 c1 + 0.5 c2 is the midpoint of the segment between them, and 0.8 c1 + 0.2 c2 would sit four fifths of the way along it.">
      <svg className="m01-fig-svg" viewBox="0 0 360 300" role="img" aria-label="An RGB cube with axes R, G and B, two colour points c1 and c2, and their midpoint on the segment between them.">
        {edges.map(([p, q], i) => {
          const s = pt(p)
          const e = pt(q)
          return <line key={i} className="m01-grid m01-cube" x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} />
        })}
        <text className="m01-lab m01-lab-g" x={proj([1, 0, 0])[0] + 8} y={proj([1, 0, 0])[1] + 16}>R</text>
        <text className="m01-lab m01-lab-g" x={proj([0, 1, 0])[0] - 22} y={proj([0, 1, 0])[1] + 4}>G</text>
        <text className="m01-lab m01-lab-g" x={proj([0, 0, 1])[0] - 20} y={proj([0, 0, 1])[1] - 8}>B</text>
        <line className="m01-path-std" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <circle className="m01-dot-a" cx={a[0]} cy={a[1]} r={6} />
        <circle className="m01-dot-b" cx={b[0]} cy={b[1]} r={6} />
        <circle className="m01-dot-r" cx={m[0]} cy={m[1]} r={6} />
        <text className="m01-lab m01-lab-a" x={a[0] + 10} y={a[1] + 18}>c1</text>
        <text className="m01-lab m01-lab-b" x={b[0] - 4} y={b[1] - 12}>c2</text>
        <text className="m01-lab m01-lab-r" x={m[0] + 12} y={m[1] + 4}>mix</text>
      </svg>
    </Fig>
  )
}
