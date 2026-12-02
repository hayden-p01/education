import type { ReactNode } from 'react'
import { Fig, useUid } from '../../../../components'
import { gradient, lucasKanade } from './flow'

const Arrow = ({ id }: { id: string }) => (
  <marker id={id} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 z" className="flf-head" />
  </marker>
)

/** 1D picture of brightness constancy: a profile moves right by u, so at a fixed x the value changes by I_t = -u I_x. */
export function BrightnessFig() {
  const uid = useUid()
  const a = `${uid}a`
  const prof = (x: number, shift: number) => 0.15 + 0.7 / (1 + Math.exp(-(x - shift) / 2.5))
  const X0 = 30
  const X1 = 430
  const Y0 = 14
  const Y1 = 150
  const sx = (x: number) => X0 + ((X1 - X0) * x) / 40
  const sy = (v: number) => Y1 - ((Y1 - Y0) * (v - 0)) / 1
  const pts = (shift: number) => Array.from({ length: 81 }, (_, i) => `${sx(i / 2).toFixed(1)},${sy(prof(i / 2, shift)).toFixed(1)}`).join(' ')
  const x0 = 21
  const u = 5
  const I0 = prof(x0, 18)
  const I1 = prof(x0, 18 + u)
  const slope = (prof(x0 + 0.01, 18) - prof(x0 - 0.01, 18)) / 0.02 // per px
  const tx0 = x0 - 5
  const tx1 = x0 + 5
  return (
    <Fig caption="A bright edge moves right by u pixels between frame t (solid) and frame t+1 (dashed). At the fixed position x0 the brightness drops from the dot on the solid curve to the dot on the dashed curve. That drop is I_t, and it equals minus the slope I_x times the displacement u.">
      <svg viewBox="0 0 440 190" role="img" aria-label="A brightness profile with a rising edge in frame t and the same edge shifted right in frame t+1, with the slope and the brightness change at one position marked.">
        <defs><Arrow id={a} /></defs>
        <line className="flf-axis" x1={X0} x2={X1} y1={Y1} y2={Y1} />
        <line className="flf-axis" x1={X0} x2={X0} y1={Y0} y2={Y1} />
        <polyline className="flf-c1" points={pts(18)} />
        <polyline className="flf-c2" points={pts(18 + u)} />
        <line className="flf-tan" x1={sx(tx0)} y1={sy(I0 + slope * (tx0 - x0))} x2={sx(tx1)} y2={sy(I0 + slope * (tx1 - x0))} />
        <line className="flf-dash" x1={sx(x0)} x2={sx(x0)} y1={Y1} y2={sy(I0)} />
        <circle className="flf-dot" cx={sx(x0)} cy={sy(I0)} r={4} />
        <circle className="flf-dot2" cx={sx(x0)} cy={sy(I1)} r={4} />
        <line className="flf-arrow" x1={sx(x0) + 8} y1={sy(I0) + 2} x2={sx(x0) + 8} y2={sy(I1) - 4} markerEnd={`url(#${a})`} />
        <text className="flf-t" x={sx(x0) + 16} y={(sy(I0) + sy(I1)) / 2 + 4}>I_t</text>
        <text className="flf-t" x={sx(tx0) - 4} y={sy(I0 + slope * (tx0 - x0)) - 8} textAnchor="end">slope I_x</text>
        <line className="flf-arrow" x1={sx(18 + 0)} y1={sy(0.5) + 26} x2={sx(18 + u)} y2={sy(0.5) + 26} markerEnd={`url(#${a})`} />
        <text className="flf-t" x={(sx(18) + sx(18 + u)) / 2} y={sy(0.5) + 44} textAnchor="middle">u</text>
        <text className="flf-t" x={sx(x0)} y={Y1 + 16} textAnchor="middle">x0</text>
        <text className="flf-t" x={X1} y={Y1 + 16} textAnchor="end">position x</text>
        <text className="flf-t" x={X0 + 6} y={Y0 + 10}>brightness</text>
      </svg>
    </Fig>
  )
}

