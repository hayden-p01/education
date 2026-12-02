import { useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, useSweep, useUid, type Vec2 } from '../../../../components'
import { COL1, COL2, LEFT_NULL3, project3, splitB, type V3 } from './subspaceMath'

const W = 480
const H = 320
const f3 = (v: V3) => `(${fmt(v[0])}, ${fmt(v[1])}, ${fmt(v[2])})`
const pt = (p: Vec2) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`
const clampLab = (p: Vec2, dx: number, dy: number): Vec2 => [Math.max(14, Math.min(W - 14, p[0] + dx)), Math.max(16, Math.min(H - 8, p[1] + dy))]

export function SplitB() {
  const uid = useUid()
  const [b1, setB1] = useState(1)
  const [b2, setB2] = useState(1)
  const [b3, setB3] = useState(0)
  const anim = useSweep({ from: -3, to: 3, steps: 12, value: b3, setValue: setB3 })
  const b: V3 = [b1, b2, b3]
  const { p, e } = splitB(b)
  const eLen = Math.hypot(e[0], e[1], e[2])
  const solvable = eLen < 1e-9

  const o = project3([0, 0, 0])
  const bs = project3(b)
  const ps = project3(p)
  const plane = ([[-2.5, -2.5], [2.5, -2.5], [2.5, 2.5], [-2.5, 2.5]] as const).map(([s, t]) => pt(project3([s * COL1[0] + t * COL2[0], s * COL1[1] + t * COL2[1], s * COL1[2] + t * COL2[2]]))).join(' ')
  const l1 = project3([2.5 * LEFT_NULL3[0], 2.5 * LEFT_NULL3[1], 2.5 * LEFT_NULL3[2]])
  const l2 = project3([-2.5 * LEFT_NULL3[0], -2.5 * LEFT_NULL3[1], -2.5 * LEFT_NULL3[2]])
  const planeLab = clampLab(project3([2.5, -2.5, 0]), 0, 18)
  const nullLab = clampLab(l1, 0, 18)
  const bLab = clampLab(bs, 10, -8)
  const pLab = clampLab(ps, -12, 16)

  return (
    <Widget title="Solvability: split b" id="m05b-split-b">
      <div className="m05b-sliders">
        <Slider label="b1" min={-3} max={3} step={0.25} value={b1} onChange={setB1} />
        <Slider label="b2" min={-3} max={3} step={0.25} value={b2} onChange={setB2} />
        <Slider label="b3" min={-3} max={3} step={0.25} value={b3} onChange={setB3} />
      </div>
      <svg className="m05b-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The column space plane of A with the left null line through it. The target b = ${f3(b)} splits into p in the plane and e along the line, with length ${fmt(eLen)}.`}>
        <defs>
          {[['a', 'm05b-ah-fg'], ['b', 'm05b-ah-ok'], ['c', 'm05b-ah-heat']].map(([id, c]) => (
            <marker key={id} id={`${uid}${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className={c} d="M0,0 L10,5 L0,10 z" /></marker>
          ))}
        </defs>
        <polygon points={plane} className="m05b-patch" />
        <line x1={l2[0]} y1={l2[1]} x2={l1[0]} y2={l1[1]} className="m05b-line-heat" />
        {!solvable && <line x1={ps[0]} y1={ps[1]} x2={bs[0]} y2={bs[1]} className="m05b-err" markerEnd={`url(#${uid}c)`} />}
        <line x1={o[0]} y1={o[1]} x2={ps[0]} y2={ps[1]} className="m05b-arrow-ok" markerEnd={`url(#${uid}b)`} />
        <line x1={o[0]} y1={o[1]} x2={bs[0]} y2={bs[1]} className="m05b-arrow-fg" markerEnd={`url(#${uid}a)`} />
        <circle cx={o[0]} cy={o[1]} r={3} className="m05b-origin" />
        <text x={planeLab[0]} y={planeLab[1]} textAnchor="middle" className="m05b-lab m05b-lab-acc">C(A)</text>
        <text x={nullLab[0]} y={nullLab[1]} textAnchor="middle" className="m05b-lab m05b-lab-heat">left null</text>
        <text x={bLab[0]} y={bLab[1]} textAnchor="middle" className="m05b-lab">b</text>
        {!solvable && <text x={pLab[0]} y={pLab[1]} textAnchor="middle" className="m05b-lab m05b-lab-ok">p</text>}
      </svg>
      <Controls anim={anim} label="Sweep b3 from -3 to 3" />
      <Readout live>
        <div className="m05b-pre">
          {`b = ${f3(b)}\n`}
          {`p (in C(A))  = ${f3(p)} = ${fmt(p[0])} c1 + ${fmt(p[1])} c2\n`}
          {`e (in N(A^T)) = ${f3(e)}   |e| = ${fmt(eLen)}\n`}
          {solvable ? 'e is 0: A x = b has a solution.' : `e is not 0: no exact solution. Best fit A x = p leaves an error of length ${fmt(eLen)}.`}
        </div>
      </Readout>
    </Widget>
  )
}
