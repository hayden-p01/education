import { Fig } from '../../../../components'

/** The shear: one eigen line, and every other point slides along it. */
export function ShearFig() {
  const O = [60, 150] as const
  const U = 52
  const P = (x: number, y: number) => `${O[0] + x * U},${O[1] - y * U}`
  const pts = [0, 1, 2, 3].map((k) => [k, 1] as const)
  return (
    <Fig caption={<>The shear sends (0, 1) to (1, 1), then (2, 1), then (3, 1). The x axis is the only line the shear maps onto itself. The point climbs along y = 1 and never settles into a second eigen direction.</>}>
      <svg viewBox="0 0 280 190" role="img" aria-label="The shear matrix applied repeatedly: the point (0,1) moves to (1,1), (2,1) and (3,1), sliding sideways along the line y = 1 while the x axis stays fixed.">
        <line className="m10b-axis" x1={20} y1={O[1]} x2={270} y2={O[1]} />
        <line className="m10b-axis" x1={O[0]} y1={20} x2={O[0]} y2={170} />
        <line className="m10b-e1" x1={20} y1={O[1]} x2={270} y2={O[1]} />
        <polyline className="m10b-path" points={pts.map(([x, y]) => P(x, y)).join(' ')} />
        {pts.map(([x, y], i) => (
          <circle key={i} className={i === 0 ? 'm10b-p0' : 'm10b-pt'} cx={O[0] + x * U} cy={O[1] - y * U} r={5} />
        ))}
        <text className="t t-b m10b-lab m10b-e1-t" x={222} y={O[1] + 18} textAnchor="middle">v₁ (x axis)</text>
        <text className="t m10b-lab" x={O[0] + 6} y={O[1] - U - 10} textAnchor="start">x₀</text>
        <text className="t m10b-lab" x={O[0] + 3 * U} y={O[1] - U - 10} textAnchor="middle">x₃</text>
      </svg>
    </Fig>
  )
}
