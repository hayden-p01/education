const LV = 4

/** A grid of signed values drawn as two merged paths per brightness level: accent for positive, heat for negative. */
export function SignedPanel({ values, cols, x, y, cell, scale }: { values: ArrayLike<number>; cols: number; x: number; y: number; cell: number; scale: number }) {
  const rows = Math.floor(values.length / cols)
  const pos: string[] = Array.from({ length: LV }, () => '')
  const neg: string[] = Array.from({ length: LV }, () => '')
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const v = values[j * cols + i]
    const a = Math.min(1, Math.abs(v) / (scale || 1))
    if (a < 0.04) continue
    const lv = Math.min(LV - 1, Math.floor(a * LV))
    ;(v >= 0 ? pos : neg)[lv] += `M${i * cell} ${j * cell}h${cell}v${cell}h${-cell}z`
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="sg-bg" width={cols * cell} height={rows * cell} />
      {pos.map((d, i) => (d ? <path key={`p${i}`} className="sg-pos" d={d} fillOpacity={(i + 1) / LV} /> : null))}
      {neg.map((d, i) => (d ? <path key={`n${i}`} className="sg-neg" d={d} fillOpacity={(i + 1) / LV} /> : null))}
      <rect className="sg-frame" width={cols * cell} height={rows * cell} />
    </g>
  )
}
