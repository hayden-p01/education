import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep, useUid, type Vec2 } from '../../../../components'
import { A1, B1, B2, TARGET2, a2Of, b3Of, coeffs2, combo2, combo3, project3, rank3, reachable2, sinAngle2, spanKind2, type Vec3 } from './spanMath'
import { ArrowDefs } from './svgBits'
import { clampLabel, markerOf } from './svgHelpers'

const SIZE = 400
const SCALE = 30
const toS = (p: Vec2): Vec2 => [SIZE / 2 + p[0] * SCALE, SIZE / 2 - p[1] * SCALE]
const EL = 0.5
const f1 = (x: number) => fmt(x, 1)
const f2 = (x: number) => fmt(x, 2)
const lattice = Array.from({ length: 7 }, (_, i) => i - 3)

type Mode = '2D' | '3D'

function Arrow({ uid, from, to, tone, label, dashed }: { uid: string; from: Vec2; to: Vec2; tone: 'a' | 'b' | 'r' | 'g' | 'd'; label?: string; dashed?: boolean }) {
  const lab = clampLabel([to[0] + (to[0] >= from[0] ? 12 : -12), to[1] + (to[1] <= from[1] ? -8 : 16)], SIZE)
  return (
    <g>
      <line className={`m01-arrow m01-arrow-${tone}${dashed ? ' dashed' : ''}`} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} markerEnd={markerOf(uid, tone)} />
      {label && <text className={`m01-lab m01-lab-${tone}`} x={lab[0]} y={lab[1]} textAnchor="middle">{label}</text>}
    </g>
  )
}