/** Gradient scatter for three windows, from the real gradients of the soft square used in the widget. */
export function TensorFig() {
  const panels = [
    { name: 'flat', cx: 32, cy: 32 },
    { name: 'edge', cx: 32, cy: 20 },
    { name: 'corner', cx: 20, cy: 20 },
  ]
  const half = 3
  const S = 640 // px per unit of gradient
  return (
    <Fig caption="Each dot is the gradient (Ix, Iy) of one pixel in a 7 by 7 window. Flat: all gradients are near zero. Edge: the gradients point along one direction, so the tensor has one large eigenvalue. Corner: they point in two directions, so both eigenvalues are large.">
      <svg viewBox="0 0 440 180" role="img" aria-label="Three scatter plots of window gradients: a dot at the origin for a flat window, a line of dots for an edge, and an L-shaped cloud for a corner.">
        {panels.map((p, k) => {
          const ox = 8 + k * 144
          const oy = 8
          const cx = ox + 66
          const cy = oy + 66
          const res = lucasKanade(p.cx, p.cy, half, 0, 0)
          const dots: [number, number][] = []
          for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) dots.push(gradient(p.cx + i, p.cy + j))
          return (
            <g key={p.name}>
              <rect className="flf-box" x={ox} y={oy} width={132} height={132} />
              <line className="flf-axis" x1={ox} x2={ox + 132} y1={cy} y2={cy} />
              <line className="flf-axis" x1={cx} x2={cx} y1={oy} y2={oy + 132} />
              {dots.map((d, i) => (
                <circle key={i} className="flf-gdot" cx={cx + d[0] * S} cy={cy + d[1] * S} r={2.6} />
              ))}
              <text className="flf-t" x={ox + 4} y={oy + 14}>Ix</text>
              <text className="flf-t" x={ox + 132 - 4} y={oy + 128} textAnchor="end">Iy</text>
              <text className="flf-t" x={ox + 66} y={oy + 152} textAnchor="middle">{p.name}</text>
              <text className="flf-t" x={ox + 66} y={oy + 166} textAnchor="middle">{res.lambda1.toFixed(2)} and {res.lambda2.toFixed(2)}</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Flow of a sideways-moving camera (length scales with 1/Z) next to the flow of a pure pan (independent of depth). */
export function MotionFieldFig() {
  const uid = useUid()
  const a = `${uid}a`
  const cols = 6
  const rows = 4
  const cell = 32
  const panel = (ox: number, kind: 'shift' | 'pan') => {
    const out: ReactNode[] = []
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const near = c < 3 // left half of the scene is close (Z = 2), right half far (Z = 8)
        const len = kind === 'shift' ? (near ? 26 : 6.5) : 15
        const x = ox + 16 + c * cell
        const y = 18 + r * cell
        out.push(<line key={`${kind}${r}${c}`} className={kind === 'shift' ? (near ? 'flf-near' : 'flf-far') : 'flf-pan'} x1={x + len / 2} y1={y} x2={x - len / 2} y2={y} markerEnd={`url(#${a})`} />)
      }
    return out
  }
  return (
    <Fig caption="Optical flow of a camera moving sideways (left) and of a camera panning on the spot (right). With translation, the near half of the scene (left half of each panel) moves four times as fast as the far half, because flow scales as 1/Z. With a pure rotation every pixel moves by the same amount whatever its depth, so rotation carries no depth information.">
      <svg viewBox="0 0 440 175" role="img" aria-label="Two grids of arrows. Left: long arrows on the near half and short arrows on the far half. Right: equal arrows everywhere.">
        <defs><Arrow id={a} /></defs>
        <rect className="flf-box" x={4} y={4} width={208} height={136} />
        <rect className="flf-box" x={224} y={4} width={208} height={136} />
        {panel(4, 'shift')}
        {panel(224, 'pan')}
        <text className="flf-t" x={108} y={160} textAnchor="middle">translation: flow ~ 1/Z</text>
        <text className="flf-t" x={328} y={160} textAnchor="middle">pan: flow independent of Z</text>
        <text className="flf-t" x={52} y={134} textAnchor="middle">near</text>
        <text className="flf-t" x={164} y={134} textAnchor="middle">far</text>
      </svg>
    </Fig>
  )
}

/** A 12 px motion shrinks by half at every pyramid level. */
export function PyramidFig() {
  const levels = [
    { size: 96, label: 'level 0: 12 px' },
    { size: 48, label: 'level 1: 6 px' },
    { size: 24, label: 'level 2: 3 px' },
    { size: 12, label: 'level 3: 1.5 px' },
  ]
  let x = 8
  return (
    <Fig caption="An image pyramid halves the image at each level, so a displacement of 12 pixels at full resolution is 6, 3 and 1.5 pixels at the coarser levels. Lucas-Kanade only needs to handle about one pixel at the top. The estimate is then doubled, the next level is warped by it, and only the residual remains to be found.">
      <svg viewBox="0 0 440 140" role="img" aria-label="Four squares of decreasing size labelled with the displacement at each pyramid level.">
        {levels.map((l) => {
          const px = x
          x += l.size + 14
          return (
            <g key={l.label}>
              <rect className="flf-box" x={px} y={10 + (96 - l.size) / 2} width={l.size} height={l.size} />
              <line className="flf-arrow-s" x1={px + l.size * 0.3} y1={10 + 48} x2={px + l.size * 0.3 + l.size * 0.125} y2={10 + 48} />
              <text className="flf-t" x={px} y={126}>{l.label}</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Block matching in a video codec: the encoder searches for the block in the previous frame that best predicts this one. */
export function BlockMatchFig() {
  const uid = useUid()
  const a = `${uid}a`
  return (
    <Fig caption="Motion compensation in a video codec. For a 16 by 16 block of the current frame, the encoder searches a window of the reference (previous) frame for the best-matching block. The offset is the motion vector. The codec stores the vector and the small difference (residual) instead of the block itself.">
      <svg viewBox="0 0 440 170" role="img" aria-label="A reference frame with a matched block and a current frame with a block, joined by a motion vector arrow.">
        <defs><Arrow id={a} /></defs>
        <text className="flf-t" x={8} y={14}>reference frame</text>
        <rect className="flf-box" x={8} y={20} width={200} height={130} />
        <rect className="flf-win" x={60} y={50} width={90} height={70} />
        <rect className="flf-blk" x={96} y={62} width={32} height={32} />
        <text className="flf-t" x={64} y={134}>search window</text>
        <text className="flf-t" x={232} y={14}>current frame</text>
        <rect className="flf-box" x={232} y={20} width={200} height={130} />
        <rect className="flf-blk" x={232 + 76} y={62 + 12} width={32} height={32} />
        <line className="flf-arrow" x1={232 + 76 + 16} y1={62 + 12 + 16} x2={232 + 76 + 16 - 40} y2={62 + 12 + 16 - 12} markerEnd={`url(#${a})`} />
        <text className="flf-t" x={232 + 40} y={130}>motion vector</text>
      </svg>
    </Fig>
  )
}

/** Flow magnitude spikes during a fall. Values are the 99th percentile of Farneback flow magnitude, printed by fall_flow.py. */
const FALL_MAG = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 5, 8, 10, 12, 5.2, 11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
export function FallFlowFig() {
  const X0 = 34
  const X1 = 430
  const Y0 = 12
  const Y1 = 130
  const n = FALL_MAG.length
  const sx = (i: number) => X0 + ((X1 - X0) * i) / (n - 1)
  const sy = (m: number) => Y1 - ((Y1 - Y0) * m) / 14
  return (
    <Fig caption="Flow magnitude between consecutive frames of a synthetic fall (frame pairs on the x axis). It is zero while the scene is still, rises as the person accelerates, and returns to zero on the floor. The dip at pair 26 is a real failure: the motion in that pair is about 14 px, which Farneback reads as 5.2.">
      <svg viewBox="0 0 440 165" role="img" aria-label="A line chart of flow magnitude against frame pair: flat at zero, a spike between pairs 20 and 27, then zero again.">
        <line className="flf-axis" x1={X0} x2={X1} y1={Y1} y2={Y1} />
        <line className="flf-axis" x1={X0} x2={X0} y1={Y0} y2={Y1} />
        <rect className="flf-band" x={sx(20)} y={Y0} width={sx(28) - sx(20)} height={Y1 - Y0} />
        <polyline className="flf-c1" points={FALL_MAG.map((m, i) => `${sx(i).toFixed(1)},${sy(m).toFixed(1)}`).join(' ')} />
        <text className="flf-t" x={X0 - 4} y={Y0 + 8} textAnchor="end">14</text>
        <text className="flf-t" x={X0 - 4} y={Y1} textAnchor="end">0</text>
        <text className="flf-t" x={sx(20)} y={Y1 + 16}>fall starts</text>
        <text className="flf-t" x={X1} y={Y1 + 16} textAnchor="end">frame pair</text>
        <text className="flf-t" x={X0 + 6} y={Y0 + 10}>flow, px per frame</text>
      </svg>
    </Fig>
  )
}

const FBox = ({ x, y, w, h, t, k }: { x: number; y: number; w: number; h: number; t: string; k?: string }) => (
  <g>
    <rect className={k ?? 'flf-box'} x={x} y={y} width={w} height={h} rx={5} />
    <text className="flf-t" x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle">{t}</text>
  </g>
)

/** RAFT in one picture: features, all-pairs correlation volume, and a loop of lookup then update. */
export function RaftOverviewFig() {
  const uid = useUid()
  const a = `${uid}a`
  return (
    <Fig caption="RAFT in one picture. Two frames go through the same feature encoder. All pairs of features are compared once, giving a 4D correlation volume. A recurrent unit then loops: look up the correlations around the current flow, predict a correction, add it. The volume is built once and read many times.">
      <svg viewBox="0 0 440 180" role="img" aria-label="Flow diagram: two frames, feature encoder, correlation volume, and a loop of lookup, update unit and flow update.">
        <defs><Arrow id={a} /></defs>
        <FBox x={6} y={20} w={70} h={28} t="frame 1" />
        <FBox x={6} y={64} w={70} h={28} t="frame 2" />
        <FBox x={96} y={40} w={80} h={34} t="encoder" k="flf-acc" />
        <FBox x={196} y={40} w={92} h={34} t="correlation" k="flf-acc" />
        <line className="flf-arrow" x1={76} y1={34} x2={96} y2={50} markerEnd={`url(#${a})`} />
        <line className="flf-arrow" x1={76} y1={78} x2={96} y2={66} markerEnd={`url(#${a})`} />
        <line className="flf-arrow" x1={176} y1={57} x2={196} y2={57} markerEnd={`url(#${a})`} />
        <FBox x={196} y={112} w={70} h={30} t="lookup" k="flf-acc" />
        <FBox x={288} y={112} w={70} h={30} t="GRU update" k="flf-acc" />
        <FBox x={372} y={112} w={62} h={30} t="flow" />
        <line className="flf-arrow" x1={242} y1={74} x2={232} y2={112} markerEnd={`url(#${a})`} />
        <line className="flf-arrow" x1={266} y1={127} x2={288} y2={127} markerEnd={`url(#${a})`} />
        <line className="flf-arrow" x1={358} y1={127} x2={372} y2={127} markerEnd={`url(#${a})`} />
        <path className="flf-loop" d="M403,142 L403,166 L231,166 L231,144" markerEnd={`url(#${a})`} />
        <text className="flf-t" x={300} y={160} textAnchor="middle">repeat 12 to 32 times</text>
      </svg>
    </Fig>
  )
}
