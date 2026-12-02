import { Fig, useUid } from '../../../../components'

type P = readonly [number, number]
const poly = (pts: readonly P[], ox: number, oy: number, k: number) => pts.map(([x, y]) => `${(ox + k * x).toFixed(1)},${(oy - k * y).toFixed(1)}`).join(' ')

/** Two zooms in a row: the unit square, its image under J_f, and the image of that under J_g (worked example of the chain rule). */
export function ChainFig() {
  const uid = useUid()
  const sq: P[] = [[0, 0], [1, 0], [1, 1], [0, 1]]
  // columns of J_f = [[2,1],[1,2]] are (2,1) and (1,2); columns of J_g J_f = [[6,6],[6,9]] are (6,6) and (6,9)
  const pf: P[] = [[0, 0], [2, 1], [3, 3], [1, 2]]
  const pg: P[] = [[0, 0], [6, 6], [12, 15], [6, 9]]
  const arrow = (x1: number, x2: number, label: string) => (
    <g>
      <line className="m14-arrow" x1={x1} y1={95} x2={x2} y2={95} markerEnd={`url(#${uid}a)`} />
      <text className="m14-lab" x={(x1 + x2) / 2} y={82} textAnchor="middle">
        {label}
      </text>
    </g>
  )
  return (
    <Fig caption="Chain rule on the worked example, drawn at three different scales. The unit square of input steps goes through J_f at (1, 1), which is [[2, 1], [1, 2]] and has determinant 3. The result goes through J_g at (2, 2), which is [[2, 2], [1, 4]] and has determinant 6. The composite parallelogram is spanned by the columns of the product, (6, 6) and (6, 9), with determinant 18 = 3 times 6.">
      <svg className="m14-fig" viewBox="0 0 480 180" role="img" aria-label="Three panels. A unit square becomes a parallelogram of area 3 after J_f, then a larger parallelogram of area 18 after J_g.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path fill="currentColor" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <polygon className="m14-sq" points={poly(sq, 20, 150, 55)} />
        <polygon className="m14-sq2" points={poly(pf, 170, 150, 26)} />
        <polygon className="m14-sq3" points={poly(pg, 352, 165, 9)} />
        {arrow(88, 150, 'J_f')}
        {arrow(262, 340, 'J_g')}
        <text className="m14-tick" x={48} y={172} textAnchor="middle">
          area 1
        </text>
        <text className="m14-tick" x={210} y={172} textAnchor="middle">
          area 3
        </text>
        <text className="m14-tick" x={400} y={176} textAnchor="middle">
          area 18
        </text>
      </svg>
    </Fig>
  )
}

/** Same (r, theta) cell at two radii: equal rectangles in (r, theta), unequal patches in (x, y). */
export function PolarCellsFig() {
  const dr = 0.4
  const dt = (20 * Math.PI) / 180
  const t0 = (30 * Math.PI) / 180
  const cells = [1, 2.6]
  const k = 62
  const ox = 200
  const oy = 160
  const sector = (r0: number) => {
    const pts: P[] = []
    for (let i = 0; i <= 8; i++) pts.push([(r0 + dr) * Math.cos(t0 + (dt * i) / 8), (r0 + dr) * Math.sin(t0 + (dt * i) / 8)])
    for (let i = 8; i >= 0; i--) pts.push([r0 * Math.cos(t0 + (dt * i) / 8), r0 * Math.sin(t0 + (dt * i) / 8)])
    return pts
  }
  const area = (r0: number) => (r0 + dr / 2) * dr * dt
  const rx = (r: number) => 22 + r * 46
  const ty = (deg: number) => 150 - (deg - 30) * 4
  return (
    <Fig caption="The same cell of size 0.4 in r by 20 degrees in theta, placed at r = 1 and at r = 2.6. In the (r, theta) plane (left) the two rectangles are identical. In the (x, y) plane (right) the far one covers 2.3 times the area, matching the factor r (2.8 divided by 1.2).">
      <svg className="m14-fig" viewBox="0 0 480 180" role="img" aria-label="Left: two identical rectangles in the r-theta plane. Right: the two matching patches in the x-y plane, where the patch at larger radius is much bigger.">
        <line className="m14-axis" x1={22} y1={150} x2={150} y2={150} />
        <line className="m14-axis" x1={22} y1={30} x2={22} y2={150} />
        {cells.map((r0) => (
          <rect key={r0} className="m14-cell" x={rx(r0)} y={ty(50)} width={dr * 46} height={80} />
        ))}
        <text className="m14-tick" x={86} y={172} textAnchor="middle">
          r
        </text>
        <text className="m14-tick" x={12} y={92} textAnchor="middle">
          θ
        </text>
        <line className="m14-axis" x1={ox} y1={oy} x2={ox + 3 * k} y2={oy} />
        <line className="m14-axis" x1={ox} y1={oy} x2={ox} y2={30} />
        {cells.map((r0) => (
          <polygon key={r0} className="m14-sq2" points={poly(sector(r0), ox, oy, k)} />
        ))}
        <text className="m14-tick" x={ox + 40} y={82} textAnchor="middle">
          {`area ${area(1).toFixed(2)}`}
        </text>
        <text className="m14-tick" x={ox + 190} y={60} textAnchor="middle">
          {`area ${area(2.6).toFixed(2)}`}
        </text>
      </svg>
    </Fig>
  )
}
