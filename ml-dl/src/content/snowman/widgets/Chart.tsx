import type { ReactNode } from 'react'
import { FRUIT, GOOD_LINE, judge, type Judge, type Line } from '../logic/fruit'
import { FruitIcon } from './FruitIcon'
import { LEFT, sidePolygon, SIZE, TOP, toXY, VIEW_H, VIEW_W } from './geometry'

const LENGTH_TICKS = [4, 8, 12, 16, 20, 24]
const YELLOW_TICKS = [0, 2, 4, 6, 8, 10]

/** The two ends of the drawn line, stretched to the edges of the plot. */
function extended(j: Judge): string | undefined {
  const pts = sidePolygon(j, 1).split(' ').filter(Boolean).map((p) => p.split(',').map(Number) as [number, number])
  // edges of the banana polygon that are not on the plot border belong to the line
  const onBorder = ([x1, y1]: number[], [x2, y2]: number[]) =>
    [LEFT, LEFT + SIZE].some((x) => Math.abs(x1 - x) < 0.2 && Math.abs(x2 - x) < 0.2) || [TOP, TOP + SIZE].some((y) => Math.abs(y1 - y) < 0.2 && Math.abs(y2 - y) < 0.2)
  for (let i = 0; i < pts.length; i++) {
    const [a, b] = [pts[i], pts[(i + 1) % pts.length]]
    if (!onBorder(a, b)) return `M${a.join(' ')}L${b.join(' ')}`
  }
  return undefined
}

export function Chart({
  line = GOOD_LINE,
  label,
  onPick,
  children,
  overlay,
}: {
  line?: Line
  label: string
  /** tap or click on the plot */
  onPick?: (clientX: number, clientY: number) => void
  children?: ReactNode
  /** HTML placed over the chart, in chart coordinates */
  overlay?: ReactNode
}) {
  const j = judge(line)
  const wrong = new Set(j.wrong)
  const d = extended(j)
  return (
    <>
      <p className="side-key">
        {(['apple', 'banana'] as const).map((kind) => (
          <span key={kind}>
            <span className={`swatch side-${kind}`} aria-hidden="true" />
            {kind} side
          </span>
        ))}
      </p>
    <div className="plot-wrap">
    <svg className="fruit-chart" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={label} onClick={onPick && ((e) => onPick(e.clientX, e.clientY))}>
      <rect className="plot-bg" x={LEFT} y={TOP} width={SIZE} height={SIZE} />
      <polygon className="side-apple" points={sidePolygon(j, -1)} />
      <polygon className="side-banana" points={sidePolygon(j, 1)} />
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} className="grid" d={`M${LEFT + i * 36} ${TOP}V${TOP + SIZE}M${LEFT} ${TOP + i * 36}H${LEFT + SIZE}`} />
      ))}
      {LENGTH_TICKS.map((t) => (
        <text key={t} className="tick-text" x={toXY({ length: t, yellow: 0 })[0]} y={TOP + SIZE + 18} textAnchor="middle">
          {t}
        </text>
      ))}
      {YELLOW_TICKS.map((t) => (
        <text key={t} className="tick-text" x={LEFT - 9} y={toXY({ length: 4, yellow: t })[1] + 5} textAnchor="end">
          {t}
        </text>
      ))}
      <text className="axis-text" x={LEFT + SIZE / 2} y={VIEW_H - 8} textAnchor="middle">
        length in cm →
      </text>
      <text className="axis-text" transform={`translate(19 ${TOP + SIZE / 2}) rotate(-90)`} textAnchor="middle">
        yellowness, 0 to 10 →
      </text>
      {d && <path className="divider" d={d} />}
      {FRUIT.map((f) => {
        const [x, y] = toXY(f)
        return (
          <g key={`${f.length}-${f.yellow}`} transform={`translate(${x} ${y})`}>
            {wrong.has(f) && <circle className="wrong-ring" r="17" data-wrong="" />}
            <FruitIcon kind={f.kind} yellow={f.yellow} />
          </g>
        )
      })}
      {children}
    </svg>
      {overlay}
    </div>
    </>
  )
}
