// Wrongness after each nudge, as a small line chart. It starts with one dot: the starting wrongness.
const W = 340
const H = 170
const L = 36
const T = 26
const B = 34

export function History({ values }: { values: number[] }) {
  const xMax = Math.max(60, values.length - 1)
  const yMax = Math.max(1, Math.ceil(Math.max(...values)))
  const x = (i: number) => L + (i / xMax) * (W - L - 16)
  const y = (v: number) => T + (1 - v / yMax) * (H - T - B)
  const last = values.length - 1
  return (
    <svg className="l04-history" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Wrongness after each nudge: ${values[0].toFixed(2)} at the start, ${values[last].toFixed(2)} after ${last} nudges.`}>
      <text className="l04-h-title" x="2" y="14">wrongness</text>
      <path className="l04-h-axis" d={`M${L} ${T}V${H - B}H${W - 16}`} />
      {[0, yMax / 2, yMax].map((v) => (
        <text key={v} className="l04-h-tick" x={L - 6} y={y(v) + 5} textAnchor="end">
          {v}
        </text>
      ))}
      <text className="l04-h-tick" x={L} y={H - B + 17} textAnchor="middle">0</text>
      <text className="l04-h-tick" x={W - 16} y={H - B + 17} textAnchor="middle">{xMax}</text>
      <text className="l04-h-title" x={(L + W) / 2} y={H - 4} textAnchor="middle">nudges →</text>
      <polyline className="l04-h-line" points={values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />
      <circle className="l04-h-dot" cx={x(last)} cy={y(values[last])} r="4.5" />
    </svg>
  )
}
