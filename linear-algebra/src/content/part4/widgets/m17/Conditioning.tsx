import { useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, fmt, useSweep, useUid, type Vec2 } from '../../../../components'
import { conditioning, linePoints, type NudgeKind } from './m17Math'

const W = 440
const H = 300
const OX = 220
const OY = 150
const K = 36 // px per unit
const sx = (x: number) => OX + x * K
const sy = (y: number) => OY - y * K
const clampX = (v: number) => Math.max(14, Math.min(W - 14, v))
const clampY = (v: number) => Math.max(16, Math.min(H - 8, v))
const f2 = (v: number) => fmt(v, 2)
const sci = (v: number) => (Math.abs(v) >= 1000 ? v.toExponential(1) : fmt(v, 1))

/** Two lines meet at x. Nudging b moves the lines slightly; how far the meeting point slides is the condition number at work. */
export function Conditioning() {
  const uid = useUid()
  const [theta, setTheta] = useState(40)
  const [eps, setEps] = useState(2) // percent
  const [kind, setKind] = useState<NudgeKind>('worst')
  const [showNudge, setShowNudge] = useState(true)
  const anim = useSweep({ from: 90, to: 3, steps: 12, value: theta, setValue: (v) => setTheta(Math.round(v)) })
  const c = conditioning(theta, eps / 100, kind)
  const A = c.A
  const lines = (b: Vec2) =>
    [0, 1].map((i) => {
      const [p, q] = linePoints([A[2 * i], A[2 * i + 1]], b[i])
      return `${sx(p[0])},${sy(p[1])} ${sx(q[0])},${sy(q[1])}`
    })
  const orig = lines(c.b)
  const nudged = lines([c.b[0] + c.db[0], c.b[1] + c.db[1]])
  const moved = Math.hypot(c.xNudged[0] - c.x[0], c.xNudged[1] - c.x[1])

  return (
    <Widget title="Two lines, one crossing point" id="m17-conditioning" ref={anim.ref}>
      <Controls anim={anim} label="Rotate the lines toward each other">
        <Slider label="Angle between the lines" min={3} max={90} step={1} value={theta} onChange={setTheta} unit="deg" />
        <Slider label="Size of the nudge to b" min={0} max={5} step={0.5} value={eps} onChange={setEps} unit="%" />
        <Select<NudgeKind>
          label="Direction of the nudge"
          value={kind}
          options={[
            { value: 'worst', label: 'Along the short axis (worst)' },
            { value: 'harmless', label: 'Along the long axis (harmless)' },
          ]}
          onChange={setKind}
        />
        <Toggle label="Show the nudged lines" checked={showNudge} onChange={setShowNudge} />
      </Controls>
      <svg
        className="m17-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Two lines crossing at the solution x with an angle of ${theta} degrees between them. Nudging b by ${f2(eps)} percent moves the crossing point by ${f2(moved)} units. The condition number is ${sci(c.kappa)}.`}
      >
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          <line className="m17-axis" x1={0} y1={OY} x2={W} y2={OY} />
          <line className="m17-axis" x1={OX} y1={0} x2={OX} y2={H} />
          <polyline className="m17-line m17-line-a" points={orig[0]} />
          <polyline className="m17-line m17-line-b" points={orig[1]} />
          {showNudge && <polyline className="m17-line m17-line-a m17-nudged" points={nudged[0]} />}
          {showNudge && <polyline className="m17-line m17-line-b m17-nudged" points={nudged[1]} />}
          <circle className="m17-sol" r={5} cx={sx(c.x[0])} cy={sy(c.x[1])} />
          {showNudge && <circle className="m17-sol m17-sol-n" r={5} cx={clampX(sx(c.xNudged[0]))} cy={clampY(sy(c.xNudged[1]))} />}
        </g>
        <text className="m17-lab" x={clampX(sx(c.x[0]) + 18)} y={clampY(sy(c.x[1]) + 4)} textAnchor="middle">
          x
        </text>
        {showNudge && moved > 0.05 && (
          <text className="m17-lab m17-lab-n" x={clampX(sx(c.xNudged[0]) + 22)} y={clampY(sy(c.xNudged[1]) + 4)} textAnchor="middle">
            x + δx
          </text>
        )}
      </svg>
      <Readout live>
        <div className="m17-pre">
          {`angle ${theta}°,  singular values ${f2(c.sigma[0])} and ${f2(c.sigma[1])},  κ = ${sci(c.kappa)}\n`}
          {`b changes by ${f2(c.relB * 100)}%,  x changes by ${f2(c.relX * 100)}%\n`}
          {`ratio ${f2(c.ratio)}  (never above κ = ${sci(c.kappa)})\n`}
          {`worst case: about ${fmt(c.digitsLost, 1)} decimal digits lost`}
        </div>
      </Readout>
    </Widget>
  )
}
