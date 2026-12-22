import { Fig } from '../../../../components'

const N = 8
const basisVal = (u: number, v: number, x: number, y: number) => Math.cos(((2 * x + 1) * u * Math.PI) / 16) * Math.cos(((2 * y + 1) * v * Math.PI) / 16)

/** The 64 two-dimensional cosine basis images of an 8x8 block, ordered by frequency. */
export function DctBasisFig() {
  const cell = 7
  const gap = 3
  const size = N * cell
  const total = N * (size + gap)
  const tiles: React.ReactNode[] = []
  for (let v = 0; v < N; v++)
    for (let u = 0; u < N; u++)
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const val = basisVal(u, v, x, y)
          const pos = val >= 0
          tiles.push(
            <rect
              key={`${u}-${v}-${x}-${y}`}
              className={pos ? 'm09-dct-pos' : 'm09-dct-neg'}
              x={u * (size + gap) + x * cell}
              y={v * (size + gap) + y * cell}
              width={cell}
              height={cell}
              opacity={Math.min(1, Math.abs(val) * 0.9 + 0.05)}
            />,
          )
        }
  return (
    <Fig caption="The 64 cosine images that every 8 by 8 block is built from. Left to right the horizontal frequency rises, top to bottom the vertical one. Teal is positive, grey negative. A block's 64 DCT coefficients are its coordinates in this basis.">
      <svg className="m09-fig m09-dct" viewBox={`0 0 ${total} ${total}`} role="img" aria-label="An 8 by 8 grid of 8 by 8 cosine basis images, from flat at top left to a fine checkerboard at bottom right.">
        {tiles}
      </svg>
    </Fig>
  )
}

const U = 34 // px per unit in OneArrowFig
const head = (x: number, y: number, dx: number, dy: number, size = 9): string => {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const p = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${p(0, 0)}L${p(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${p(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

/** One arrow x = (3, 2), two rulers: the standard grid reads (3, 2), the grid of b1 = (2, 0), b2 = (1, 1) reads (0.5, 2). */
export function OneArrowFig() {
  const panel = (ox: number, kind: 'std' | 'b') => {
    const oy = 176
    const P = (a: number, b: number): [number, number] => [ox + a * U, oy - b * U]
    const lines: React.ReactNode[] = []
    const tip = P(3, 2)
    // standard grid (faint in both panels)
    for (let i = 0; i <= 5; i++) lines.push(<path key={`sx${i}`} className="m09-gstd" d={`M${P(i, 0)[0]} ${P(0, 0)[1]}V${P(0, 3.5)[1]}`} />)
    for (let j = 0; j <= 3; j++) lines.push(<path key={`sy${j}`} className="m09-gstd" d={`M${P(0, 0)[0]} ${P(0, j)[1]}H${P(5, 0)[0]}`} />)
    if (kind === 'b') {
      // b1 = (2, 0), b2 = (1, 1): lines through i b1 along b2, and through j b2 along b1
      for (let i = -1; i <= 3; i++) lines.push(<path key={`bx${i}`} className="m09-gb" d={`M${P(2 * i, 0)[0]} ${P(2 * i, 0)[1]}L${P(2 * i + 3.5, 3.5)[0]} ${P(2 * i + 3.5, 3.5)[1]}`} />)
      for (let j = 1; j <= 3; j++) lines.push(<path key={`by${j}`} className="m09-gb" d={`M${P(0, j)[0]} ${P(0, j)[1]}H${P(5, 0)[0]}`} />)
    }
    const legs: [number, number][] = kind === 'std' ? [P(0, 0), P(3, 0), tip] : [P(0, 0), P(1, 0), tip]
    const legCls = kind === 'std' ? 'm09-arrow-x' : 'm09-arrow-a'
    return (
      <g clipPath={`url(#m09-fig-clip-${kind})`}>
        {lines}
        <path className={`m09-arrow ${legCls}`} strokeDasharray="7 4" d={`M${legs[0][0]} ${legs[0][1]}L${legs[1][0]} ${legs[1][1]}L${legs[2][0]} ${legs[2][1]}`} />
        <path className="m09-arrow m09-arrow-x" strokeWidth="3.4" d={`M${P(0, 0)[0]} ${P(0, 0)[1]}L${tip[0]} ${tip[1]}`} />
        <path className="m09-tip" d={head(tip[0], tip[1], tip[0] - P(0, 0)[0], tip[1] - P(0, 0)[1])} />
        {kind === 'b' && (
          <>
            <path className="m09-arrow m09-arrow-a" d={`M${P(0, 0)[0]} ${P(0, 0)[1]}L${P(2, 0)[0]} ${P(2, 0)[1]}`} />
            <path className="f-sym-a" d={head(P(2, 0)[0], P(2, 0)[1], U, 0, 8)} />
            <path className="m09-arrow m09-arrow-a" d={`M${P(0, 0)[0]} ${P(0, 0)[1]}L${P(1, 1)[0]} ${P(1, 1)[1]}`} />
            <path className="f-sym-a" d={head(P(1, 1)[0], P(1, 1)[1], U, -U, 8)} />
          </>
        )}
      </g>
    )
  }
  return (
    <Fig caption="One arrow, two rulers. Left: the standard grid reads the arrow as (3, 2). Right: the grid of b₁ = (2, 0) and b₂ = (1, 1) reads the very same arrow as (0.5, 2), half a step along b₁ and two along b₂. The arrow did not move.">
      <svg className="m09-fig" viewBox="0 0 520 232" role="img" aria-label="The same arrow drawn on two grids. On the standard grid it is 3 steps right and 2 up. On the skew grid of b1 = (2, 0) and b2 = (1, 1) it is half a step along b1 and 2 steps along b2.">
        <defs>
          <clipPath id="m09-fig-clip-std">
            <rect x="14" y="8" width="196" height="186" />
          </clipPath>
          <clipPath id="m09-fig-clip-b">
            <rect x="274" y="8" width="196" height="186" />
          </clipPath>
        </defs>
        {panel(24, 'std')}
        {panel(284, 'b')}
        <text className="m09-lab m09-lab-fg" x="134" y="100">x</text>
        <text className="m09-lab m09-lab-fg" x="394" y="100">x</text>
        <text className="m09-lab m09-lab-d" x="75" y="192" textAnchor="middle">3</text>
        <text className="m09-lab m09-lab-d" x="136" y="146">2</text>
        <text className="m09-lab m09-lab-d" x="292" y="192" textAnchor="middle">0.5</text>
        <text className="m09-lab m09-lab-d" x="358" y="152">2</text>
        <text className="m09-lab m09-lab-a" x="330" y="192" textAnchor="middle">b₁</text>
        <text className="m09-lab m09-lab-a" x="288" y="146">b₂</text>
        <text className="m09-lab m09-lab-d" x="24" y="222">standard coordinates (3, 2)</text>
        <text className="m09-lab m09-lab-d" x="284" y="222">B-coordinates (0.5, 2)</text>
      </svg>
    </Fig>
  )
}

