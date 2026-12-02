import './gray.css'
import { N } from './fourier'

const LEVELS = 8

/** An N x N grid of values in [0, 1] drawn as a few merged paths (one per brightness level), so a drag stays cheap. */
export function GrayPanel({ values, x, y, cell, tone = 'img', cols = N }: { values: ArrayLike<number>; x: number; y: number; cell: number; tone?: 'img' | 'spec'; cols?: number }) {
  const rows = Math.floor(values.length / cols)
  const d: string[] = Array.from({ length: LEVELS }, () => '')
  for (let v = 0; v < rows; v++) for (let u = 0; u < cols; u++) {
    const val = Math.max(0, Math.min(1, values[v * cols + u]))
    const lv = Math.min(LEVELS - 1, Math.floor(val * LEVELS))
    if (lv === 0 && val < 0.02) continue
    d[lv] += `M${u * cell} ${v * cell}h${cell}v${cell}h${-cell}z`
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="gp-bg" width={cols * cell} height={rows * cell} />
      {d.map((p, i) => (p ? <path key={i} className={tone === 'img' ? 'gp-img' : 'gp-spec'} d={p} fillOpacity={(i + 0.5) / LEVELS} /> : null))}
      <rect className="gp-frame" width={cols * cell} height={rows * cell} />
    </g>
  )
}
