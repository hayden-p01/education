// A square map of any two measurements. On length and yellowness it is the lesson 03 chart: same axes,
// same orientation, same positions.
import type { MouseEvent, ReactNode } from 'react'
import { MEASURES, type Pair } from '../../logic/measure'
import { LEFT, SIZE, TOP } from '../geometry'
import { BOX, placeAt, type Place } from './mapGeometry'

export function MapPlot({ pair, label, onPick, children, overlay }: { pair: Pair; label: string; onPick?: (p: Place) => void; children?: ReactNode; overlay?: ReactNode }) {
  const [across, up] = [MEASURES[pair[0]], MEASURES[pair[1]]]
  const frac = (m: { min: number; max: number }, t: number) => (t - m.min) / (m.max - m.min)
  // three-digit tick labels need more room on the left; only the two-digit map is picked on, so picking is unaffected
  const room = up.max >= 100 ? 14 : 0
  const pick = onPick && ((e: MouseEvent<SVGSVGElement>) => onPick(placeAt(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY)))
  return (
    <div className="chart-box">
      <div className="plot-wrap">
        <svg className="fruit-chart" viewBox={`${-room} ${BOX.y} ${BOX.w + room} ${BOX.h}`} role="group" aria-label={label} onClick={pick}>
          <rect className="plot-bg l02-plot" x={LEFT} y={TOP} width={SIZE} height={SIZE} />
          {across.ticks.map((t) => {
            const x = LEFT + frac(across, t) * SIZE
            return (
              <g key={t}>
                <path className="grid" d={`M${x} ${TOP}V${TOP + SIZE}`} />
                <text className="tick-text" x={x} y={TOP + SIZE + 18} textAnchor="middle">
                  {t}
                </text>
              </g>
            )
          })}
          {up.ticks.map((t) => {
            const y = TOP + SIZE - frac(up, t) * SIZE
            return (
              <g key={t}>
                <path className="grid" d={`M${LEFT} ${y}H${LEFT + SIZE}`} />
                <text className="tick-text" x={LEFT - 8} y={y + 5} textAnchor="end">
                  {t}
                </text>
              </g>
            )
          })}
          <text className="axis-text" x={LEFT + SIZE / 2} y={BOX.y + BOX.h - 8} textAnchor="middle">
            {across.axis} →
          </text>
          <text className="axis-text" transform={`translate(${19 - room} ${TOP + SIZE / 2}) rotate(-90)`} textAnchor="middle">
            {up.axis} →
          </text>
          {children}
        </svg>
        {overlay}
      </div>
    </div>
  )
}
