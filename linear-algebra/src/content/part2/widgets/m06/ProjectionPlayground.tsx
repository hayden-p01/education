import { useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, fmt, useSweep, useUid, type Notebook, type Vec2 } from '../../../../components'
import { NbFollow } from './NbFollow'
import { Handle } from './Handle'
import { clamp, projectLine, projectPlane, rot2, rotZ, snap, view3, type Vec3 } from './m06Math'

const W = 420
const CX = W / 2
const K2 = 50 // px per unit in the 2D mode
const K3 = 30 // px per unit in the 3D mode
const LIM = 4

type Mode = 'line' | 'plane'
const A1: Vec3 = [1, 0, 1]
const A2: Vec3 = [0, 1, 1]

const f = (x: number) => fmt(x, 2)
const f3 = (v: readonly number[]) => `(${v.map(f).join(', ')})`
const inside = (v: number) => clamp(v, 14, W - 14)

export type ProjectionPlaygroundProps = {
  /** Lock the widget to one mode (hides the mode selector). */
  only?: Mode
  /** Notebook variables to follow: `a` and `b` (length 2, line mode) and `report` (length 3, plane mode). All optional. */
  follow?: { nb: Notebook; a?: string; b?: string; report?: string }
}

const snapTo = (x: number, lo: number, hi: number, step: number) => clamp(Math.round(x / step) * step, lo, hi)

