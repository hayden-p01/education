import { useMemo, useRef, useState } from 'react'
import { Controls, Readout, Slider, Widget, apply, fmt, svd2, unitCircle, useSweep, type Vec2 } from '../../../../components'
import { Handle } from './Handle'
import { L1, L2, armElbow, armJac, clamp, ikTrajectory, snap } from './m14Math'

const W = 420
const C = W / 2
const K = 100 // px per length unit; the reach is 1.8 so the arm fits
const X = (x: number) => C + x * K
const Y = (y: number) => C - y * K
const f = (x: number) => fmt(x, 2)
const N = 20
const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI
const CIRCLE = unitCircle(48)

/** A two-link arm that solves "J dtheta = error" once per iteration. Drag the target, change the start pose and the damping. */
export function IkArm() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [target, setTarget] = useState<Vec2>([0.3, 1.4])
  const [bend, setBend] = useState(60)
  const [lambda, setLambda] = useState(0)
  const [it, setIt] = useState(0)
  const anim = useSweep({ from: 0, to: N, steps: N, value: it, setValue: setIt })

  const traj = useMemo(() => ikTrajectory([rad(30), rad(bend)], target, lambda, N), [target, bend, lambda])
  const k = clamp(Math.round(it), 0, N)
  const cur = traj[k]
  const theta = cur.theta
  const elbow = armElbow(theta)
  const hand = cur.hand
  const J = armJac(theta)
  const sv = svd2(J).s
  const ell = CIRCLE.map((q) => apply(J, q))
  const shownStep = Math.min(cur.step, 999)

  const setT = (m: Vec2) => {
    const r = Math.hypot(m[0], m[1])
    const lim = 1.75
    const q: Vec2 = r > lim ? [(m[0] * lim) / r, (m[1] * lim) / r] : m
    setTarget([snap(q[0], 0.05), snap(q[1], 0.05)])
  }
  const toMath = (px: number, py: number): Vec2 => [(px - C) / K, (C - py) / K]
  const tPx: [number, number] = [X(target[0]), Y(target[1])]
  const trail = traj.slice(0, k + 1).map((s) => s.hand)
  const inside = (v: number) => clamp(v, 14, W - 14)

  return (
    <Widget title="Two-link arm: inverse kinematics by repeated linearization" id="m14-arm" ref={anim.ref}>
      <Controls anim={anim} label="One Jacobian step per frame">
        <Slider label="Start elbow bend" min={1} max={120} step={1} value={bend} onChange={setBend} unit="°" />
        <Slider label="Damping λ" min={0} max={0.5} step={0.05} value={lambda} onChange={setLambda} />
        <Slider label="Iteration" min={0} max={N} step={1} value={k} onChange={setIt} />
      </Controls>
      <svg
        ref={svgRef}
        className="m14-svg"
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={`A two-link arm after ${k} Jacobian steps. The hand is at (${f(hand[0])}, ${f(hand[1])}), ${f(cur.err)} from the target at (${f(target[0])}, ${f(target[1])}). The smaller singular value of J is ${f(sv[1])}.`}
      >
        <circle className="m14-reach" cx={C} cy={C} r={(L1 + L2) * K} />
        <path className="m14-trail" d={trail.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' ')} />
        <path className="m14-ell" d={ell.map((q, i) => `${i ? 'L' : 'M'}${(X(hand[0]) + 0.5 * K * q[0]).toFixed(1)},${(Y(hand[1]) - 0.5 * K * q[1]).toFixed(1)}`).join(' ') + ' Z'} />
        <line className="m14-link" x1={C} y1={C} x2={X(elbow[0])} y2={Y(elbow[1])} />
        <line className="m14-link" x1={X(elbow[0])} y1={Y(elbow[1])} x2={X(hand[0])} y2={Y(hand[1])} />
        <circle className="m14-joint" cx={C} cy={C} r={6} />
        <circle className="m14-joint" cx={X(elbow[0])} cy={Y(elbow[1])} r={5} />
        <circle className="m14-hand" cx={X(hand[0])} cy={Y(hand[1])} r={6} />
        <line className="m14-miss" x1={X(hand[0])} y1={Y(hand[1])} x2={tPx[0]} y2={tPx[1]} />
        <text className="m14-lab" x={inside(tPx[0] + 16)} y={inside(tPx[1] - 12)} textAnchor="middle">
          target
        </text>
        <Handle
          svgRef={svgRef}
          cx={tPx[0]}
          cy={tPx[1]}
          label="Target for the hand"
          valueText={`target = (${f(target[0])}, ${f(target[1])})`}
          onDrag={(px, py) => setT(toMath(px, py))}
          onNudge={(dx, dy) => setT(toMath(tPx[0] + dx, tPx[1] + dy))}
        />
      </svg>
      <Readout live>
        <div className="m14-pre">
          {`iteration ${k}:  hand error ${f(cur.err)}\n`}
          {`joint angles (${f(deg(theta[0]))}°, ${f(deg(theta[1]))}°)\n`}
          {`J = [[${f(J[0])}, ${f(J[1])}], [${f(J[2])}, ${f(J[3])}]]\n`}
          {`singular values ${f(sv[0])} and ${f(sv[1])}\n`}
          {`last joint step |dθ| = ${shownStep >= 999 ? '> 999' : f(shownStep)} rad`}
        </div>
      </Readout>
    </Widget>
  )
}
