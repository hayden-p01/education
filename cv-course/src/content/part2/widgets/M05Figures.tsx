import { Fig, useUid } from '../../../components'
import './m45.css'

const HUNGARIAN_COST = [
  [0.4, 2.1, 2.5],
  [1.1, 1.9, 2.2],
  [2.0, 0.5, 1.8],
  [1.7, 0.9, 2.4],
  [2.6, 2.2, 0.3],
  [2.3, 1.5, 0.8],
]
const MATCH = [0, -1, 1, -1, 2, -1] // query -> gt, -1 = no object

export function HungarianFigure() {
  const id = useUid()
  const qx = 90
  const gx = 330
  const qy = (i: number) => 34 + i * 40
  const gy = (j: number) => 74 + j * 70
  const nx = 560
  return (
    <Fig
      wide
      caption={
        <>
          <strong>Set prediction.</strong> Six queries each propose one box. The matching cost for query i and object j is class cost plus L1 plus GIoU cost (numbers on the edges; lower is better).
          The Hungarian algorithm picks the one-to-one assignment with the lowest total (cyan, total 1.2). Query 4 also liked object B (cost 0.9) but it lost the tie to query 3, so it is trained
          to say "no object". Because training punishes duplicates, inference needs no NMS.
        </>
      }
    >
      <svg viewBox="0 0 640 270" role="img" aria-label="A bipartite graph. Six object queries on the left, three ground-truth boxes in the middle. Faint edges show every matching cost; cyan edges show the optimal one-to-one assignment of queries 1, 3 and 5 to the three objects. The other three queries are sent to a no-object node on the right.">
        <defs>
          <marker id={`${id}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
            <path className="ah" d="M0,1 L9,5 L0,9 z" />
          </marker>
        </defs>
        {HUNGARIAN_COST.map((row, i) =>
          row.map((_, j) => (
            <line key={`${i}-${j}`} className="s-grid" style={{ opacity: MATCH[i] === j ? 0 : 0.8 }} x1={qx + 14} y1={qy(i)} x2={gx - 14} y2={gy(j)} />
          )),
        )}
        {MATCH.map((j, i) =>
          j >= 0 ? (
            <g key={i}>
              <line className="s-lineacc" style={{ filter: 'none' }} x1={qx + 14} y1={qy(i)} x2={gx - 14} y2={gy(j)} />
              <text className="lbl t-acc" x={(qx + gx) / 2 + 12 * (i - 2) + 4} y={(qy(i) + gy(j)) / 2 - 4}>
                {HUNGARIAN_COST[i][j].toFixed(1)}
              </text>
            </g>
          ) : (
            <line key={i} className="s-line s-dash" x1={qx + 14} y1={qy(i)} x2={nx - 20} y2={134} markerEnd={`url(#${id}a)`} style={{ opacity: 0.5 }} />
          ),
        )}
        {HUNGARIAN_COST.map((_, i) => (
          <g key={i}>
            <circle className={MATCH[i] >= 0 ? 's-acc' : 's-box'} cx={qx} cy={qy(i)} r={14} />
            <text className="t t-s mid" x={qx} y={qy(i) + 4}>
              q{i + 1}
            </text>
          </g>
        ))}
        {['A', 'B', 'C'].map((g, j) => (
          <g key={g}>
            <rect className="s-ok" x={gx - 14} y={gy(j) - 14} width={28} height={28} rx={4} />
            <text className="t t-s mid" x={gx} y={gy(j) + 4}>
              {g}
            </text>
          </g>
        ))}
        <rect className="s-mute" x={nx - 20} y={110} width={80} height={48} rx={6} />
        <text className="t t-s mid" x={nx + 20} y={131}>
          no object
        </text>
        <text className="t t-s mid" x={nx + 20} y={146}>
          (∅ class)
        </text>
        <text className="t t-s mid" x={qx} y={262}>
          6 queries
        </text>
        <text className="t t-s mid" x={gx} y={262}>
          3 ground truth
        </text>
      </svg>
    </Fig>
  )
}

