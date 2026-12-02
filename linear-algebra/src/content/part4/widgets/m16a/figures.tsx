import { Fig, useUid } from '../../../../components'

const W = 480
const H = 320
const S = 62
const sx = (x: number) => W / 2 + S * x
const sy = (y: number) => H / 2 - S * y

/** Level sets of f = 2.5x^2 + 3xy + 2.5y^2 with the worked gradient step and Newton step from p = (2, 0). */
export function HandWorkedFig() {
  const uid = useUid()
  // 4 a^2 + b^2 = c in the eigen-coordinates a (along (1,1)/sqrt2) and b (along (1,-1)/sqrt2)
  const ellipse = (c: number) => {
    const r = Math.SQRT1_2
    let d = ''
    for (let i = 0; i <= 100; i++) {
      const ph = (2 * Math.PI * i) / 100
      const a = (Math.sqrt(c) / 2) * Math.cos(ph)
      const b = Math.sqrt(c) * Math.sin(ph)
      const x = r * (a + b)
      const y = r * (a - b)
      d += `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`
    }
    return d
  }
  return (
    <Fig
      caption={
        <>
          Level sets of <i>f</i> = 2.5<i>x</i>² + 3<i>xy</i> + 2.5<i>y</i>². The long axis runs along (1, −1), the direction of curvature 2, and the short axis along (1, 1), the direction of curvature 8. From <i>p</i> = (2, 0) the gradient step (η = 0.2, cyan) reaches (0, −1.2) and the Newton step (magenta) lands on the minimum.
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Elliptical level sets with a point p at (2, 0), a gradient step to (0, minus 1.2) and a Newton step to the origin.">
        <defs>
          <marker id={`${uid}g`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path className="ah-acc" d="M0,0 L10,5 L0,10 z" />
          </marker>
          <marker id={`${uid}n`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path className="ah-heat" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <line className="s-grid" x1={0} y1={sy(0)} x2={W} y2={sy(0)} />
        <line className="s-grid" x1={sx(0)} y1={0} x2={sx(0)} y2={H} />
        {[0.5, 2, 5, 10, 20].map((c) => (
          <path key={c} className="s-line" d={ellipse(c)} fill="none" />
        ))}
        <line className="s-dash" x1={sx(-2.6)} y1={sy(2.6)} x2={sx(2.6)} y2={sy(-2.6)} />
        <line className="s-dash" x1={sx(-2)} y1={sy(-2)} x2={sx(2)} y2={sy(2)} />
        <line className="s-lineacc" x1={sx(2)} y1={sy(0)} x2={sx(0)} y2={sy(-1.2)} markerEnd={`url(#${uid}g)`} />
        <line className="s-lineheat" x1={sx(2)} y1={sy(0)} x2={sx(0.05)} y2={sy(0)} markerEnd={`url(#${uid}n)`} />
        <circle className="s-accf" cx={sx(2)} cy={sy(0)} r={5} />
        <text className="t t-b" x={sx(2) + 8} y={sy(0) - 8}>
          p
        </text>
        <text className="t t-acc" x={sx(0) + 8} y={sy(-1.2) + 14}>
          gradient
        </text>
        <text className="t t-heat" x={sx(0) + 4} y={sy(0) - 8}>
          Newton
        </text>
      </svg>
    </Fig>
  )
}
