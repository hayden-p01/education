import { Fig } from '../../../../components'

/** Two ellipses with the same long axis: a round one (kappa = 1.5) and a flat one (kappa = 12). */
export function EllipseFig() {
  const cx1 = 120
  const cx2 = 350
  const cy = 90
  const ell = (cx: number, a: number, b: number, label: string) => (
    <g>
      <ellipse className="m17-ell" cx={cx} cy={cy} rx={a} ry={b} />
      <line className="m17-axis-a" x1={cx - a} y1={cy} x2={cx + a} y2={cy} />
      <line className="m17-axis-b" x1={cx} y1={cy - b} x2={cx} y2={cy + b} />
      <text className="m17-lab" x={cx} y={168} textAnchor="middle">
        {label}
      </text>
    </g>
  )
  return (
    <Fig caption="The image of the unit circle under A, for two matrices with the same largest singular value (the long cyan axis, 90 units). Left: the short axis is 60, so κ = 1.5 and every direction is stretched about equally. Right: the short axis is 7.5, so κ = 12, and a change in the output along the short axis needs a twelve times larger change in the input.">
      <svg className="m17-fig" viewBox="0 0 480 180" role="img" aria-label="Two ellipses. The left one is nearly round with kappa 1.5. The right one is flat with kappa 12.">
        {ell(cx1, 90, 60, 'κ = 1.5')}
        {ell(cx2, 90, 7.5, 'κ = 12')}
      </svg>
    </Fig>
  )
}