export function SahiFigure() {
  const W = 440
  const H = 200
  const X = 20
  const Y = 20
  const tw = 200
  const th = 120
  const xs = [0, 160, 240]
  const ys = [0, 80]
  const tiles = ys.flatMap((y0, r) => xs.map((x0, c) => ({ x0, y0, r, c })))
  const prods: [number, number, number, number][] = []
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 14; c++) prods.push([14 + c * 30 + (r % 2) * 4, 18 + r * 44, 22, 36])
  const seam: [number, number, number, number] = [185, 62, 215, 98]
  return (
    <Fig
      wide
      caption={
        <>
          <strong>Sliced inference.</strong> A 440 x 200 shelf photo is cut into 200 x 120 tiles with 20 percent overlap (offsets x0 in 0, 160, 240 and y0 in 0, 80). The product at the seam is cut by the
          right edge of tile (0, 0), which produces a truncated box (dashed magenta). Tile (0, 1), starting at x0 = 160, sees it whole. After shifting each tile's boxes by (x0, y0) back into full-image coordinates, merge them. Plain IoU would not remove the fragment (it is small, so its IoU with the whole box is low). Merging on intersection over the smaller box does, and keeps the whole box.
        </>
      }
    >
      <svg viewBox="0 0 640 262" role="img" aria-label="A wide shelf image with rows of small products, overlaid by an overlapping grid of six tiles. One product sits on the right edge of the first tile and is cut by it; the neighbouring tile sees it fully. On the right, a four step list explains slicing, detecting, shifting and merging.">
        <rect className="s-panel" x={X} y={Y} width={W} height={H} />
        {prods.map((p, i) => (
          <rect key={i} className="s-box" x={X + p[0]} y={Y + p[1]} width={p[2]} height={p[3]} rx={2} />
        ))}
        <rect className="s-ok" x={X + seam[0]} y={Y + seam[1]} width={seam[2] - seam[0]} height={seam[3] - seam[1]} />
        {tiles.map((t) => (
          <rect
            key={`${t.r}-${t.c}`}
            className={(t.r + t.c) % 2 === 0 ? 's-lineacc' : 's-line'}
            style={{ filter: 'none', opacity: t.r === 0 && t.c < 2 ? 1 : 0.45 }}
            x={X + t.x0}
            y={Y + t.y0}
            width={tw}
            height={th}
            fill="none"
            strokeDasharray={(t.r + t.c) % 2 === 0 ? undefined : '5 3'}
          />
        ))}
        {/* truncated detection in tile (0,0): clipped at x = 200 */}
        <rect className="s-heat s-dash s-none" style={{ fill: 'none', strokeWidth: 2 }} x={X + 185} y={Y + 62} width={15} height={36} />
        <text className="t t-s t-heat" x={X + 100} y={Y + H + 16}>
          fragment from tile (0,0)
        </text>
        <text className="t t-s t-acc" x={X + 100} y={Y + H + 32}>
          whole box from tile (0,1), kept
        </text>
        <text className="t t-s" x={X} y={12}>
          tiles (x0, y0) alternate solid and dashed
        </text>
        {[
          ['1', 'cut the image into', 'overlapping tiles'],
          ['2', 'run the detector on', 'each tile at full size'],
          ['3', 'shift boxes by the', 'tile offset (x0, y0)'],
          ['4', 'merge across tiles', 'with IOS, see below'],
        ].map(([n, a, b], i) => (
          <text key={n} className="t t-s" x={466} y={50 + i * 44}>
            <tspan x={466} className="t-acc">{n}</tspan>
            <tspan x={484}>{a}</tspan>
            <tspan x={484} dy={14}>{b}</tspan>
          </text>
        ))}
      </svg>
    </Fig>
  )
}
