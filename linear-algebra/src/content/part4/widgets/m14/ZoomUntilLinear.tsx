import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, apply, det, fmt, useSweep, type Mat2, type Vec2 } from '../../../../components'
import { MAPS, gridLines, linearError, zoomGap, zoomed, type MapName } from './m14Math'

const W = 420
const C = W / 2
const K = 36 // px per zoomed unit
const f = (x: number) => fmt(x, 2)
const X = (x: number) => C + x * K
const Y = (y: number) => C - y * K
const path = (pts: readonly Vec2[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' ')
const DEFAULT_P: Record<MapName, Vec2> = { smooth: [1, 1], kink: [0, 0.5] }

/** Zoom a window around p. The picture is magnified by 1/s so the shape stays the same size on screen. */
export function ZoomUntilLinear() {
  const [name, setName] = useState<MapName>('smooth')
  const [p, setP] = useState<Vec2>([1, 1])
  const [s, setS] = useState(1)
  const anim = useSweep({ from: 1, to: 0.05, steps: 10, value: s, setValue: setS })
  const map = MAPS[name]

  const J: Mat2 = map.jac(p)
  const fp = map.f(p)
  const warped = gridLines((u) => zoomed(map, p, s, u))
  const c1: Vec2 = [J[0], J[2]]
  const c2: Vec2 = [J[1], J[3]]
  const corners: Vec2[] = [apply(J, [-1, -1]), apply(J, [1, -1]), apply(J, [1, 1]), apply(J, [-1, 1])]
  const gap = zoomGap(map, p, s)
  const d: Vec2 = [s, -s]
  const err = linearError(map, p, d)
  const atKink = name === 'kink' && (Math.abs(p[0]) < 1e-9 || Math.abs(p[1]) < 1e-9)
  const lab = (v: Vec2): [number, number] => [Math.min(W - 16, Math.max(16, X(v[0]) + 14)), Math.min(W - 8, Math.max(14, Y(v[1]) - 6))]
  const l1 = lab(c1)
  const l2 = lab(c2)

  return (
    <Widget title="Zoom until linear" id="m14-zoom" ref={anim.ref}>
      <Controls anim={anim} label="Zoom in from window half-width 1 to 0.05">
        <Select<MapName>
          label="Map"
          value={name}
          options={[
            { value: 'smooth', label: 'Smooth: (x² + y, x + y²)' },
            { value: 'kink', label: 'Kinked: (relu(x) + y/2, x/2 + relu(y))' },
          ]}
          onChange={(v) => {
            setName(v)
            setP(DEFAULT_P[v])
          }}
        />
        <Slider label="Point x" min={-1} max={1} step={0.1} value={p[0]} onChange={(v) => setP([v, p[1]])} />
        <Slider label="Point y" min={-1} max={1} step={0.1} value={p[1]} onChange={(v) => setP([p[0], v])} />
        <Slider label="Window half-width s" min={0.05} max={1} step={0.05} value={s} onChange={setS} />
      </Controls>
      <svg
        className="m14-svg"
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={`The image of a square window of half-width ${f(s)} around the point (${f(p[0])}, ${f(p[1])}), magnified by one over ${f(s)}, drawn as curved grid lines. The dashed parallelogram is what the Jacobian predicts. The largest gap between them is ${f(gap)}.`}
      >
        <line className="m14-axis" x1={0} y1={C} x2={W} y2={C} />
        <line className="m14-axis" x1={C} y1={0} x2={C} y2={W} />
        <path className="m14-para" d={`${path(corners)} Z`} />
        {warped.map((l, i) => (
          <path key={i} className={i === 8 || i === 9 ? 'm14-warp m14-warp-mid' : 'm14-warp'} d={path(l)} />
        ))}
        <path className="m14-edge" d={`${path(corners)} Z`} />
        <line className="m14-col" x1={C} y1={C} x2={X(c1[0])} y2={Y(c1[1])} />
        <line className="m14-col" x1={C} y1={C} x2={X(c2[0])} y2={Y(c2[1])} />
        <circle className="m14-dot" cx={C} cy={C} r={4} />
        <text className="m14-lab" x={l1[0]} y={l1[1]} textAnchor="middle">
          J e₁
        </text>
        <text className="m14-lab" x={l2[0]} y={l2[1]} textAnchor="middle">
          J e₂
        </text>
      </svg>
      <Readout live>
        <div className="m14-pre">
          {`p = (${f(p[0])}, ${f(p[1])}),  f(p) = (${f(fp[0])}, ${f(fp[1])})\n`}
          {atKink ? `J: no single matrix here (kink); showing the right-hand slopes\n` : ''}
          {`J = [[${f(J[0])}, ${f(J[1])}], [${f(J[2])}, ${f(J[3])}]],  det J = ${f(det(J))}\n`}
          {`window half-width s = ${f(s)}\n`}
          {`gap between warped grid and parallelogram = ${f(gap)}\n`}
          {`step (s, -s): error of f(p) + J step = ${err.toExponential(2)}`}
        </div>
      </Readout>
    </Widget>
  )
}
