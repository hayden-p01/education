import { Fig } from '../../../components'

const arrowId = (uid: string) => `${uid}a`

/** Two frames, sparse Lucas-Kanade arrows and a dense flow field coded by direction (cyan right, amber up, magenta left, lime down). */
export function FlowFigure({ uid }: { uid: string }) {
  const id = arrowId(uid)
  const P = 150
  const gap = 14
  const ox = (i: number) => 8 + i * (P + gap)
  const oy = 26
  // object: 50 x 40 box at (46, 60) in frame t; moves by (+16, -10) in frame t+1
  const obj = { x: 46, y: 62, w: 52, h: 40 }
  const mv = { dx: 16, dy: -10 }
  const corners: [number, number][] = [
    [obj.x, obj.y],
    [obj.x + obj.w, obj.y],
    [obj.x, obj.y + obj.h],
    [obj.x + obj.w, obj.y + obj.h],
  ]
  const cell = 10
  const cells: { x: number; y: number; inside: boolean }[] = []
  for (let cy = 0; cy < P / cell; cy++)
    for (let cx = 0; cx < P / cell; cx++) {
      const x = cx * cell
      const y = cy * cell
      const mx = x + cell / 2
      const my = y + cell / 2
      const inside = (mx >= obj.x && mx <= obj.x + obj.w && my >= obj.y && my <= obj.y + obj.h) || (mx >= obj.x + mv.dx && mx <= obj.x + obj.w + mv.dx && my >= obj.y + mv.dy && my <= obj.y + obj.h + mv.dy)
      cells.push({ x, y, inside })
    }
  const panel = (i: number, title: string, children: React.ReactNode) => (
    <g key={title} transform={`translate(${ox(i)} ${oy})`}>
      <text className="t t-s" x={0} y={-8}>{title}</text>
      <rect className="s-panel" x={0} y={0} width={P} height={P} />
      {children}
    </g>
  )
  return (
    <Fig
      wide
      caption={
        <>
          <strong>One motion, three views.</strong> A textured box moves 16 px right and 10 px up between frames. Sparse Lucas-Kanade tracks a few corner points (solid arrows). Along a straight edge only the component of motion normal to the edge is observable (dashed arrow): the aperture problem. Farneback assigns a vector to every pixel; here each 10 px cell is tinted by its dominant direction and fades with magnitude. The legend gives the direction coding: cyan right, amber up, magenta left, lime down. Real flow viewers use a full hue wheel for the same idea.
        </>
      }
    >
      <svg viewBox="0 0 700 214" role="img" aria-label="Four panels: frame t with a box, frame t+1 with the box shifted right and up, sparse Lucas-Kanade arrows at the box corners and an edge arrow showing only the normal component, and a dense flow field with direction tint.">
        <defs>
          <marker id={id} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="ah-heat" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {panel(0, 'frame t', <rect className="s-acc" x={obj.x} y={obj.y} width={obj.w} height={obj.h} />)}
        {panel(
          1,
          'frame t + 1',
          <>
            <rect className="s-pend" x={obj.x} y={obj.y} width={obj.w} height={obj.h} />
            <rect className="s-acc" x={obj.x + mv.dx} y={obj.y + mv.dy} width={obj.w} height={obj.h} />
          </>,
        )}
        {panel(
          2,
          'sparse LK on corners',
          <>
            <rect className="s-pend" x={obj.x} y={obj.y} width={obj.w} height={obj.h} />
            <rect className="s-grid" x={obj.x + mv.dx} y={obj.y + mv.dy} width={obj.w} height={obj.h} />
            {corners.map(([x, y], k) => (
              <g key={k}>
                <circle className="s-accf" cx={x} cy={y} r={2.5} />
                <line className="s-lineheat" x1={x} y1={y} x2={x + mv.dx} y2={y + mv.dy} markerEnd={`url(#${id})`} />
              </g>
            ))}
            <circle className="s-accf" cx={obj.x + obj.w / 2} cy={obj.y + obj.h} r={2.5} />
            <line className="s-lineheat s-dash" x1={obj.x + obj.w / 2} y1={obj.y + obj.h} x2={obj.x + obj.w / 2 + 4} y2={obj.y + obj.h - 14} markerEnd={`url(#${id})`} />
            <text className="t t-s" x={6} y={obj.y + obj.h + 28}>edge: normal only</text>
          </>,
        )}
        {panel(
          3,
          'dense Farneback',
          <>
            {cells.map((c, k) => (
              <rect key={k} className={c.inside ? 's-accf' : 's-none'} x={c.x} y={c.y} width={cell} height={cell} opacity={c.inside ? 0.38 : 0} />
            ))}
            {cells
              .filter((c) => c.inside && (c.x / cell + c.y / cell) % 2 === 0)
              .map((c, k) => (
                <line key={k} className="s-lineheat" x1={c.x + cell / 2 - 3} y1={c.y + cell / 2 + 2} x2={c.x + cell / 2 + 3} y2={c.y + cell / 2 - 2} markerEnd={`url(#${id})`} />
              ))}
          </>,
        )}
        {/* legend */}
        <g transform="translate(8 192)">
          {[
            ['s-accf', 'right'],
            ['s-okf', 'down'],
            ['s-heatf', 'left'],
            ['s-mute', 'up'],
          ].map(([cls, name], k) => (
            <g key={name} transform={`translate(${k * 92} 0)`}>
              <rect className={cls} x={0} y={-9} width={12} height={12} rx={2} opacity={0.7} style={name === 'up' ? { fill: 'var(--warn)', stroke: 'var(--warn)', filter: 'none' } : { filter: 'none' }} />
              <text className="t t-s" x={18} y={1}>{name}</text>
            </g>
          ))}
          <text className="t t-s" x={380} y={1}>tint = direction, opacity = magnitude</text>
        </g>
      </svg>
    </Fig>
  )
}

