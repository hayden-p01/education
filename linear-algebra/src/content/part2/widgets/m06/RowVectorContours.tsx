import { useRef, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, dot, fmt, norm, useSweep, useUid, type Vec2 } from '../../../../components'
import { Handle } from './Handle'
import { clamp, levelPoint, levelSpacing, sheetsCrossed, snap } from './m06Math'

const W = 420
const C = W / 2
const K = 50
const BASE_LIM = 2.6
const X = (x: number) => C + x * K
const Y = (y: number) => C - y * K
const f = (x: number) => fmt(x, 2)
const inside = (v: number) => clamp(v, 12, W - 12)

/** Contour lines of the function x -> w^T x: drag the tip of w and a test point x. */
export function RowVectorContours() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const [wBase, setWBase] = useState<Vec2>([2, 1])
  const [x, setX] = useState<Vec2>([2.5, 2])
  const [s, setS] = useState(1)
  const [ramp, setRamp] = useState(true)
  const anim = useSweep({ from: 0.5, to: 1.5, steps: 10, value: s, setValue: setS })

  const w: Vec2 = [wBase[0] * s, wBase[1] * s]
  const nw = norm(w)
  const spacing = levelSpacing(w)
  const v = dot(w, x)
  const u: Vec2 = [w[0] / nw, w[1] / nw] // unit direction of w
  const d: Vec2 = [-u[1], u[0]] // direction along the level lines
  const N = Math.ceil(5.7 * nw)
  const cs = Array.from({ length: 2 * N + 1 }, (_, i) => i - N)
  const pxSpacing = K * spacing
  const stride = Math.max(1, Math.ceil(26 / pxSpacing))
  const foot = levelPoint(w, v)
  const g = 6 / nw // the ramp saturates at w^T x = +-6

  const toMath = (px: number, py: number): Vec2 => [(px - C) / K, (C - py) / K]
  const setW = (m: Vec2) => {
    const b: Vec2 = [snap(clamp(m[0] / s, -BASE_LIM, BASE_LIM)), snap(clamp(m[1] / s, -BASE_LIM, BASE_LIM))]
    if (Math.hypot(b[0], b[1]) >= 0.3) setWBase(b)
  }
  const setPoint = (m: Vec2) => setX([snap(clamp(m[0], -4, 4)), snap(clamp(m[1], -4, 4))])
  const wTip: [number, number] = [X(w[0]), Y(w[1])]
  const xPt: [number, number] = [X(x[0]), Y(x[1])]
  const line = (c: number) => {
    const q = levelPoint(w, c)
    return { x1: X(q[0] - 8 * d[0]), y1: Y(q[1] - 8 * d[1]), x2: X(q[0] + 8 * d[0]), y2: Y(q[1] + 8 * d[1]) }
  }
  const sheets = sheetsCrossed(w, x)

  return (
    <Widget title="Contour lines of a row vector" id="m06-contours" ref={anim.ref}>
      <Controls anim={anim} label="Scale w from half to one and a half times">
        <Slider label="Scale w by" min={0.5} max={1.5} step={0.1} value={s} onChange={setS} unit="×" />
        <Toggle label="Color ramp (height field)" checked={ramp} onChange={setRamp} />
      </Controls>
      <svg
        ref={svgRef}
        className="m06-svg"
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={`The row vector w = (${f(w[0])}, ${f(w[1])}) as an arrow, with parallel lines where w transpose x equals each whole number, spaced ${f(spacing)} apart and perpendicular to w. The test point x = (${f(x[0])}, ${f(x[1])}) has w transpose x = ${f(v)}.`}
      >
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={W} height={W} />
          </clipPath>
          <linearGradient id={`${uid}ramp`} gradientUnits="userSpaceOnUse" x1={X(-u[0] * g)} y1={Y(-u[1] * g)} x2={X(u[0] * g)} y2={Y(u[1] * g)}>
            <stop offset="0" className="m06-stop-neg" stopOpacity={0.55} />
            <stop offset="0.5" className="m06-stop-neg" stopOpacity={0} />
            <stop offset="0.5" className="m06-stop-pos" stopOpacity={0} />
            <stop offset="1" className="m06-stop-pos" stopOpacity={0.55} />
          </linearGradient>
          <marker id={`${uid}ma`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m06-ah-a" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          {ramp && <rect x={0} y={0} width={W} height={W} fill={`url(#${uid}ramp)`} />}
          <line className="m06-axis" x1={0} y1={C} x2={W} y2={C} />
          <line className="m06-axis" x1={C} y1={0} x2={C} y2={W} />
          {cs.map((c) => (
            <line key={c} className={c === 0 ? 'm06-level m06-level0' : 'm06-level'} {...line(c)} />
          ))}
          <line className="m06-level m06-levelx" {...line(v)} />
          <line className="m06-arrow-a" x1={C} y1={C} x2={wTip[0]} y2={wTip[1]} markerEnd={`url(#${uid}ma)`} />
          <line className="m06-drop" x1={xPt[0]} y1={xPt[1]} x2={X(foot[0])} y2={Y(foot[1])} />
          <line className="m06-arrow-p" x1={C} y1={C} x2={X(foot[0])} y2={Y(foot[1])} />
        </g>
        {cs
          .filter((c) => c % stride === 0 && c !== 0)
          .map((c) => {
            const q = levelPoint(w, c)
            return Math.abs(q[0]) < 3.9 && Math.abs(q[1]) < 3.9 ? (
              <text key={c} className="m06-tick" x={inside(X(q[0] + 0.3 * d[0]))} y={inside(Y(q[1] + 0.3 * d[1]) + 4)} textAnchor="middle">
                {c}
              </text>
            ) : null
          })}
        <text className="m06-lab m06-lab-a" x={inside(wTip[0] + (w[0] >= 0 ? 16 : -16))} y={inside(wTip[1] + (w[1] >= 0 ? 20 : -10))} textAnchor="middle">
          w
        </text>
        <text className="m06-lab m06-lab-d" x={inside(xPt[0] + 16)} y={inside(xPt[1] - 12)} textAnchor="middle">
          x
        </text>
        <Handle svgRef={svgRef} cx={wTip[0]} cy={wTip[1]} tone="a" label="Tip of w" valueText={`w = (${f(w[0])}, ${f(w[1])})`} onDrag={(px, py) => setW(toMath(px, py))} onNudge={(dx, dy) => setW(toMath(wTip[0] + dx, wTip[1] + dy))} />
        <Handle svgRef={svgRef} cx={xPt[0]} cy={xPt[1]} tone="d" label="Test point x" valueText={`x = (${f(x[0])}, ${f(x[1])})`} onDrag={(px, py) => setPoint(toMath(px, py))} onNudge={(dx, dy) => setPoint(toMath(xPt[0] + dx, xPt[1] + dy))} />
      </svg>
      <Readout live>
        <div className="m06-pre">
          {`w = (${f(w[0])}, ${f(w[1])}),  ‖w‖ = ${f(nw)}\n`}
          {`sheet spacing 1/‖w‖ = ${f(spacing)}\n`}
          {`x = (${f(x[0])}, ${f(x[1])}),  wᵀx = ${f(v)}\n`}
          {`whole sheets crossed from the 0 line: ${sheets}\n`}
          {`distance of x from the 0 line = wᵀx/‖w‖ = ${f(v / nw)}`}
        </div>
      </Readout>
    </Widget>
  )
}
