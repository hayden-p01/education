import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Sym, Widget, fmt, useSweep, useUid, type Notebook } from '../../../../components'
import { NbFollow } from './NbFollow'
import { add3, camera, dot3, gramSchmidt, norm3, scale3, squashVectors, stageOf, stepperVectors, type Vec3 } from './m08Math'

const W = 440
const H = 300
const CX = W / 2
const CY = H / 2 + 10

type Mode = 'plane' | 'space'
const edge = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const f2 = (v: number) => fmt(v, 2)
const f3 = (v: Vec3) => `(${v.map(f2).join(', ')})`

export type GramSchmidtStepperProps = {
  /** Notebook variable holding a (3, 3) matrix whose columns are three vectors to straighten; the widget switches to the space view and follows it (optional). */
  follow?: { nb: Notebook; name: string }
}

/**
 * Gram-Schmidt one step at a time, in the plane (two vectors) or in space (three vectors), with R filling in.
 * Colours: the inputs a_k are neutral, the shadows being removed are c (green), the leftover is b (pink),
 * the unit vectors q_k (the ruler set) are a (teal), the numbers of R are d (violet).
 */
export function GramSchmidtStepper({ follow }: GramSchmidtStepperProps = {}) {
  const uid = useUid()
  const [custom, setCustom] = useState<Vec3[] | null>(null)
  const [mode, setMode] = useState<Mode>('plane')
  const [frame, setFrame] = useState(0)
  const [squash, setSquash] = useState(0)
  const [az, setAz] = useState(20)
  const space = mode === 'space'
  const last = space ? 7 : 4
  const anim = useSweep({ from: 0, to: last, steps: last, value: frame, setValue: (v) => setFrame(Math.round(v)), intervalMs: 900 })

  const a = useMemo(() => (space && custom ? squashVectors(custom, squash) : stepperVectors(space, squash)), [space, custom, squash])
  const gs = useMemo(() => gramSchmidt(a), [a])
  const f = Math.min(Math.round(frame), last)
  const st = stageOf(f)
  const n = a.length

  const cam = useMemo(() => camera(az, 22), [az])
  // pixels per unit: scale the picture to the longest input so any followed vectors fit
  const reach = Math.max(...a.map((v) => (space ? norm3(v) : Math.max(Math.abs(v[0]), Math.abs(v[1])))), 0.1)
  const K = space ? 112 / reach : 118 / reach
  const P = (v: Vec3): [number, number] => {
    if (!space) return [CX + v[0] * K, CY - v[1] * K]
    const s = cam(v)
    return [CX + s[0] * K, CY - s[1] * K]
  }
  const O = P([0, 0, 0])
  const seg = (u: Vec3, v: Vec3, cls: string, key: string, marker?: string) => {
    const p = P(u)
    const q = P(v)
    return <line key={key} className={cls} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} markerEnd={marker ? `url(#${uid}${marker})` : undefined} />
  }
  const label = (v: Vec3, text: string, cls: string, dx = 12, dy = -8) => {
    const p = P(v)
    return (
      <text key={text} className={`m08-lab ${cls}`} x={edge(p[0] + dx, 14, W - 14)} y={edge(p[1] + dy, 16, H - 8)} textAnchor="middle">
        {text}
      </text>
    )
  }

  const k = st.k
  const showShadows = f > 0 && k >= 1
  const showLeft = showShadows && st.kind !== 'shadow'
  const p = gs.p[k]
  // right-angle mark at the foot of the leftover, plane mode only
  const rightAngle = (() => {
    if (space || !showLeft || k !== 1) return null
    const u = gs.q[0]
    const w = gs.q[1]
    const s = 0.22
    const foot = p
    const c1 = P([foot[0] - u[0] * s * Math.sign(gs.r[0][1] || 1), foot[1] - u[1] * s * Math.sign(gs.r[0][1] || 1), 0])
    const c2 = P([foot[0] - u[0] * s * Math.sign(gs.r[0][1] || 1) + w[0] * s, foot[1] - u[1] * s * Math.sign(gs.r[0][1] || 1) + w[1] * s, 0])
    const c3 = P([foot[0] + w[0] * s, foot[1] + w[1] * s, 0])
    return `M${c1.join(',')} L${c2.join(',')} L${c3.join(',')}`
  })()

  const diagKnown = (j: number) => (j === 0 ? f >= 1 : f >= 3 * j)
  const rCell = (j: number, c: number) => {
    if (j > c) return '0'
    if (j === c) return diagKnown(j) ? f2(gs.r[j][c]) : '·'
    return f >= 3 * c - 1 ? f2(gs.r[j][c]) : '·'
  }
  const rRows = Array.from({ length: n }, (_, j) => `[ ${Array.from({ length: n }, (_, c) => rCell(j, c).padStart(5, ' ')).join(' ')} ]`)

  const built = gs.q.filter((_, j) => f >= 3 * j + 1)
  let worst = 0
  for (let i = 0; i < built.length; i++) for (let j = i + 1; j < built.length; j++) worst = Math.max(worst, Math.abs(dot3(built[i], built[j])))

  const said = (() => {
    if (st.kind === 'show') return `The inputs: ${n} independent vectors, slanted.`
    const rk = f2(gs.r[k][k])
    if (st.kind === 'normalize')
      return k === 0 ? `Keep the direction of a₁: q₁ = a₁ / ${rk}.` : `Divide the leftover by its length ${rk}: q${k + 1} = v${k + 1} / ${rk}.`
    if (st.kind === 'shadow') return `Shadows of a${k + 1} on ${k === 1 ? 'q₁' : 'q₁ and q₂'}: ${Array.from({ length: k }, (_, j) => `r${j + 1}${k + 1} = ${f2(gs.r[j][k])}`).join(', ')}.`
    return `Leftover v${k + 1} = a${k + 1} minus the shadows. Its length is r${k + 1}${k + 1} = ${rk}, and it is perpendicular to the earlier q.`
  })()

  const axes: Vec3[] = [
    [3, 0, 0],
    [0, 3, 0],
    [0, 0, 3],
  ]

  return (
    <Widget title="Gram-Schmidt stepper" id="m08-gram-schmidt" ref={anim.ref}>
      {follow && (
        <NbFollow
          nb={follow.nb}
          name={follow.name}
          shape={[3, 3]}
          onValue={(flat) => {
            setCustom([0, 1, 2].map((j) => [flat[j], flat[3 + j], flat[6 + j]] as Vec3))
            setMode('space')
            setSquash(0)
            setFrame(0)
          }}
        />
      )}
      <Controls anim={anim} label="Step through the algorithm">
        <Select<Mode>
          label="Vectors"
          value={mode}
          options={[
            { value: 'plane', label: 'Two in the plane' },
            { value: 'space', label: 'Three in space' },
          ]}
          onChange={(m) => {
            setMode(m)
            anim.reset()
          }}
        />
        <Slider label="Step" min={0} max={last} step={1} value={f} onChange={(v) => setFrame(Math.round(v))} />
        <Slider label="Squash toward parallel" min={0} max={0.95} step={0.05} value={squash} onChange={setSquash} />
        {space && <Slider label="View angle" min={-60} max={60} step={5} value={az} onChange={setAz} unit="deg" />}
      </Controls>
      <svg
        className="m08-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Gram-Schmidt step ${f} of ${last}. ${said} Vectors a: ${a.map(f3).join(' and ')}.`}
      >
        <defs>
          {(['in', 'q', 'v'] as const).map((id) => (
            <marker key={id} id={`${uid}${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
              <path className={`m08-ah-${id}`} d="M0,0 L10,5 L0,10 z" />
            </marker>
          ))}
        </defs>
        {space ? axes.map((v, i) => seg([0, 0, 0], v, 'm08-axis', `ax${i}`)) : (
          <>
            <line className="m08-axis" x1={14} y1={CY} x2={W - 14} y2={CY} />
            <line className="m08-axis" x1={CX} y1={14} x2={CX} y2={H - 14} />
          </>
        )}
        {a.map((v, j) => seg([0, 0, 0], v, 'm08-arrow-in', `a${j}`, 'in'))}
        {showShadows && gs.q.slice(0, k).map((qj, j) => seg([0, 0, 0], scale3(qj, gs.r[j][k]), 'm08-shadow', `s${j}`))}
        {showShadows && seg(p, a[k], 'm08-resid', 'drop')}
        {showShadows && (() => { const c = P(p); return <circle className="m08-foot" cx={c[0]} cy={c[1]} r={4} /> })()}
        {showLeft && seg(p, add3(p, gs.v[k]), 'm08-arrow-v', 'left', 'v')}
        {rightAngle && <path className="m08-right" d={rightAngle} />}
        {gs.q.map((qj, j) => f >= 3 * j + 1 && seg([0, 0, 0], qj, 'm08-arrow-q', `q${j}`, 'q'))}
        {a.map((v, j) => label(v, `a${'₁₂₃'[j]}`, 'm08-lab-fg', 14, -8))}
        {gs.q.map((qj, j) => f >= 3 * j + 1 && label(qj, `q${'₁₂₃'[j]}`, 'm08-lab-q', -14, 16))}
        <circle className="m08-origin" cx={O[0]} cy={O[1]} r={3} />
      </svg>
      <Readout live>
        <div className="m08-pre">
          {`step ${f} of ${last}: ${said}\n`}
          {'R so far (r_jk = q_jᵀ a_k):\n'}
          <Sym c="d">{rRows.join('\n')}</Sym>
          {'\n'}
          {built.length > 1 ? `largest |q_iᵀ q_j| for i ≠ j so far: ${worst.toExponential(1)}` : 'q vectors so far: ' + built.length}
          {f === last && n === 2 ? `\n|det A| = r₁₁ r₂₂ = ${f2(gs.r[0][0] * gs.r[1][1])}` : ''}
          {f === last && n === 3 ? `\n|det A| = r₁₁ r₂₂ r₃₃ = ${f2(gs.r[0][0] * gs.r[1][1] * gs.r[2][2])}` : ''}
        </div>
      </Readout>
      <p className="m08-note">
        Black: the inputs a. <Sym c="c">Green</Sym>: the shadows of a on the q found so far. Dashed: from the foot of the shadows to the tip of a. <Sym c="b">Pink</Sym>: the leftover v, perpendicular to the earlier q. <Sym c="a">Teal</Sym>: the unit vectors q, the ruler set. <Sym c="d">Violet</Sym>: the numbers of R. Slide the squash up and watch the leftover and its length r₂₂ shrink.
      </p>
    </Widget>
  )
}
