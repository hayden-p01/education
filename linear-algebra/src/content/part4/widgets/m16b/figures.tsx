import { Fig } from '../../../../components'

// 3 cameras (blocks 0..2, six parameters each) and 5 points (blocks 3..7, three parameters each).
const OBS: [number, number][] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [1, 2],
  [2, 2],
  [0, 3],
  [2, 3],
  [1, 4],
  [2, 4],
]
const C = 22
const COLS = 8
const seen = new Set(OBS.map(([c, p]) => `${c}-${p}`))

/** Block sparsity of the bundle adjustment Jacobian (left) and of JᵀJ (right). */
export function BaSparsityFig() {
  const jx = 14
  const jy = 40
  const hx = 250
  const hy = 40
  const cellJ = (r: number, c: number) => ({ x: jx + c * C, y: jy + r * C })
  const cellH = (r: number, c: number) => ({ x: hx + c * C, y: hy + r * C })
  const cls = (b: number) => (b < 3 ? 'm16b-ba-cam' : 'm16b-ba-pt')
  const hFilled = (r: number, c: number) => {
    if (r === c) return true
    const [cam, pt] = r < 3 ? [r, c] : [c, r]
    if ((r < 3) === (c < 3)) return false
    return seen.has(`${cam}-${pt - 3}`)
  }
  const hs: [number, number][] = []
  for (let r = 0; r < COLS; r++) for (let c = 0; c < COLS; c++) if (hFilled(r, c)) hs.push([r, c])
  return (
    <Fig caption="Toy bundle adjustment with 3 cameras (6 pose numbers each) and 5 points (3 coordinates each). Left: the Jacobian, one block row per observation. Each row touches one camera block and one point block and nothing else. Right: the matrix J transposed times J. The camera and point diagonals are blocks, and the only off-diagonal blocks that are filled are the pairs that see each other.">
      <svg className="m16b-fig" viewBox="0 0 460 262" role="img" aria-label="Two block grids. Left, the Jacobian with 11 rows, each with two filled blocks. Right, J transpose J with filled diagonal blocks and filled camera-point blocks where a camera sees a point.">
        <text className="m16b-lab" x={jx} y={16}>
          J
        </text>
        <text className="m16b-tick" x={jx} y={34}>
          cameras
        </text>
        <text className="m16b-tick" x={jx + 3 * C + 4} y={34}>
          points
        </text>
        {OBS.map(([cam, pt], r) => {
          const a = cellJ(r, cam)
          const b = cellJ(r, 3 + pt)
          return (
            <g key={r}>
              <rect className="m16b-ba-cam" x={a.x} y={a.y} width={C - 2} height={C - 2} />
              <rect className="m16b-ba-pt" x={b.x} y={b.y} width={C - 2} height={C - 2} />
            </g>
          )
        })}
        <rect className="m16b-frame" x={jx - 1} y={jy - 1} width={COLS * C} height={OBS.length * C} />
        <text className="m16b-lab" x={hx} y={16}>
          JᵀJ
        </text>
        {hs.map(([r, c]) => {
          const p = cellH(r, c)
          return <rect key={`${r}-${c}`} className={r === c ? cls(r) : 'm16b-ba-link'} x={p.x} y={p.y} width={C - 2} height={C - 2} />
        })}
        <rect className="m16b-frame" x={hx - 1} y={hy - 1} width={COLS * C} height={COLS * C} />
        <text className="m16b-tick" x={hx} y={hy + COLS * C + 18}>
          arrowhead shape
        </text>
      </svg>
    </Fig>
  )
}