export function SpanExplorer() {
  const uid = useUid()
  const [mode, setMode] = useState<Mode>('2D')
  const [w, setW] = useState(0.6)
  const [c1, setC1] = useState(1)
  const [c2, setC2] = useState(0.5)
  const [c3, setC3] = useState(0.5)
  const [az, setAz] = useState(0.6)
  const anim = useSweep({ from: -1, to: 1, steps: 20, value: w, setValue: setW })
  const wr = Math.round(w * 1000) / 1000

  let drawing
  let lines: string[]
  if (mode === '2D') {
    const a2 = a2Of(wr)
    const kind = spanKind2(wr)
    const p = combo2(c1, c2, wr)
    const ps = toS(p)
    const o = toS([0, 0])
    const tip1 = toS([c1 * A1[0], c1 * A1[1]])
    const b = toS(TARGET2)
    const hit = Math.hypot(p[0] - TARGET2[0], p[1] - TARGET2[1]) < 0.2
    const cs = coeffs2(wr, TARGET2)
    const L = 40
    const d: Vec2 = [A1[0] / Math.hypot(...A1), A1[1] / Math.hypot(...A1)]
    drawing = (
      <>
        {kind === 'plane' ? (
          <rect className="m01-fill" x={0} y={0} width={SIZE} height={SIZE} />
        ) : (
          <line className="m01-fillline" x1={o[0] - d[0] * L * SCALE} y1={o[1] + d[1] * L * SCALE} x2={o[0] + d[0] * L * SCALE} y2={o[1] - d[1] * L * SCALE} />
        )}
        {lattice.flatMap((i) =>
          lattice.map((j) => {
            const q = toS(combo2(i, j, wr))
            return <circle key={`${i},${j}`} className="m01-dot-mute" cx={q[0]} cy={q[1]} r={2} />
          }),
        )}
        <circle className={hit ? 'm01-target hit' : 'm01-target'} cx={b[0]} cy={b[1]} r={7} />
        <text className="m01-lab m01-lab-r" x={b[0] + 12} y={b[1] + 4}>b</text>
        <Arrow uid={uid} from={o} to={toS(A1)} tone="a" label="a1" />
        <Arrow uid={uid} from={o} to={toS(a2)} tone="b" label="a2" />
        <line className="m01-path" x1={o[0]} y1={o[1]} x2={tip1[0]} y2={tip1[1]} />
        <line className="m01-path" x1={tip1[0]} y1={tip1[1]} x2={ps[0]} y2={ps[1]} />
        <circle className="m01-point" cx={ps[0]} cy={ps[1]} r={6} />
      </>
    )
    lines = [
      `a1 = (${f1(A1[0])}, ${f1(A1[1])})   a2 = (${f2(a2[0])}, ${f2(a2[1])})`,
      `p = c1 a1 + c2 a2 = (${f2(p[0])}, ${f2(p[1])})`,
      kind === 'plane' ? `span: the whole plane (dimension 2)` : `span: only a line (dimension 1)`,
      `angle between a1 and a2: sin = ${f2(sinAngle2(wr))}`,
      reachable2(wr, TARGET2) && cs ? `b = (3, -1) is reached by c1 = ${f2(cs[0])}, c2 = ${f2(cs[1])}` : `b = (3, -1) is NOT on the line: no coefficients reach it`,
      hit ? 'p is on b' : 'move the sliders to put p on b',
    ]
  } else {
    const b3 = b3Of(wr)
    const P = (v: Vec3) => toS(project3(v, az, EL))
    const o = P([0, 0, 0])
    const s1 = [c1 * B1[0], c1 * B1[1], c1 * B1[2]] as unknown as Vec3
    const s2 = [s1[0] + c2 * B2[0], s1[1] + c2 * B2[1], s1[2] + c2 * B2[2]] as unknown as Vec3
    const pt = combo3(c1, c2, c3, wr)
    const patch = ([[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]] as const).map(([s, t]) => P(combo3(s, t, 0, wr)).join(',')).join(' ')
    const ax = ([['x', [4, 0, 0]], ['y', [0, 4, 0]], ['z', [0, 0, 4]]] as const).map(([n, v]) => ({ n, e: P(v as Vec3) }))
    const r = rank3(wr)
    drawing = (
      <>
        {ax.map((a) => {
          const lab = clampLabel([a.e[0], a.e[1] - 6], SIZE)
          return (
            <g key={a.n}>
              <line className="m01-grid" x1={o[0]} y1={o[1]} x2={a.e[0]} y2={a.e[1]} />
              <text className="m01-lab m01-lab-g" x={lab[0]} y={lab[1]} textAnchor="middle">{a.n}</text>
            </g>
          )
        })}
        <polygon className="m01-patch" points={patch} />
        <Arrow uid={uid} from={o} to={P(B1)} tone="a" label="a1" />
        <Arrow uid={uid} from={o} to={P(B2)} tone="b" label="a2" />
        <Arrow uid={uid} from={o} to={P(b3)} tone="d" label="a3" />
        <line className="m01-path" x1={o[0]} y1={o[1]} x2={P(s1)[0]} y2={P(s1)[1]} />
        <line className="m01-path" x1={P(s1)[0]} y1={P(s1)[1]} x2={P(s2)[0]} y2={P(s2)[1]} />
        <line className="m01-path" x1={P(s2)[0]} y1={P(s2)[1]} x2={P(pt)[0]} y2={P(pt)[1]} />
        <circle className="m01-point" cx={P(pt)[0]} cy={P(pt)[1]} r={6} />
      </>
    )
    lines = [
      `a1 = (2, 0, 1)   a2 = (0, 2, 1)`,
      `a3 = (${f2(b3[0])}, ${f2(b3[1])}, ${f2(b3[2])})`,
      `p = c1 a1 + c2 a2 + c3 a3 = (${f2(pt[0])}, ${f2(pt[1])}, ${f2(pt[2])})`,
      r === 2 ? 'a3 lies in the plane of a1 and a2: span is a plane (dimension 2)' : 'a3 sticks out of the plane: span is all of R^3 (dimension 3)',
    ]
  }

  return (
    <Widget title="Span explorer" id="m01-span">
      <Controls anim={anim}>
        <Select label="Space" value={mode} options={['2D', '3D'] as const} onChange={setMode} />
      </Controls>
      <div className="m01-sliders">
        <Slider label={mode === '2D' ? 'Tilt a2 (0 = parallel to a1)' : 'Lift a3 (0 = inside the plane)'} min={-1} max={1} step={0.05} value={w} onChange={setW} />
        <Slider label="c1" min={-1.5} max={1.5} step={0.05} value={c1} onChange={setC1} />
        <Slider label="c2" min={-1.5} max={1.5} step={0.05} value={c2} onChange={setC2} />
        {mode === '3D' && <Slider label="c3" min={-1.5} max={1.5} step={0.05} value={c3} onChange={setC3} />}
        {mode === '3D' && <Slider label="View angle" min={0} max={6.28} step={0.1} value={az} onChange={setAz} />}
      </div>
      <svg className="m01-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={lines.join('. ')}>
        <ArrowDefs uid={uid} />
        <clipPath id={`${uid}clip`}><rect x={0} y={0} width={SIZE} height={SIZE} /></clipPath>
        <g clipPath={`url(#${uid}clip)`}>{drawing}</g>
      </svg>
      <Readout live>
        <div className="m01-pre">{lines.join('\n')}</div>
      </Readout>
    </Widget>
  )
}
