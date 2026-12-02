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
    <Fig caption="The 64 cosine images that every 8 by 8 block is built from. Left to right the horizontal frequency rises, top to bottom the vertical one. Cyan is positive, magenta negative. A block's 64 DCT coefficients are its coordinates in this basis.">
      <svg className="m09-fig m09-dct" viewBox={`0 0 ${total} ${total}`} role="img" aria-label="An 8 by 8 grid of 8 by 8 cosine basis images, from flat at top left to a fine checkerboard at bottom right.">
        {tiles}
      </svg>
    </Fig>
  )
}
