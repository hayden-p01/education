import { Fig, fmt } from '../../../../components'
import { TRUE_DEG, kabschScene } from './m12bMath'

const poly = (pts: [number, number][], ox: number, oy: number, s: number) => pts.map((p) => `${(ox + p[0] * s).toFixed(1)},${(oy - p[1] * s).toFixed(1)}`).join(' ')

/** Six matched points before and after the Kabsch rotation. */
export function KabschFig() {
  const { P, Q, fitted, angleDeg } = kabschScene()
  return (
    <Fig caption={`Left: six points P (grey). Right: the same points seen after an unknown turn by ${TRUE_DEG} degrees, a shift and a little noise (magenta, Q). The dashed green outline is P after the Kabsch rotation and shift, which recovers an angle of ${fmt(angleDeg, 1)} degrees.`}>
      <svg className="m12b-fig" viewBox="0 0 480 190" role="img" aria-label={`Two panels. Left, a six-point shape P. Right, the rotated and shifted noisy copy Q with the fitted copy of P drawn on top of it. The recovered rotation angle is ${fmt(angleDeg, 1)} degrees.`}>
        <polygon className="m12b-src" points={poly(P, 120, 100, 62)} />
        <polygon className="m12b-tgt" points={poly(Q, 350, 100, 62)} />
        <polygon className="m12b-fit" points={poly(fitted, 350, 100, 62)} />
        <text className="m12b-lab m12b-lab-a" x={120} y={178} textAnchor="middle">
          P
        </text>
        <text className="m12b-lab m12b-lab-h" x={350} y={178} textAnchor="middle">
          Q and R P + t
        </text>
      </svg>
    </Fig>
  )
}
