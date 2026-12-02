import { Link } from 'react-router-dom'
import { Fig } from '../../../../components'

type Node = { id: string; to: string }
const rows: { label: string; nodes: Node[] }[] = [
  { label: 'Part 1', nodes: [['01', '01-vectors-and-spaces'], ['02', '02-matrix-as-function'], ['02T', '02t-arrays-and-tensors'], ['03', '03-determinant'], ['04', '04-solving-ax-b'], ['05A', '05a-column-and-null-space'], ['05B', '05b-four-subspaces']].map(([id, p]) => ({ id, to: `/course/${p}` })) },
  { label: 'Part 2', nodes: [['06', '06-dot-products-and-projection'], ['07', '07-least-squares'], ['08', '08-orthogonal-matrices'], ['09', '09-change-of-basis']].map(([id, p]) => ({ id, to: `/course/${p}` })) },
  { label: 'Part 3', nodes: [['10A', '10a-eigenvectors'], ['10B', '10b-eigenvalues-in-action'], ['11', '11-symmetric-matrices'], ['12A', '12a-svd'], ['12B', '12b-using-the-svd'], ['13', '13-pca-and-low-rank']].map(([id, p]) => ({ id, to: `/course/${p}` })) },
  { label: 'Part 4', nodes: [['14', '14-derivative-is-linear'], ['15A', '15a-matrix-gradients'], ['15B', '15b-backprop'], ['16A', '16a-curvature-and-newton'], ['16B', '16b-gauss-newton-and-lm'], ['17', '17-numerics']].map(([id, p]) => ({ id, to: `/course/${p}` })) },
]
const deep: Node[] = [{ id: 'D1', to: '/deep/camera-matrix' }, { id: 'D2', to: '/deep/fourier' }, { id: 'D3', to: '/deep/neural-networks' }]

const W = 50
const H = 28
const X0 = 62
const GAP = 8
const ROW = 46

function Box({ n, x, y, band }: { n: Node; x: number; y: number; band: string }) {
  return (
    <Link to={n.to} aria-label={`Lesson ${n.id}`}>
      <rect className={`m00-node ${band}`} x={x} y={y} width={W} height={H} rx={6} />
      <text className="m00-ntext" x={x + W / 2} y={y + H / 2 + 5} textAnchor="middle">{n.id}</text>
    </Link>
  )
}

/** The route as four bands of lesson links in reading order, plus the deep dives. */
export function RouteFig() {
  return (
    <Fig caption="The 23 lessons after this one, in reading order, one row per part, and the three deep dives below them. Each box is a link. Every lesson lists its own prerequisites at the top, and none depends on a later lesson.">
      <svg className="m00-fig-svg" viewBox="0 0 480 226" role="img" aria-label="Four rows of lesson boxes for Parts 1 to 4 and a bottom row of three deep dives, each box linking to its lesson.">
        {rows.map((r, i) => (
          <g key={r.label}>
            <text className="m00-rowlab" x={4} y={i * ROW + 24}>{r.label}</text>
            {r.nodes.map((n, j) => <Box key={n.id} n={n} x={X0 + j * (W + GAP)} y={i * ROW + 6} band={`b${i + 1}`} />)}
          </g>
        ))}
        <text className="m00-rowlab" x={4} y={4 * ROW + 24}>Deep</text>
        {deep.map((n, j) => <Box key={n.id} n={n} x={X0 + j * (W + GAP)} y={4 * ROW + 6} band="b5" />)}
      </svg>
    </Fig>
  )
}
