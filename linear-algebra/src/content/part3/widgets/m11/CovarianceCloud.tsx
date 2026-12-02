import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, apply, fmt, unitCircle, useSweep, type Vec2 } from '../../../../components'
import { cholesky2, covariance, shapeCloud, standardCloud, symEig, symFunc } from './m11Math'

const W = 400
const C0 = W / 2
const K = 56
type View = 'cloud' | 'white' | 'chol'
const VIEWS = [
  { value: 'cloud' as View, label: 'Data cloud' },
  { value: 'white' as View, label: 'Whitened: C^(-1/2) x' },
  { value: 'chol' as View, label: 'Unit circle through L' },
]
const Z = standardCloud(7, 90)
const CIRCLE = unitCircle(72)

/** Covariance cloud: shape a Gaussian cloud, read C, whiten it, or push a circle through the Cholesky factor. */
export function CovarianceCloud() {
  const [s1, setS1] = useState(1.5)
  const [s2, setS2] = useState(0.5)
  const [theta, setTheta] = useState(30)
  const [view, setView] = useState<View>('cloud')
  const [ellipse, setEllipse] = useState(true)
  const anim = useSweep({ from: 0, to: 180, steps: 12, value: theta, setValue: setTheta })

  const pts = useMemo(() => shapeCloud(Z, s1, s2, theta), [s1, s2, theta])
  const C = useMemo(() => covariance(pts), [pts])
  const eg = useMemo(() => symEig(C.c11, C.c12, C.c22), [C])
  const L = useMemo(() => cholesky2(C), [C])
  const root = useMemo(() => symFunc(C, Math.sqrt), [C])
  const iroot = useMemo(() => symFunc(C, (x) => 1 / Math.sqrt(x)), [C])

  const sx = (x: number) => C0 + x * K
  const sy = (y: number) => C0 - y * K
  const poly = (ps: readonly Vec2[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join('')
  const shown: Vec2[] = view === 'white' ? pts.map((p) => apply(iroot, [p[0] - C.mean[0], p[1] - C.mean[1]])) : pts
  const eigEllipse = CIRCLE.map((p) => apply(root, p))
  const lRing = L ? CIRCLE.map((p) => apply(L, p)) : []
  const lMark = L ? apply(L, [1, 0]) : ([0, 0] as Vec2)
  const rMark = apply(root, [1, 0])
  const ang = (Math.atan2(eg.q[0][1], eg.q[0][0]) * 180) / Math.PI
  const axisAng = ((ang % 180) + 180) % 180

  return (
    <Widget title="Covariance cloud" id="m11-covariance-cloud" ref={anim.ref}>
      <Controls anim={anim} label="Turn the cloud from 0 to 180 degrees">
        <Select<View> label="View" value={view} options={VIEWS} onChange={setView} />
        <Toggle label="Show eigen-ellipse and axes" checked={ellipse} onChange={setEllipse} />
      </Controls>
      <div className="m11-sliders">
        <Slider label="Spread along the long axis" min={0.3} max={1.6} step={0.1} value={s1} onChange={setS1} />
        <Slider label="Spread along the short axis" min={0.1} max={1.6} step={0.1} value={s2} onChange={setS2} />
        <Slider label="Tilt of the long axis" min={0} max={180} step={5} value={theta} onChange={setTheta} unit="deg" />
      </div>
      <svg className="m11-svg" viewBox={`0 0 ${W} ${W}`} role="img" aria-label={`A cloud of 90 points with covariance [[${fmt(C.c11)}, ${fmt(C.c12)}], [${fmt(C.c12)}, ${fmt(C.c22)}]]. View: ${VIEWS.find((v) => v.value === view)?.label}.`}>
        <defs><clipPath id="m11-cc-clip"><rect x={0} y={0} width={W} height={W} /></clipPath></defs>
        <line className="m11-axis" x1={0} y1={C0} x2={W} y2={C0} />
        <line className="m11-axis" x1={C0} y1={0} x2={C0} y2={W} />
        <g clipPath="url(#m11-cc-clip)">
          {view === 'chol' && L && (
            <>
              <path className="m11-ghost" d={poly(CIRCLE)} />
              <path className="m11-ring-l" d={poly(lRing)} />
              <path className="m11-ring-r" d={poly(eigEllipse)} />
              <circle className="m11-dot-0" cx={sx(1)} cy={sy(0)} r={5} />
              <circle className="m11-dot-l" cx={sx(lMark[0])} cy={sy(lMark[1])} r={5} />
              <circle className="m11-dot-r" cx={sx(rMark[0])} cy={sy(rMark[1])} r={5} />
            </>
          )}
          {shown.map((p, i) => (
            <circle key={i} className={view === 'chol' ? 'm11-pt m11-pt-faint' : 'm11-pt'} cx={sx(p[0])} cy={sy(p[1])} r={2.6} />
          ))}
          {ellipse && view === 'cloud' && (
            <>
              <path className="m11-ring-r" d={poly(eigEllipse.map((p) => [p[0] + C.mean[0], p[1] + C.mean[1]] as Vec2))} />
              <line className="m11-q1" x1={sx(C.mean[0] - eg.q[0][0] * Math.sqrt(eg.l[0]) * 1.6)} y1={sy(C.mean[1] - eg.q[0][1] * Math.sqrt(eg.l[0]) * 1.6)} x2={sx(C.mean[0] + eg.q[0][0] * Math.sqrt(eg.l[0]) * 1.6)} y2={sy(C.mean[1] + eg.q[0][1] * Math.sqrt(eg.l[0]) * 1.6)} />
              <line className="m11-q2" x1={sx(C.mean[0] - eg.q[1][0] * Math.sqrt(eg.l[1]) * 1.6)} y1={sy(C.mean[1] - eg.q[1][1] * Math.sqrt(eg.l[1]) * 1.6)} x2={sx(C.mean[0] + eg.q[1][0] * Math.sqrt(eg.l[1]) * 1.6)} y2={sy(C.mean[1] + eg.q[1][1] * Math.sqrt(eg.l[1]) * 1.6)} />
            </>
          )}
          {ellipse && view === 'white' && <path className="m11-ring-r" d={poly(CIRCLE)} />}
        </g>
        <text className="m11-lab" x={10} y={22}>{view === 'cloud' ? 'x' : view === 'white' ? 'C^(-1/2) x' : 'L z'}</text>
      </svg>
      <Readout live>
        <div className="m11-pre">
          {`C = [[${fmt(C.c11, 3)}, ${fmt(C.c12, 3)}], [${fmt(C.c12, 3)}, ${fmt(C.c22, 3)}]]\n`}
          {`λ₁ = ${fmt(eg.l[0], 3)}, λ₂ = ${fmt(eg.l[1], 3)}, long axis at ${fmt(axisAng, 1)}°\n`}
          {L ? `L = [[${fmt(L[0], 3)}, 0], [${fmt(L[2], 3)}, ${fmt(L[3], 3)}]]   (L Lᵀ = C)` : 'C is not positive definite: no Cholesky factor'}
          {view === 'white' ? '\ncovariance of the drawn points: identity' : ''}
          {view === 'chol' ? '\nmagenta dot: L(1,0).  lime dot: C^(1/2)(1,0).  Same ring, different square roots.' : ''}
        </div>
      </Readout>
    </Widget>
  )
}
