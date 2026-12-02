import { Fig, fmt, useUid } from '../../../../components'
import { infAbs, infHuber, infSquared, lossAbs, lossHuber, lossSquared } from './m07Math'

/** Side view of the column space: b, its foot p, the error e and a second point q with its longer miss. */
export function ResidualTriangle() {
  const uid = useUid()
  const base = 190
  return (
    <Fig caption="Side view, with the column space C(A) seen edge-on as the horizontal band. The error e from b to its foot p is perpendicular to the plane. Any other point q of the plane is reached by a longer path, the hypotenuse of a right triangle with legs e and p to q.">
      <svg className="m07-fig" viewBox="0 0 480 230" role="img" aria-label="The vector b above a plane. The perpendicular from b meets the plane at p. A second point q on the plane is joined to b by a longer slanted line.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m07-ah-b" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <rect className="m07-plane" x={30} y={base - 8} width={420} height={16} />
        <text className="m07-tick" x={440} y={base + 30} textAnchor="end">
          column space C(A)
        </text>
        <line className="m07-hyp" x1={150} y1={50} x2={340} y2={base} />
        <line className="m07-arrow-b" x1={150} y1={50} x2={150} y2={base - 4} markerEnd={`url(#${uid}a)`} />
        <path className="m07-right" d={`M150,${base - 16} L162,${base - 16} L162,${base - 4}`} />
        <line className="m07-leg" x1={150} y1={base} x2={340} y2={base} />
        <circle className="m07-foot" cx={150} cy={base} r={5} />
        <circle className="m07-foot m07-foot-n" cx={340} cy={base} r={5} />
        <text className="m07-lab m07-lab-b" x={150} y={34} textAnchor="middle">
          b
        </text>
        <text className="m07-lab m07-lab-e" x={128} y={118} textAnchor="middle">
          e
        </text>
        <text className="m07-lab m07-lab-p" x={150} y={base + 30} textAnchor="middle">
          p = Ax̂
        </text>
        <text className="m07-lab m07-lab-n" x={340} y={base + 30} textAnchor="middle">
          q = Ax
        </text>
        <text className="m07-tick" x={262} y={112} textAnchor="middle">
          b − Ax
        </text>
      </svg>
    </Fig>
  )
}

const T = [0, 1, 2, 3]
const Y = [1, 2, 2, 5]

/** The four points, the least-squares line 0.7 + 1.2 t and its four residuals. */
export function FourPointsFig() {
  const X = (t: number) => 70 + t * 110
  const P = (y: number) => 210 - y * 30
  const res = Y.map((y, i) => y - (0.7 + 1.2 * T[i]))
  return (
    <Fig caption="The four boxes of the running example. The line is the least-squares fit 0.7 + 1.2 t. Each vertical segment is a residual, and the four residuals 0.3, 0.1, −1.1 and 0.7 add to zero.">
      <svg className="m07-fig" viewBox="0 0 480 240" role="img" aria-label="Four points and the fitted line y = 0.7 + 1.2 t with a vertical residual segment from each point to the line.">
        <line className="m07-axis" x1={40} y1={P(0)} x2={440} y2={P(0)} />
        <line className="m07-axis" x1={40} y1={P(0)} x2={40} y2={20} />
        <line className="m07-fit-sq" x1={X(-0.3)} y1={P(0.7 - 0.36)} x2={X(3.2)} y2={P(0.7 + 3.84)} />
        {T.map((t, i) => (
          <g key={t}>
            <line className="m07-resid" x1={X(t)} y1={P(Y[i])} x2={X(t)} y2={P(Y[i] - res[i])} />
            <circle className="m07-pt" cx={X(t)} cy={P(Y[i])} r={5} />
            <text className="m07-tick" x={X(t) + (i === 3 ? -14 : 14)} y={P(Y[i] - res[i] / 2) + 4} textAnchor={i === 3 ? 'end' : 'start'}>
              {fmt(res[i], 1)}
            </text>
            <text className="m07-tick" x={X(t)} y={P(0) + 18} textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
      </svg>
    </Fig>
  )
}

/** Loss and influence (its slope) for squared, absolute and Huber loss. */
export function CostOfAMiss() {
  const xs = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1)
  const X = (r: number) => 60 + ((r + 4) / 8) * 380
  const path = (f: (r: number) => number, y0: number, k: number) => xs.map((r, i) => `${i ? 'L' : 'M'}${X(r).toFixed(1)},${(y0 - f(r) * k).toFixed(1)}`).join(' ')
  return (
    <Fig caption="Top: the cost of a residual r. Bottom: the influence, the slope of the cost, which says how hard a point pulls on the fit. The squared loss pulls in proportion to the miss with no limit. The absolute and Huber losses cap the pull at 1 (Huber with delta = 1).">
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
        <text className="m07-lab m07-lab-sq" x={X(3.3)} y={34} textAnchor="middle">
          squared
        </text>
        <text className="m07-lab m07-lab-abs" x={X(3.6)} y={96} textAnchor="middle">
          absolute
        </text>
        <text className="m07-lab m07-lab-hu" x={X(2.6)} y={138} textAnchor="middle">
          Huber
        </text>
      </svg>
    </Fig>
  )
}
