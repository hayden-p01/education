const W = 460
const L = 40
const R = 12
const T = 14
const B = 34

/** Strip plot of error ratios (log scale, 1 at the bottom) with one column per x label. The column `now` is highlighted. */
export function StripPlot({ labels, data, now, height = 190, xTitle }: { labels: string[]; data: number[][]; now: number; height?: number; xTitle: string }) {
  const top = Math.log10(40)
  const y = (r: number) => height - B - ((Math.min(top, Math.max(0, Math.log10(Math.max(r, 1)))) / top) * (height - B - T))
  const n = labels.length
  const x = (i: number) => L + ((i + 0.5) / n) * (W - L - R)
  const every = n > 12 ? 4 : 1
  const med = (a: number[]) => a.slice().sort((p, q) => p - q)[Math.floor(a.length / 2)]
  return (
    <svg className="a4-svg" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`Error ratio against ${xTitle}, one column of random draws per value. The highlighted column is the current setting.`}>
      {[1, 2, 5, 10, 30].map((v) => (
        <g key={v}>
          <line className={v === 1 ? 'a4-ref' : 'a4-grid'} x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
          <text className="a4-tick" x={L - 6} y={y(v) + 4} textAnchor="end">{v}</text>
        </g>
      ))}
      <rect className="a4-band" x={x(now) - (W - L - R) / n / 2} y={T} width={(W - L - R) / n} height={height - B - T} />
      {data.map((col, i) =>
        col.map((r, j) => (
          <circle key={`${i}-${j}`} className={i === now ? 'a4-dot-now' : 'a4-dot'} cx={x(i) + ((j % 5) - 2) * 1.6} cy={y(r)} r={2.6} />
        )),
      )}
      {data.map((col, i) => (
        <line key={`m${i}`} className="a4-med" x1={x(i) - 5} x2={x(i) + 5} y1={y(med(col))} y2={y(med(col))} />
      ))}
      {labels.map((lb, i) =>
        i % every === 0 ? (
          <text key={lb} className="a4-tick" x={x(i)} y={height - B + 16} textAnchor="middle">{lb}</text>
        ) : null,
      )}
      <text className="a4-ttl" x={(L + W - R) / 2} y={height - 4} textAnchor="middle">{xTitle}</text>
    </svg>
  )
}
