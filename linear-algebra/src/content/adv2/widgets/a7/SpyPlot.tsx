import type { Spy } from './sparse'

/** Draws the non-zero cells of a block pattern as filled squares inside a frame. */
export function SpyPlot({ spy, x0, y0, size }: { spy: Spy; x0: number; y0: number; size: number }) {
  const { n, cells } = spy
  const k = size / n
  const rects = []
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const c = cells[i * n + j]
      if (c) rects.push(<rect key={i * n + j} className={`a7-c${c}`} x={x0 + j * k} y={y0 + i * k} width={Math.max(k - 0.3, 0.8)} height={Math.max(k - 0.3, 0.8)} />)
    }
  return (
    <g>
      <rect className="a7-frame" x={x0} y={y0} width={size} height={size} />
      {rects}
    </g>
  )
}
