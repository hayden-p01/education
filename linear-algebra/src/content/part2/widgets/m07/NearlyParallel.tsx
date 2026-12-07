import { useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, fmt, useSweep, useUid } from '../../../../components'
import { tilt } from './m07Math'

const W = 480
const H = 230
const OX = 130
const OY = 150
const K = 60 // px per unit

const sx = (x: number) => OX + x * K
const sy = (y: number) => OY - y * K
const f2 = (v: number) => fmt(v, 2)

/** Two columns that lean toward each other: the foot barely moves, the coefficients swing. */
export function NearlyParallel() {
  const uid = useUid()
  const [theta, setTheta] = useState(60)
  const [s, setS] = useState(0.1)
  const [showNudge, setShowNudge] = useState(true)
  const anim = useSweep({ from: 90, to: 2, steps: 11, value: theta, setValue: (v) => setTheta(Math.round(v)) })
  const t = tilt(theta, s)
  const a2: [number, number] = [t.A[1], t.A[3]]
  const walk = (x: readonly number[]) => `${sx(0)},${sy(0)} ${sx(x[0])},${sy(0)} ${sx(x[0] + x[1] * a2[0])},${sy(x[1] * a2[1])}`
  const foot = (p: readonly number[]) => ({ cx: sx(p[0]), cy: sy(p[1]) })
  const move = Math.hypot(t.xNudged[0] - t.x[0], t.xNudged[1] - t.x[1])
  const label = (x: number, y: number, text: string, cls: string) => (
    <text className={`m07-lab ${cls}`} x={Math.max(14, Math.min(W - 14, x))} y={Math.max(16, Math.min(H - 6, y))} textAnchor="middle">
      {text}
    </text>
  )

  return (
    <Widget title="Nearly parallel columns" id="m07-nearly-parallel" ref={anim.ref}>
      <Controls anim={anim} label="Close the angle between the columns">
        <Slider label="Angle between columns" min={2} max={90} step={1} value={theta} onChange={setTheta} unit="deg" />
        <Slider label="Nudge of b (in the plane)" min={0} max={0.2} step={0.01} value={s} onChange={setS} />
        <Toggle label="Show the nudged fit" checked={showNudge} onChange={setShowNudge} />
      </Controls>
      <svg
        className="m07-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Top view of the plane spanned by two columns at ${theta} degrees. The fitted point p moves ${f2(s)} when b is nudged; the coefficients move ${f2(move)}.`}
      >
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
          <marker id={`${uid}ma`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m07-ah-a" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          <polyline className="m07-walk" points={walk(t.x)} />
          {showNudge && <polyline className="m07-walk m07-walk-n" points={walk(t.xNudged)} />}
          <line className="m07-arrow-a" x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(0)} markerEnd={`url(#${uid}ma)`} />
          <line className="m07-arrow-a" x1={sx(0)} y1={sy(0)} x2={sx(a2[0])} y2={sy(a2[1])} markerEnd={`url(#${uid}ma)`} />
          <circle className="m07-foot" r={4} {...foot(t.p)} />
          {showNudge && <circle className="m07-foot m07-foot-n" r={4} {...foot(t.pNudged)} />}
        </g>
        {label(sx(1) + 6, sy(0) + 20, 'a₁', 'm07-lab-c')}
        {label(sx(a2[0]) - 4, sy(a2[1]) - 12, 'a₂', 'm07-lab-c')}
        {label(sx(t.p[0]) + 22, sy(t.p[1]) + 22, 'p', 'm07-lab-c')}
      </svg>
      <Readout live>
        <div className="m07-pre">
          {`b = (1, 1) in these columns;  coefficients x̂ = (${f2(t.x[0])}, ${f2(t.x[1])})\n`}
          {showNudge && `nudged b: p moves ${f2(s)},  x̂ becomes (${f2(t.xNudged[0])}, ${f2(t.xNudged[1])}), a move of ${f2(move)}\n`}
          {`cond(A) = ${fmt(t.kappaA, 1)},  cond(AᵀA) = ${fmt(t.kappaAtA, 0)}\n`}
          {`forming AᵀA costs about ${fmt(t.digitsLost, 1)} digits (float32 has about 7)`}
        </div>
      </Readout>
    </Widget>
  )
}
