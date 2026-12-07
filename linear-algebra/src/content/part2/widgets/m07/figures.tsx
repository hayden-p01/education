import { Fig } from '../../../../components'
import { infAbs, infHuber, infSquared, lossAbs, lossHuber, lossSquared } from './m07Math'

/** Loss and influence (its slope) for squared, absolute and Huber loss. */
export function CostOfAMiss() {
  const xs = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1)
  const X = (r: number) => 60 + ((r + 4) / 8) * 380
  const path = (f: (r: number) => number, y0: number, k: number) => xs.map((r, i) => `${i ? 'L' : 'M'}${X(r).toFixed(1)},${(y0 - f(r) * k).toFixed(1)}`).join(' ')
  return (
    <Fig caption="Top: the cost of a residual r. Bottom: the influence, the slope of the cost, which says how hard a point pulls on the fit. The squared loss pulls in proportion to the miss with no limit. The absolute loss (dotted) and the Huber loss (dashed, delta = 1) cap the pull at 1.">
      <svg className="m07-fig" viewBox="0 0 480 360" role="img" aria-label="Two panels. The top shows squared, absolute and Huber loss against the residual. The bottom shows their slopes: a straight line for squared loss, a step for absolute loss and a line that flattens at plus and minus one for Huber.">
        <line className="m07-axis" x1={60} y1={150} x2={440} y2={150} />
        <line className="m07-axis" x1={X(0)} y1={20} x2={X(0)} y2={150} />
        <path className="m07-c-sq" d={path(lossSquared, 150, 16)} />
        <path className="m07-c-abs" d={path(lossAbs, 150, 16)} />
        <path className="m07-c-hu" d={path(lossHuber, 150, 16)} />
        <text className="m07-tick" x={72} y={24}>
          cost
        </text>
        <line className="m07-axis" x1={60} y1={265} x2={440} y2={265} />
        <line className="m07-axis" x1={X(0)} y1={190} x2={X(0)} y2={340} />
        <path className="m07-c-sq" d={path(infSquared, 265, 18)} />
        <path className="m07-c-abs" d={path(infAbs, 265, 18)} />
        <path className="m07-c-hu" d={path(infHuber, 265, 18)} />
        <text className="m07-tick" x={72} y={204}>
          influence
        </text>
        {[-4, -2, 0, 2, 4].map((r) => (
          <text key={r} className="m07-tick" x={X(r)} y={356} textAnchor="middle">
            {r}
          </text>
        ))}
        <text className="m07-lab m07-lab-c" x={X(3.3)} y={34} textAnchor="middle">
          squared
        </text>
        <text className="m07-lab m07-lab-e0" x={X(3.6)} y={96} textAnchor="middle">
          absolute
        </text>
        <text className="m07-lab m07-lab-fg" x={X(2.6)} y={138} textAnchor="middle">
          Huber
        </text>
      </svg>
    </Fig>
  )
}
