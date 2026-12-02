import { Fig, gaussian, rng, useUid } from '../../../../components'

type BoxProps = { x: number; y: number; w?: number; h?: number; label: string; kind?: 'plain' | 'acc' | 'loss' }
const Box = ({ x, y, w = 100, h = 30, label, kind = 'plain' }: BoxProps) => (
  <g>
    <rect className={kind === 'acc' ? 'rep-acc' : kind === 'loss' ? 'rep-heat' : 'rep-box'} x={x} y={y} width={w} height={h} rx={5} />
    <text className="rep-t" x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle">{label}</text>
  </g>
)

/** Three panels: where the loss lives for MAE, contrastive learning and JEPA. */
export function WhereLossLivesFig() {
  const uid = useUid()
  const a = `${uid}a`
  const arrow = (x1: number, y1: number, x2: number, y2: number, dashed = false) => (
    <line className={dashed ? 'rep-dash' : 'rep-line'} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={`url(#${a})`} />
  )
  const rows = [
    { y: 8, title: 'MAE: loss in pixel space' },
    { y: 108, title: 'Contrastive: loss over other images' },
    { y: 208, title: 'JEPA: loss in embedding space' },
  ]
  return (
    <Fig
      caption={
        <>
          Where the loss lives. The outlined box in each row is where the prediction is compared with its target. In MAE the target is raw pixels. In contrastive learning the targets are the embeddings of other views and other images. In JEPA the target is the embedding of the masked region, produced by an EMA copy of the encoder that receives no gradient (stop-gradient).
        </>
      }
    >
      <svg viewBox="0 0 480 312" role="img" aria-label="Three rows showing the prediction path and the target of MAE, contrastive learning and JEPA.">
        <defs>
          <marker id={a} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="rep-arrow" />
          </marker>
        </defs>
        {rows.map((r) => (
          <text key={r.y} className="rep-t rep-h" x={6} y={r.y + 10}>{r.title}</text>
        ))}
        {/* MAE */}
        <Box x={6} y={22} w={92} label="masked image" />
        <Box x={126} y={22} w={92} label="encoder" kind="acc" />
        <Box x={246} y={22} w={92} label="decoder" kind="acc" />
        <Box x={366} y={22} w={106} label="pixels" kind="loss" />
        {arrow(98, 37, 126, 37)}{arrow(218, 37, 246, 37)}{arrow(338, 37, 366, 37)}
        <text className="rep-t" x={472} y={72} textAnchor="end">target: hidden pixels</text>
        {/* contrastive */}
        <Box x={6} y={122} w={92} label="view A" />
        <Box x={126} y={122} w={92} label="encoder" kind="acc" />
        <Box x={246} y={122} w={92} label="embedding z" kind="acc" />
        <Box x={366} y={122} w={106} label="z+ vs z-" kind="loss" />
        {arrow(98, 137, 126, 137)}{arrow(218, 137, 246, 137)}{arrow(338, 137, 366, 137)}
        <text className="rep-t" x={246} y={172}>target: view B (positive) and</text>
        <text className="rep-t" x={246} y={186}>other images (negatives)</text>
        {/* JEPA */}
        <Box x={6} y={222} w={92} label="context block" />
        <Box x={126} y={222} w={92} label="encoder" kind="acc" />
        <Box x={246} y={222} w={92} label="predictor" kind="acc" />
        <Box x={366} y={222} w={106} label="predicted s" kind="loss" />
        {arrow(98, 237, 126, 237)}{arrow(218, 237, 246, 237)}{arrow(338, 237, 366, 237)}
        <Box x={6} y={270} w={92} label="target block" />
        <Box x={126} y={270} w={140} label="EMA encoder" />
        <Box x={366} y={270} w={106} label="target s" kind="loss" />
        {arrow(98, 285, 126, 285)}{arrow(266, 285, 366, 285)}
        <text className="rep-t" x={276} y={302}>stop-gradient</text>
        <line className="rep-dash" x1={419} y1={270} x2={419} y2={252} />
      </svg>
    </Fig>
  )
}

/** Gallery retrieval: a new SKU becomes recognisable by adding gallery embeddings, with no retraining. */
export function GalleryFig() {
  const r = rng(5)
  const clusters = [
    { name: 'cola', cx: 90, cy: 70, cls: 'rep-c0' },
    { name: 'cola zero', cx: 160, cy: 100, cls: 'rep-c1' },
    { name: 'water', cx: 90, cy: 170, cls: 'rep-c3' },
    { name: 'juice', cx: 260, cy: 60, cls: 'rep-c2' },
  ]
  const dots = clusters.map((c) => ({ ...c, pts: Array.from({ length: 6 }, () => [c.cx + 13 * gaussian(r), c.cy + 13 * gaussian(r)]) }))
  const nx = 300
  const ny = 160
  const gallery = [
    [nx - 12, ny - 8],
    [nx + 10, ny + 6],
    [nx - 2, ny + 16],
  ]
  const q = [nx + 4, ny - 14]
  return (
    <Fig caption="Embedding space of crops, flattened to 2D. Filled dots are gallery images of four known SKUs. A new SKU (rings) is added by embedding three photos of it, with no training. A query crop of the new SKU lands next to them, and its three nearest neighbours vote.">
      <svg viewBox="0 0 400 220" role="img" aria-label="A 2D scatter of embeddings: four known SKU clusters, and a new SKU added as three ringed gallery points with a query point linked to them.">
        <rect className="rep-box" x={2} y={2} width={396} height={216} rx={6} />
        {dots.map((c) => (
          <g key={c.name}>
            {c.pts.map((p, i) => (
              <circle key={i} className={`rep-dot ${c.cls}`} cx={p[0]} cy={p[1]} r={4} />
            ))}
            <text className="rep-t" x={c.cx - 14} y={c.cy + 32}>{c.name}</text>
          </g>
        ))}
        {gallery.map((p, i) => (
          <g key={i}>
            <circle className="rep-dot rep-c3" cx={p[0]} cy={p[1]} r={4} />
            <circle className="rep-new" cx={p[0]} cy={p[1]} r={8} />
            <line className="rep-dash" x1={q[0]} y1={q[1]} x2={p[0]} y2={p[1]} />
          </g>
        ))}
        <path className="rep-line" d={`M${q[0] - 6},${q[1]} l6,-6 l6,6 l-6,6 z`} />
        <text className="rep-t" x={nx - 40} y={ny + 38}>new SKU</text>
        <text className="rep-t" x={q[0] + 10} y={q[1] - 8}>query</text>
      </svg>
    </Fig>
  )
}
