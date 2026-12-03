import { Fig, useUid } from '../../../components'

/** U-Net skeleton with feature map sizes and skip connections. */
export function UNetFigure() {
  const uid = useUid()
  const mid = `${uid}u1`
  // [x, level, label, channels]
  const encoders = [
    { x: 14, lvl: 0, size: '256²', ch: 64 },
    { x: 118, lvl: 1, size: '128²', ch: 128 },
    { x: 222, lvl: 2, size: '64²', ch: 256 },
  ]
  const bottom = { x: 326, lvl: 3, size: '32²', ch: 512 }
  const decoders = [
    { x: 430, lvl: 2, size: '64²', ch: 256 },
    { x: 534, lvl: 1, size: '128²', ch: 128 },
    { x: 638, lvl: 0, size: '256²', ch: 64 },
  ]
  const hOf = [104, 84, 64, 48]
  const cy = [78, 136, 192, 240]
  const top = (l: number) => cy[l] - hOf[l] / 2
  const W = 66
  const block = (b: { x: number; lvl: number; size: string; ch: number }, cls: string, key: string) => (
    <g key={key}>
      <rect className={cls} x={b.x} y={top(b.lvl)} width={W} height={hOf[b.lvl]} rx={4} />
      <text className="t t-s mid" x={b.x + W / 2} y={top(b.lvl) + hOf[b.lvl] / 2 - 2}>{b.size}</text>
      <text className="t t-s mid" x={b.x + W / 2} y={top(b.lvl) + hOf[b.lvl] / 2 + 12}>×{b.ch}</text>
    </g>
  )
  return (
    <Fig
      wide
      caption={
        <>
          <strong>U-Net skeleton</strong> for a 256 × 256 input. The encoder (left, cyan) halves the resolution and doubles the channels at each stage with max pooling. The decoder (right, lime) upsamples with a 2 × 2 transposed convolution and <em>concatenates</em> the encoder map of the same size (dashed arrows), so the last stages see both what the object is (deep, coarse) and where its edge is (shallow, sharp). A 1 × 1 convolution turns the final 64 channels into one score per class per pixel.
        </>
      }
    >
      <svg viewBox="0 0 720 292" role="img" aria-label="U-Net: three encoder stages halving resolution from 256 to 64 with channels 64, 128, 256, a bottleneck at 32 by 32 with 512 channels, three decoder stages upsampling back to 256 by 256, and dashed skip connections between encoder and decoder stages of equal size.">
        <defs>
          <marker id={mid} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
            <path className="ah-acc" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {encoders.map((b, i) => block(b, 's-acc', `e${i}`))}
        {block(bottom, 's-heat', 'bn')}
        {decoders.map((b, i) => block(b, 's-ok', `d${i}`))}
        {/* skips */}
        {encoders.map((e, i) => {
          const d = decoders[2 - i]
          const y = cy[e.lvl]
          return (
            <g key={`s${i}`}>
              <line className="s-lineacc s-dash" x1={e.x + W} y1={y} x2={d.x} y2={y} markerEnd={`url(#${mid})`} />
              <text className="t t-s mid" x={(e.x + W + d.x) / 2} y={y - 6}>{i === 0 ? 'copy + concat' : ''}</text>
            </g>
          )
        })}
        {/* down (pool) and up (up-conv) arrows */}
        {[...encoders, bottom].slice(0, 3).map((e, i) => {
          const n = i < 2 ? encoders[i + 1] : bottom
          return <line key={`p${i}`} className="s-line" x1={e.x + W} y1={cy[i] + 16} x2={n.x} y2={cy[i + 1] - 10} markerEnd={`url(#${mid})`} />
        })}
        {[bottom, decoders[0], decoders[1]].map((e, i) => {
          const n = decoders[i]
          const lv = 3 - i
          return <line key={`u${i}`} className="s-line" x1={e.x + W} y1={cy[lv] - 10} x2={n.x} y2={cy[lv - 1] + 16} markerEnd={`url(#${mid})`} />
        })}
        <text className="t t-s" x={14} y={16}>input 3 × 256²</text>
        <text className="t t-s end" x={704} y={16}>logits C × 256² (1 × 1 conv)</text>
        <text className="t t-s" x={150} y={278}>max pool 2 × 2 ↓</text>
        <text className="t t-s" x={440} y={278}>up-conv 2 × 2 ↑</text>
        <text className="t t-s mid" x={bottom.x + W / 2} y={top(3) + hOf[3] + 14}>bottleneck</text>
      </svg>
    </Fig>
  )
}

/** Dice as a function of IoU. */
export function DiceIouFigure() {
  const x0 = 50
  const y0 = 230
  const sx = 280
  const sy = 190
  const pts = Array.from({ length: 41 }, (_, i) => i / 40)
  const path = pts.map((j, i) => `${i ? 'L' : 'M'}${(x0 + j * sx).toFixed(1)},${(y0 - ((2 * j) / (1 + j)) * sy).toFixed(1)}`).join(' ')
  const mark = [0.5, 0.8]
  return (
    <Fig
      caption={
        <>
          <strong>Dice versus IoU</strong> for the same pair of masks. Dice is always at least as large as IoU, and the gap is largest at middling overlap. The two rank any set of predictions identically, so choosing one over the other changes numbers, not rankings.
        </>
      }
    >
      <svg viewBox="0 0 380 270" role="img" aria-label="Curve of Dice against IoU, rising above the diagonal. At IoU 0.5 the Dice is 0.667 and at IoU 0.8 it is 0.889.">
        <rect className="s-panel" x={x0} y={y0 - sy} width={sx} height={sy} />
        <line className="s-grid s-dash" x1={x0} y1={y0} x2={x0 + sx} y2={y0 - sy} />
        <path className="s-lineacc" d={path} />
        {mark.map((j) => (
          <g key={j}>
            <circle className="s-heatf" cx={x0 + j * sx} cy={y0 - ((2 * j) / (1 + j)) * sy} r={4.5} />
            <line className="s-grid s-dash" x1={x0 + j * sx} y1={y0} x2={x0 + j * sx} y2={y0 - ((2 * j) / (1 + j)) * sy} />
            <text className={j > 0.6 ? 't t-s end' : 't t-s'} x={x0 + j * sx + (j > 0.6 ? -8 : 6)} y={y0 - ((2 * j) / (1 + j)) * sy + 16}>{`IoU ${j} → Dice ${((2 * j) / (1 + j)).toFixed(3)}`}</text>
          </g>
        ))}
        <text className="t t-s mid" x={x0 + sx / 2} y={y0 + 28}>IoU</text>
        <text className="t t-s" x={6} y={y0 - sy / 2} transform={`rotate(-90 14 ${y0 - sy / 2})`}>Dice</text>
        <text className="t t-s mid" x={x0} y={y0 + 14}>0</text>
        <text className="t t-s mid" x={x0 + sx} y={y0 + 14}>1</text>
        <text className="t t-s end" x={x0 - 6} y={y0 - sy + 4}>1</text>
        <text className="t t-s" x={x0 + sx - 100} y={y0 - 14}>diagonal: Dice = IoU</text>
      </svg>
    </Fig>
  )
}
