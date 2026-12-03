import { Fig, useUid } from '../../../../components'

const U = 50
const OX = 40
const OY = 190
const P = (x: number, y: number) => `${OX + x * U},${OY - y * U}`
const poly = (...pts: [number, number][]) => pts.map(([x, y]) => P(x, y)).join(' ')

/** Bounding-rectangle picture for det = ad - bc with a = 3, b = 1, c = 1, d = 2. */
export function AdBcFig() {
  return (
    <Fig caption={<>Columns (a, c) = (3, 1) and (b, d) = (1, 2). The bounding rectangle is 4 by 3 = 12. The magenta triangles and the grey rectangles are the pieces to remove: 1.5 + 1.5 + 1 + 1 + 1 + 1 = 7. What is left, 12 − 7 = 5, equals ad − bc = 6 − 1.</>}>
      <svg viewBox="0 0 280 210" role="img" aria-label="A parallelogram with corners at the origin, (3,1), (4,3) and (1,2) inside the 4 by 3 rectangle. The four corner pieces are two pairs of triangles and two small rectangles.">
        <polygon className="m03-tri" points={poly([0, 0], [3, 0], [3, 1])} />
        <polygon className="m03-tri" points={poly([3, 1], [4, 1], [4, 3])} />
        <polygon className="m03-tri" points={poly([0, 0], [0, 2], [1, 2])} />
        <polygon className="m03-tri" points={poly([1, 2], [1, 3], [4, 3])} />
        <polygon className="m03-rect" points={poly([3, 0], [4, 0], [4, 1], [3, 1])} />
        <polygon className="m03-rect" points={poly([0, 2], [1, 2], [1, 3], [0, 3])} />
        <polygon className="m03-para" points={poly([0, 0], [3, 1], [4, 3], [1, 2])} />
        <rect x={OX} y={OY - 3 * U} width={4 * U} height={3 * U} className="s-line m03-box" />
        <text className="t t-s m03-lab1" x={OX + 1.5 * U} y={OY + 16} textAnchor="middle">a = 3</text>
        <text className="t t-s m03-lab2" x={OX + 3.5 * U} y={OY + 16} textAnchor="middle">b = 1</text>
        <text className="t t-s m03-lab1" x={OX - 6} y={OY - 0.5 * U + 4} textAnchor="end">c</text>
        <text className="t t-s m03-lab2" x={OX - 6} y={OY - 1.5 * U + 4} textAnchor="end">d</text>
        <text className="t t-s" x={OX + 2 * U} y={OY - 1.5 * U + 4} textAnchor="middle">area 5</text>
      </svg>
    </Fig>
  )
}

/** A singular matrix: two inputs, one output. A = [[1, 2], [0.5, 1]], so A (2, 0) = A (0, 1) = (2, 1). */
export function CollapseFig() {
  const uid = useUid()
  const s = 40
  const lx = 100
  const rx = 360
  const cy = 100
  const L = (x: number, y: number) => ({ x: lx + x * s, y: cy - y * s })
  const R = (x: number, y: number) => ({ x: rx + x * s, y: cy - y * s })
  const p = L(2, 0)
  const q = L(0, 1)
  const out = R(2, 1)
  const e1 = R(-2.4, -1.2)
  const e2 = R(2.4, 1.2)
  return (
    <Fig caption="Left: the input plane. The points (2, 0) and (0, 1) differ by (2, −1). Right: the output plane. The matrix with columns (1, 0.5) and (2, 1) squeezes the whole plane onto the green line, so both inputs land on the single point (2, 1). The amber dashed segment is the crushed direction: everything along it goes to one point.">
      <svg viewBox="0 0 480 210" role="img" aria-label="Left, an input plane with two marked points. Right, an output plane where the whole plane has collapsed onto a line and both points land on the same spot.">
        <defs>
          <marker id={`${uid}ar`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m03-ah2" d="M0,0 L10,5 L0,10 z" /></marker>
        </defs>
        <line className="s-grid" x1={lx - 90} y1={cy} x2={lx + 90} y2={cy} />
        <line className="s-grid" x1={lx} y1={cy - 80} x2={lx} y2={cy + 80} />
        <line className="s-grid" x1={rx - 90} y1={cy} x2={rx + 90} y2={cy} />
        <line className="s-grid" x1={rx} y1={cy - 80} x2={rx} y2={cy + 80} />
        <line className="m03-dash" x1={p.x} y1={p.y} x2={q.x} y2={q.y} />
        <circle className="m03-dot1" cx={p.x} cy={p.y} r={6} />
        <circle className="m03-dot2" cx={q.x} cy={q.y} r={6} />
        <text className="t t-s t-sym-d" x={p.x + 4} y={p.y + 18} textAnchor="middle">p</text>
        <text className="t t-s t-sym-d" x={q.x - 12} y={q.y - 4} textAnchor="end">q</text>
        <text className="t t-s t-sym-e" x={(p.x + q.x) / 2 + 8} y={(p.y + q.y) / 2 - 8}>crushed</text>
        <line className="m03-squash" x1={e1.x} y1={e1.y} x2={e2.x} y2={e2.y} />
        <circle className="m03-dot3" cx={out.x} cy={out.y} r={7} />
        <text className="t t-s t-sym-c" x={out.x - 10} y={out.y - 12} textAnchor="end">Ap = Aq</text>
        <text className="t t-s" x={lx} y={14} textAnchor="middle">input plane</text>
        <text className="t t-s" x={rx} y={14} textAnchor="middle">output plane</text>
        <line className="m03-flow" x1={196} y1={cy} x2={250} y2={cy} markerEnd={`url(#${uid}ar)`} />
        <text className="t t-s" x={223} y={cy - 8} textAnchor="middle">A</text>
      </svg>
    </Fig>
  )
}