/** Projection playground: line mode in 2D, plane mode in 3D. Colours: a teal, b neutral, p green, e pink. */
export function ProjectionPlayground({ only, follow }: ProjectionPlaygroundProps = {}) {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<Mode>(only ?? 'line')
  const [a, setA] = useState<Vec2>([3, 1])
  const [bBase, setBBase] = useState<Vec2>([1, 3])
  const [phi, setPhi] = useState(0)
  const [showP, setShowP] = useState(false)
  const [b3, setB3] = useState<Vec3>([2, 3, 4])
  const [yaw, setYaw] = useState(25)
  const anim = useSweep({ from: 0, to: 360, steps: 24, value: phi, setValue: setPhi })

  const X = (x: number) => CX + x * K2
  const Y = (y: number) => CX - y * K2
  const toMath = (px: number, py: number): Vec2 => [(px - CX) / K2, (CX - py) / K2]

  // ---- line mode
  const b = rot2(bBase, phi)
  const lp = projectLine(a, b)
  const aLen = Math.hypot(a[0], a[1]) || 1
  const dir: Vec2 = [a[0] / aLen, a[1] / aLen]
  const P = lp.P
  const PP: Vec2[] = [
    [P[0] * P[0] + P[1] * P[2], P[0] * P[1] + P[1] * P[3]],
    [P[2] * P[0] + P[3] * P[2], P[2] * P[1] + P[3] * P[3]],
  ]
  const dragA = (px: number, py: number) => {
    const m = toMath(px, py)
    const v: Vec2 = [snap(clamp(m[0], -LIM, LIM)), snap(clamp(m[1], -LIM, LIM))]
    if (Math.hypot(v[0], v[1]) > 0.3) setA(v)
  }
  const dragB = (px: number, py: number) => {
    const m = toMath(px, py)
    const v: Vec2 = [snap(clamp(m[0], -LIM, LIM)), snap(clamp(m[1], -LIM, LIM))]
    setBBase(rot2(v, -phi))
  }
  const ra = (v: Vec2): [number, number] => [X(v[0]), Y(v[1])]
  const [ax, ay] = ra(a)
  const [bx, by] = ra(b)
  const [px, py] = ra(lp.p)
  const nearOrigin = Math.hypot(lp.e[0], lp.e[1]) < 0.05 || Math.hypot(lp.p[0], lp.p[1]) < 0.05
  // right angle mark at p, between direction of a and direction of e
  const eLen = Math.hypot(lp.e[0], lp.e[1])
  const sgn = lp.c >= 0 ? 1 : -1
  const ua: Vec2 = [dir[0] * sgn, dir[1] * sgn]
  const ue: Vec2 = eLen > 1e-9 ? [lp.e[0] / eLen, lp.e[1] / eLen] : [0, 0]
  const sq = 0.22
  const rightAngle = nearOrigin
    ? ''
    : `M${ra([lp.p[0] - ua[0] * sq, lp.p[1] - ua[1] * sq]).join(',')} L${ra([lp.p[0] - ua[0] * sq + ue[0] * sq, lp.p[1] - ua[1] * sq + ue[1] * sq]).join(',')} L${ra([lp.p[0] + ue[0] * sq, lp.p[1] + ue[1] * sq]).join(',')}`
  const sign = lp.dotAB > 0.005 ? 'positive: acute angle' : lp.dotAB < -0.005 ? 'negative: obtuse angle' : 'zero: right angle'
  const angleDeg = (Math.acos(clamp(lp.cos, -1, 1)) * 180) / Math.PI

  // ---- plane mode
  const bp = rotZ(b3, phi)
  const pl = projectPlane(A1, A2, bp)
  const S = (v: Vec3): [number, number] => {
    const [r, u] = view3(v, yaw)
    return [CX + r * K3, 250 - u * K3]
  }
  const patch = (s: number, t: number): Vec3 => [A1[0] * s + A2[0] * t, A1[1] * s + A2[1] * t, A1[2] * s + A2[2] * t]
  const R = 2.5
  const corners = [patch(-R, -R), patch(R, -R), patch(R, R), patch(-R, R)].map((v) => S(v).join(',')).join(' ')
  const gridIdx = [-2, -1, 0, 1, 2]
  const seg = (u: Vec3, v: Vec3) => {
    const [x1, y1] = S(u)
    const [x2, y2] = S(v)
    return { x1, y1, x2, y2 }
  }
  const o3 = S([0, 0, 0])
  const s1 = S(A1)
  const s2 = S(A2)
  const [sbx, sby] = S(bp)
  const [spx, spy] = S(pl.p)
  const planeNote = Math.abs(pl.Ate[0]) < 1e-9 && Math.abs(pl.Ate[1]) < 1e-9 ? 'both zero' : 'check'

  const nudge2 = (which: 'a' | 'b') => (dx: number, dy: number) => {
    const cur = which === 'a' ? a : b
    const [px2, py2] = [X(cur[0]) + dx, Y(cur[1]) + dy]
    return which === 'a' ? dragA(px2, py2) : dragB(px2, py2)
  }

  const label = (x: number, y: number, text: string, cls: string) => (
    <text className={`m06-lab ${cls}`} x={inside(x)} y={inside(y)} textAnchor="middle">
      {text}
    </text>
  )

  return (
    <Widget title="Projection playground" id="m06-projection" ref={anim.ref}>
      <Controls anim={anim} label="Turn b around the origin">
        {!only && (
          <Select<Mode>
            label="Mode"
            value={mode}
            options={[
              { value: 'line', label: 'Line in 2D' },
              { value: 'plane', label: 'Plane in 3D' },
            ]}
            onChange={setMode}
          />
        )}
        <Slider label="Turn b by" min={0} max={360} step={15} value={phi} onChange={setPhi} unit="deg" />
        {mode === 'line' ? (
          <Toggle label="Show P and P²" checked={showP} onChange={setShowP} />
        ) : (
          <Slider label="View angle" min={-60} max={60} step={5} value={yaw} onChange={setYaw} unit="deg" />
        )}
      </Controls>
      {mode === 'plane' && (
        <div className="m06-sliders">
          <Slider label="b₁" min={-3} max={3} step={0.5} value={b3[0]} onChange={(v) => setB3([v, b3[1], b3[2]])} />
          <Slider label="b₂" min={-3} max={3} step={0.5} value={b3[1]} onChange={(v) => setB3([b3[0], v, b3[2]])} />
          <Slider label="b₃" min={-1} max={5} step={0.5} value={b3[2]} onChange={(v) => setB3([b3[0], b3[1], v])} />
        </div>
      )}
      <svg
        ref={svgRef}
        className="m06-svg"
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={
          mode === 'line'
            ? `Arrows a = ${f3(a)} and b = ${f3(b)} from the origin. The projection of b on the line through a is ${f3(lp.p)}; the residual ${f3(lp.e)} is perpendicular to a. Dot product ${f(lp.dotAB)}.`
            : `A plane in 3D spanned by two columns, the vector b = ${f3(bp)} above it, its foot p = ${f3(pl.p)} on the plane and the error e = ${f3(pl.e)} perpendicular to the plane.`
        }
      >
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={W} height={W} />
          </clipPath>
          <marker id={`${uid}ma`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m06-ah-a" d="M0,0 L10,5 L0,10 z" />
          </marker>
          <marker id={`${uid}mb`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m06-ah-b" d="M0,0 L10,5 L0,10 z" />
          </marker>
          <marker id={`${uid}mp`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m06-ah-p" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {mode === 'line' ? (
          <g clipPath={`url(#${uid}clip)`}>
            <line className="m06-axis" x1={0} y1={CX} x2={W} y2={CX} />
            <line className="m06-axis" x1={CX} y1={0} x2={CX} y2={W} />
            <line className="m06-span" x1={X(-dir[0] * 7)} y1={Y(-dir[1] * 7)} x2={X(dir[0] * 7)} y2={Y(dir[1] * 7)} />
            <line className="m06-resid" x1={px} y1={py} x2={bx} y2={by} />
            {rightAngle && <path className="m06-right" d={rightAngle} />}
            <line className="m06-arrow-a" x1={X(0)} y1={Y(0)} x2={ax} y2={ay} markerEnd={`url(#${uid}ma)`} />
            <line className="m06-arrow-b" x1={X(0)} y1={Y(0)} x2={bx} y2={by} markerEnd={`url(#${uid}mb)`} />
            <line className="m06-arrow-p" x1={X(0)} y1={Y(0)} x2={px} y2={py} />
          </g>
        ) : (
          <g clipPath={`url(#${uid}clip)`}>
            <polygon className="m06-plane" points={corners} />
            {gridIdx.map((i) => (
              <line key={`s${i}`} className="m06-gridline" {...seg(patch(i, -R), patch(i, R))} />
            ))}
            {gridIdx.map((i) => (
              <line key={`t${i}`} className="m06-gridline" {...seg(patch(-R, i), patch(R, i))} />
            ))}
            <line className="m06-arrow-a" x1={o3[0]} y1={o3[1]} x2={s1[0]} y2={s1[1]} markerEnd={`url(#${uid}ma)`} />
            <line className="m06-arrow-a" x1={o3[0]} y1={o3[1]} x2={s2[0]} y2={s2[1]} markerEnd={`url(#${uid}ma)`} />
            <line className="m06-resid" x1={spx} y1={spy} x2={sbx} y2={sby} />
            <line className="m06-arrow-p" x1={o3[0]} y1={o3[1]} x2={spx} y2={spy} />
            <line className="m06-arrow-b" x1={o3[0]} y1={o3[1]} x2={sbx} y2={sby} markerEnd={`url(#${uid}mb)`} />
            <circle className="m06-foot" cx={spx} cy={spy} r={4} />
          </g>
        )}
        {mode === 'line' ? (
          <>
            {label(ax + (ax > CX ? 14 : -14), ay + (ay > CX ? 18 : -10), 'a', 'm06-lab-a')}
            {label(bx + (bx > CX ? 14 : -14), by + (by > CX ? 18 : -10), 'b', 'm06-lab-b')}
            {!nearOrigin && label((px + bx) / 2 + 14, (py + by) / 2, 'e', 'm06-lab-e')}
            {label(px + 4, py + (py < CX ? 20 : -8), 'p', 'm06-lab-p')}
            <Handle svgRef={svgRef} cx={ax} cy={ay} tone="a" label="Tip of a" valueText={`a = ${f3(a)}`} onDrag={dragA} onNudge={nudge2('a')} />
            <Handle svgRef={svgRef} cx={bx} cy={by} tone="b" label="Tip of b" valueText={`b = ${f3(b)}`} onDrag={dragB} onNudge={nudge2('b')} />
          </>
        ) : (
          <>
            {label(sbx + 14, sby - 8, 'b', 'm06-lab-b')}
            {label(spx + 16, spy + 16, 'p', 'm06-lab-p')}
            {label((spx + sbx) / 2 + 14, (spy + sby) / 2, 'e', 'm06-lab-e')}
            {label(s1[0] + 6, s1[1] + 18, 'a₁', 'm06-lab-a')}
            {label(s2[0] + 8, s2[1] + 18, 'a₂', 'm06-lab-a')}
          </>
        )}
      </svg>
      {follow?.a && (
        <NbFollow nb={follow.nb} name={follow.a} shape={[2]} onValue={(d) => {
          if (Math.hypot(d[0], d[1]) > 0.3) {
            setA([snapTo(d[0], -LIM, LIM, 0.1), snapTo(d[1], -LIM, LIM, 0.1)])
            if (!only) setMode('line')
          }
        }} />
      )}
      {follow?.b && (
        <NbFollow nb={follow.nb} name={follow.b} shape={[2]} onValue={(d) => {
          setBBase([snapTo(d[0], -LIM, LIM, 0.1), snapTo(d[1], -LIM, LIM, 0.1)])
          setPhi(0)
          if (!only) setMode('line')
        }} />
      )}
      {follow?.report && (
        <NbFollow nb={follow.nb} name={follow.report} shape={[3]} onValue={(d) => {
          setB3([snapTo(d[0], -3, 3, 0.5), snapTo(d[1], -3, 3, 0.5), snapTo(d[2], -1, 5, 0.5)])
          setPhi(0)
          if (!only) setMode('plane')
        }} />
      )}
      <Readout live>
        <div className="m06-pre">
          {mode === 'line' ? (
            <>
              {`a·b = ${f(lp.dotAB)}   (${sign})\n`}
              {`‖a‖‖b‖cos θ = ${f(aLen)} × ${f(Math.hypot(b[0], b[1]))} × ${f(lp.cos)} = ${f(aLen * Math.hypot(b[0], b[1]) * lp.cos)}   (θ = ${fmt(angleDeg, 1)}°)\n`}
              {`c = a·b / a·a = ${f(lp.c)},  p = c a = ${f3(lp.p)}\n`}
              {`e = b - p = ${f3(lp.e)},  a·e = ${f(lp.e[0] * a[0] + lp.e[1] * a[1])}`}
              {showP && `\nP = ${f(P[0])} ${f(P[1])} / ${f(P[2])} ${f(P[3])}\nP² = ${f(PP[0][0])} ${f(PP[0][1])} / ${f(PP[1][0])} ${f(PP[1][1])}  (same as P)`}
            </>
          ) : (
            <>
              {`A = columns a₁ = ${f3(A1)}, a₂ = ${f3(A2)}\n`}
              {`b = ${f3(bp)}\n`}
              {`x̂ = (AᵀA)⁻¹Aᵀb = ${f3(pl.xhat)}\n`}
              {`p = A x̂ = ${f3(pl.p)}\n`}
              {`e = b - p = ${f3(pl.e)}\n`}
              {`Aᵀe = ${f3(pl.Ate)}   (${planeNote})`}
            </>
          )}
        </div>
      </Readout>
    </Widget>
  )
}