const J: [string, number, number][] = [
  ['nose', 60, 26], ['l eye', 54, 20], ['r eye', 66, 20], ['l ear', 47, 25], ['r ear', 73, 25],
  ['l shoulder', 42, 52], ['r shoulder', 78, 52], ['l elbow', 32, 84], ['r elbow', 88, 84],
  ['l wrist', 26, 114], ['r wrist', 94, 112], ['l hip', 48, 110], ['r hip', 72, 110],
  ['l knee', 46, 152], ['r knee', 74, 152], ['l ankle', 45, 192], ['r ankle', 75, 192],
]
const BONES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 4], [5, 6], [5, 7], [7, 9], [6, 8], [8, 10], [5, 11], [6, 12], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16]]

/** 17 COCO keypoints as heatmaps, one joint's heatmap grid with argmax, and the final skeleton. */
export function PoseHeatmapFigure({ uid }: { uid: string }) {
  const gid = `${uid}g`
  const W = 120
  const H = 210
  const gap = 36
  const ox = (i: number) => 10 + i * (W + gap)
  // heatmap of the left wrist on a 15 x 26 grid (cell 8), peak at cell (3, 14), Gaussian sigma 1.4 cells
  const gx = 3.3
  const gy = 14.2
  const hm: { x: number; y: number; v: number }[] = []
  for (let cy = 0; cy < 26; cy++)
    for (let cx = 0; cx < 15; cx++) {
      const v = Math.exp(-(((cx + 0.5 - gx - 0.5) ** 2 + (cy + 0.5 - gy - 0.5) ** 2) / (2 * 1.4 ** 2)))
      hm.push({ x: cx * 8, y: cy * 8, v })
    }
  return (
    <Fig
      wide
      caption={
        <>
          <strong>From heatmaps to a skeleton.</strong> Left: the network outputs 17 heatmaps, one per joint (all 17 summed here as magenta blobs on the person crop). Middle: the heatmap of one joint, the left wrist, on a coarse grid; its argmax cell (outlined) is the keypoint, refined to sub-cell precision by a small shift toward the larger neighbor. Right: the 17 argmax points joined by the COCO skeleton. The right wrist has a flat, low peak, so its confidence is low and it is drawn hollow: a downstream rule should not trust it.
        </>
      }
    >
      <svg viewBox="0 0 520 248" role="img" aria-label="Three panels: a person crop with 17 summed joint heatmaps as blobs, the heatmap grid of the left wrist with its peak cell outlined, and the final skeleton with the right wrist drawn hollow for low confidence.">
        <defs>
          <radialGradient id={gid}>
            <stop offset="0%" style={{ stopColor: 'var(--heat)', stopOpacity: 0.95 }} />
            <stop offset="100%" style={{ stopColor: 'var(--heat)', stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        <g transform={`translate(${ox(0)} 18)`}>
          <text className="t t-s" x={0} y={-6}>17 heatmaps, summed</text>
          <rect className="s-panel" x={0} y={0} width={W} height={H} />
          {BONES.map(([a, b], k) => <line key={k} className="s-grid" x1={J[a][1]} y1={J[a][2]} x2={J[b][1]} y2={J[b][2]} />)}
          {J.map(([n, x, y]) => <circle key={n} cx={x} cy={y} r={n === 'r wrist' ? 12 : 8} fill={`url(#${gid})`} opacity={n === 'r wrist' ? 0.45 : 1} />)}
        </g>
        <g transform={`translate(${ox(1) + 0} 18)`}>
          <text className="t t-s" x={0} y={-6}>left wrist heatmap</text>
          <rect className="s-panel" x={0} y={0} width={15 * 8} height={26 * 8} />
          <g transform="translate(0 0) scale(1 1)" >
            {hm.filter((c) => c.v > 0.04).map((c, k) => <rect key={k} className="s-heatf" x={c.x} y={c.y} width={8} height={8} opacity={c.v * 0.9} style={{ filter: 'none' }} />)}
          </g>
          <rect className="cell-pick" x={3 * 8} y={14 * 8} width={8} height={8} style={{ fill: 'none', stroke: 'var(--ok)', strokeWidth: 2 }} />
          <circle className="s-okf" cx={3 * 8 + 5.5} cy={14 * 8 + 4.5} r={2.2} style={{ filter: 'none' }} />
          <text className="t t-s" x={0} y={26 * 8 + 14}>argmax + sub-cell shift</text>
        </g>
        <g transform={`translate(${ox(2) + 10} 18)`}>
          <text className="t t-s" x={0} y={-6}>skeleton</text>
          <rect className="s-panel" x={0} y={0} width={W} height={H} />
          {BONES.map(([a, b], k) => <line key={k} className="s-lineacc" x1={J[a][1]} y1={J[a][2]} x2={J[b][1]} y2={J[b][2]} />)}
          {J.map(([n, x, y]) => (n === 'r wrist' ? <circle key={n} className="s-pend" cx={x} cy={y} r={5} /> : <circle key={n} className="s-heatf" cx={x} cy={y} r={3} />))}
        </g>
      </svg>
    </Fig>
  )
}

/** Stage latencies against the 30 FPS budget. */
export function PipelineBudgetFigure() {
  const stages: [string, number, string][] = [
    ['decode', 3.0, 's-acc'],
    ['resize', 1.5, 's-box'],
    ['detect', 9.0, 's-heat'],
    ['track', 0.8, 's-ok'],
    ['pose × 2', 7.0, 's-heat'],
    ['classify', 0.6, 's-ok'],
    ['draw', 4.0, 's-box'],
  ]
  const px = 17.5
  const x0 = 20
  let acc = 0
  const budget = 1000 / 30
  const total = stages.reduce((s, [, v]) => s + v, 0)
  return (
    <Fig
      wide
      caption={
        <>
          <strong>A latency budget at 30 FPS.</strong> Each box is a stage, its width is proportional to its milliseconds. The dashed line is the 33.3 ms frame budget. This pipeline spends 25.9 ms, so it fits with 7.4 ms of headroom for jitter, and the detector and the two pose crops are 62 percent of it. Running the detector every second frame and letting the tracker coast saves 4.3 ms on average, though the worst-case frame still pays the full cost.
        </>
      }
    >
      <svg viewBox="0 0 640 150" role="img" aria-label="Horizontal bar of seven pipeline stages with milliseconds, totaling 25.9 ms, against a dashed 33.3 ms line for the 30 FPS frame budget.">
        {stages.map(([name, ms, cls]) => {
          const x = x0 + acc * px
          acc += ms
          const w = ms * px
          return (
            <g key={name}>
              <rect className={cls} x={x} y={44} width={w - 2} height={44} rx={3} />
              <text className="t t-s mid" x={x + w / 2 - 1} y={64}>{ms >= 2 ? name : ''}</text>
              <text className="t t-s mid" x={x + w / 2 - 1} y={80}>{ms >= 2 ? `${ms.toFixed(1)}` : ''}</text>
            </g>
          )
        })}
        <text className="t t-s" x={x0 + 3 * px - 2} y={110}>resize 1.5, track 0.8 and classify 0.6 are too thin to label</text>
        <line className="s-lineheat s-dash" x1={x0 + budget * px} y1={30} x2={x0 + budget * px} y2={100} />
        <text className="t t-s t-heat end" x={x0 + budget * px - 4} y={24}>33.3 ms budget</text>
        <text className="t t-s" x={x0} y={24}>{`total ${total.toFixed(1)} ms`}</text>
        <line className="s-line" x1={x0} y1={128} x2={x0 + total * px} y2={128} />
        <text className="t t-s" x={x0 + total * px + 6} y={132}>{`${(1000 / total).toFixed(0)} FPS if nothing queues`}</text>
      </svg>
    </Fig>
  )
}
