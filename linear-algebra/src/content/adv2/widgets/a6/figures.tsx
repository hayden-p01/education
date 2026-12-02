import { Fig, useUid } from '../../../../components'

/** Perturb, solve, retract on a curved set: step along the tangent line, then pull back onto the curve. */
export function RetractFig() {
  const uid = useUid()
  // circle of radius 110 centered at (220, 205); R sits at the top
  const cx = 220
  const cy = 215
  const r = 120
  const ang = (a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)]
  const R = ang(0)
  const step = 0.75 // length of the tangent step (arc length equals this on the curve)
  const tip = [R[0] + r * step, R[1]]
  const back = ang(step)
  const arcPts: string[] = []
  for (let a = -1.3; a <= 1.3; a += 0.05) arcPts.push(ang(a).map((x) => x.toFixed(1)).join(','))
  const retr: string[] = []
  for (let a = 0; a <= step + 1e-9; a += 0.05) retr.push(ang(a).map((x) => x.toFixed(1)).join(','))
  return (
    <Fig caption="The set of rotations is curved (a circle stands in for it here). A step δ lives on the flat tangent line at R. Adding δ to R would land off the curve. Applying Exp(δ) instead walks along the curve to R Exp(δ), which is still a rotation.">
      <svg className="a6-svg" viewBox="0 0 440 250" role="img" aria-label="A curved set with a tangent line at R, a step along the tangent line, and the retraction back onto the curve.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path className="ah-heat" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <polyline className="a6-manifold" points={arcPts.join(' ')} />
        <line className="a6-tangent" x1={R[0] - 130} x2={R[0] + 190} y1={R[1]} y2={R[1]} />
        <line className="a6-step" x1={R[0]} y1={R[1]} x2={tip[0] - 4} y2={tip[1]} markerEnd={`url(#${uid}a)`} />
        <line className="a6-gap" x1={tip[0]} y1={tip[1]} x2={back[0]} y2={back[1]} />
        <polyline className="a6-retr" points={retr.join(' ')} />
        <circle className="a6-pt-cur" cx={R[0]} cy={R[1]} r={6} />
        <circle className="a6-pt-cur" cx={back[0]} cy={back[1]} r={6} />
        <circle className="a6-pt-target" cx={tip[0]} cy={tip[1]} r={5} />
        <text className="t t-b a6-lab" x={R[0] - 14} y={R[1] - 12} textAnchor="end">
          R
        </text>
        <text className="t t-b a6-lab" x={back[0] + 12} y={back[1] + 4}>
          R Exp(δ)
        </text>
        <text className="t t-s a6-lab-prod" x={R[0] + 70} y={R[1] - 10}>
          step δ
        </text>
        <text className="t t-s a6-lab-axis" x={tip[0] - 4} y={tip[1] - 12} textAnchor="middle">
          R + δ: off the set
        </text>
      </svg>
    </Fig>
  )
}
