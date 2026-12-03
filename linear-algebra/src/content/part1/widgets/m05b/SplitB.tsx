import { useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, useSweep, useUid, type Notebook, type Vec2 } from '../../../../components'
import { NbFollow } from './NbFollow'
import { COL1, COL2, LEFT_NULL3, project3, splitB, type V3 } from './subspaceMath'

const W = 480
const H = 340
const f3 = (v: V3) => `(${fmt(v[0])}, ${fmt(v[1])}, ${fmt(v[2])})`
const pt = (p: Vec2) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`
const clampLab = (p: Vec2, dx: number, dy: number): Vec2 => [Math.max(54, Math.min(W - 54, p[0] + dx)), Math.max(16, Math.min(H - 8, p[1] + dy))]

export type SplitBProps = {
  /** Notebook and variable name of a length-3 target b the widget should follow (optional). */
  follow?: { nb: Notebook; name: string }
}

const snap = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(x * 4) / 4))

export function SplitB({ follow }: SplitBProps = {}) {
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
  const pLab = clampLab(ps, -16, 18)
  const eLab = clampLab([(ps[0] + bs[0]) / 2, (ps[1] + bs[1]) / 2], 8, 4)

  return (
    <Widget title="Solvability: split b" id="m05b-split-b">
      <div className="m05b-sliders">
        <Slider label="b1" min={-4} max={4} step={0.25} value={b1} onChange={setB1} />
        <Slider label="b2" min={-4} max={4} step={0.25} value={b2} onChange={setB2} />
        <Slider label="b3" min={-6} max={6} step={0.25} value={b3} onChange={setB3} />
      </div>
      <svg className="m05b-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The column space plane of A with the left null line through it. The target b = ${f3(b)} splits into b col in the plane and b left along the line, with length ${fmt(eLen)}.`}>
        <defs>
          {[['a', 'm05b-ah-fg'], ['b', 'm05b-fl-c'], ['c', 'm05b-fl-b']].map(([id, c]) => (
            <marker key={id} id={`${uid}${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className={c} d="M0,0 L10,5 L0,10 z" /></marker>
          ))}
        </defs>
        <polygon points={plane} className="m05b-pl-c" />
        <polygon points={plane} className="m05b-st-c" fill="none" strokeWidth={1.2} />
        <line x1={l2[0]} y1={l2[1]} x2={l1[0]} y2={l1[1]} className="m05b-line m05b-st-b" />
        {!solvable && <line x1={ps[0]} y1={ps[1]} x2={bs[0]} y2={bs[1]} className="m05b-err m05b-st-b" markerEnd={`url(#${uid}c)`} />}
        <line x1={o[0]} y1={o[1]} x2={ps[0]} y2={ps[1]} className="m05b-arrow m05b-st-c" markerEnd={`url(#${uid}b)`} />
        <line x1={o[0]} y1={o[1]} x2={bs[0]} y2={bs[1]} className="m05b-arrow-fg" markerEnd={`url(#${uid}a)`} />
        <circle cx={o[0]} cy={o[1]} r={3} className="m05b-origin" />
        <text x={planeLab[0]} y={planeLab[1]} textAnchor="middle" className="m05b-lab m05b-tx-c">column space</text>
        <text x={nullLab[0]} y={nullLab[1]} textAnchor="middle" className="m05b-lab m05b-tx-b">left null space</text>
        <text x={bLab[0]} y={bLab[1]} textAnchor="middle" className="m05b-lab">b</text>
        {!solvable && <text x={pLab[0]} y={pLab[1]} textAnchor="middle" className="m05b-lab m05b-tx-c">b col</text>}
        {!solvable && <text x={eLab[0]} y={eLab[1]} textAnchor="start" className="m05b-lab m05b-tx-b">b left</text>}
      </svg>
      {follow && <NbFollow nb={follow.nb} name={follow.name} shape={[3]} onValue={(d) => { setB1(snap(d[0], -4, 4)); setB2(snap(d[1], -4, 4)); setB3(snap(d[2], -6, 6)) }} />}
      <Controls anim={anim} label="Sweep b3 from -3 to 3" />
      <Readout live>
        <div className="m05b-pre">
          {`b = ${f3(b)}\n`}
          {`b col  (column space)    = ${f3(p)}\n`}
          {`b left (left null space) = ${f3(e)}   length ${fmt(eLen)}\n`}
          {solvable ? 'b left is 0: A x = b has a solution.' : `b left is not 0: no exact solution. The best input still misses b by ${fmt(eLen)}.`}
        </div>
      </Readout>
    </Widget>
  )
}
