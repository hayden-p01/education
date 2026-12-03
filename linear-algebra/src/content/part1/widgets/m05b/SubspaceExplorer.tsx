import { useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, apply, fmt, useSweep, useUid, type Mat2, type Notebook, type Vec2 } from '../../../../components'
import { NbFollow } from './NbFollow'
import { Entry } from './Entry'
import { colSpace, leftNullSpace, nullSpace, polar, rank2, rowSpace, splitInput, splitOutput, toPolar, type Sub2 } from './subspaceMath'

const W = 420
const H = 320
const OX = W / 2
const OY = H / 2
const U = 40
const toSvg = (p: Vec2): Vec2 => [OX + p[0] * U, OY - p[1] * U]
const fromSvg = (p: Vec2): Vec2 => [(p[0] - OX) / U, (OY - p[1]) / U]
const LIM: Vec2 = [4.6, 3.6]

const PRESETS: { value: string; label: string; m: Mat2 }[] = [
  { value: 'lesson3', label: 'Rank 1: rows (1, 2) and (0.5, 1)', m: [1, 2, 0.5, 1] },
  { value: 'diag', label: 'Rank 1: rows (1, 1) and (-1, -1)', m: [1, 1, -1, -1] },
  { value: 'full', label: 'Rank 2: rows (2, 1) and (1, 3)', m: [2, 1, 1, 3] },
  { value: 'zero', label: 'Rank 0: all zeros', m: [0, 0, 0, 0] },
]
const NAMES = ['a11', 'a12', 'a21', 'a22']

const clampV = (v: Vec2): Vec2 => [Math.max(-LIM[0], Math.min(LIM[0], v[0])), Math.max(-LIM[1], Math.min(LIM[1], v[1]))]
const snap = (x: number) => Math.round(x * 10) / 10

type Slot = 'a' | 'b' | 'c' | 'd' | 'e'

function Line({ sub, slot }: { sub: Sub2; slot: Slot }) {
  if (sub.kind !== 'line') return null
  const a = toSvg([-6 * sub.dir[0], -6 * sub.dir[1]])
  const b = toSvg([6 * sub.dir[0], 6 * sub.dir[1]])
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={`m05b-line m05b-st-${slot}`} />
}

/** Where to put a label next to a point, kept inside the drawing. */
function labelAt(p: Vec2, dx: number, dy: number, half: number): { x: number; y: number } {
  return { x: Math.max(half + 4, Math.min(W - half - 4, p[0] + dx)), y: Math.max(16, Math.min(H - 8, p[1] + dy)) }
}

export type SubspaceExplorerProps = {
  /** Notebook variables to follow: `x` is a length-2 vector, `matrix` a 2x2 matrix. Both optional. */
  follow?: { nb: Notebook; x?: string; matrix?: string }
}

export function SubspaceExplorer({ follow }: SubspaceExplorerProps = {}) {
  const uid = useUid()
  const [A, setA] = useState<Mat2>([1, 2, 0.5, 1])
  const [side, setSide] = useState<'input' | 'output'>('input')
  const [ang, setAng] = useState(27)
  const [rad, setRad] = useState(2.4)
  const [showSol, setShowSol] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const anim = useSweep({ from: 0, to: 360, steps: 24, value: ang, setValue: setAng })

  const input = side === 'input'
  const v = polar(ang, rad)
  const rk = rank2(A)
  const first = input ? rowSpace(A) : colSpace(A)
  const second = input ? nullSpace(A) : leftNullSpace(A)
  const parts = input ? splitInput(A, v) : splitOutput(A, v)
  const p1: Vec2 = input ? (parts as { row: Vec2 }).row : (parts as { col: Vec2 }).col
  const p2: Vec2 = input ? (parts as { nul: Vec2 }).nul : (parts as { left: Vec2 }).left
  const names = input
    ? { first: 'row space', second: 'null space', v: 'x', p1: 'x row', p2: 'x null' }
    : { first: 'column space', second: 'left null space', v: 'b', p1: 'b col', p2: 'b left' }
  const sl: { first: Slot; second: Slot; v: Slot | null } = input ? { first: 'a', second: 'e', v: 'd' } : { first: 'c', second: 'b', v: null }

  const moveTo = (pt: Vec2) => {
    const c = clampV([snap(pt[0]), snap(pt[1])])
    const pp = toPolar(c)
    setAng(pp.ang < 0 ? pp.ang + 360 : pp.ang)
    setRad(Math.max(0.2, pp.rad))
  }
  const onMove = (e: React.PointerEvent) => {
    if (!dragging.current || !svgRef.current) return
    const ctm = svgRef.current.getScreenCTM()
    if (!ctm) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    moveTo(fromSvg([pt.x, pt.y]))
  }
  const onKey = (e: React.KeyboardEvent) => {
    const s = e.shiftKey ? 0.5 : 0.1
    const dv: Record<string, Vec2> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }
    const d = dv[e.key]
    if (!d) return
    e.preventDefault()
    moveTo([v[0] + d[0], v[1] + d[1]])
  }

  const o = toSvg([0, 0])
  const tip = toSvg(clampV(v))
  const t1 = toSvg(clampV(p1))
  const t2 = toSvg(clampV(p2))
  const lab1 = first.kind === 'line' ? toSvg([4.2 * first.dir[0], 4.2 * first.dir[1]]) : null
  const lab2 = second.kind === 'line' ? toSvg([-4.2 * second.dir[0], -4.2 * second.dir[1]]) : null
  const lv = labelAt(tip, 12, -10, 10)
  const near = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 30
  const lp1 = labelAt(t1, near(t1, tip) ? -26 : 0, t1[1] < OY ? -12 : 18, 24)
  const lp2 = labelAt(t2, near(t2, tip) ? 28 : 0, t2[1] < OY ? -12 : 18, 24)
  const l1 = lab1 ? labelAt(lab1, 0, lab1[1] < OY ? -8 : 18, 50) : null
  const l2 = lab2 ? labelAt(lab2, 0, lab2[1] < OY ? -8 : 18, 50) : null

  // right-angle mark
  let corner: string | null = null
  if (first.kind === 'line' && second.kind === 'line') {
    const a = first.dir
    const b = second.dir
    const q = (s: number, t: number) => toSvg([(s * a[0] + t * b[0]) * 0.4, (s * a[1] + t * b[1]) * 0.4]).join(',')
    corner = `${q(1, 0)} ${q(1, 1)} ${q(0, 1)}`
  }

  // all solutions of A x = A v: the line v + N(A), crossing the row space at the shortest one
  const solLine = input && showSol && second.kind === 'line'
  const nd: Vec2 = second.kind === 'line' ? second.dir : [0, 0]
  const sa = toSvg([v[0] - 8 * nd[0], v[1] - 8 * nd[1]])
  const sb = toSvg([v[0] + 8 * nd[0], v[1] + 8 * nd[1]])
  const out = apply(A, v)
  const outRow = apply(A, p1)
  const leftNorm = Math.hypot(p2[0], p2[1])
  const kindName = (s: Sub2) => (s.kind === 'zero' ? 'only the origin' : s.kind === 'plane' ? 'the whole plane' : 'a line')

  const arrow = (to: Vec2, cls: string, id: string) => <line x1={o[0]} y1={o[1]} x2={to[0]} y2={to[1]} className={cls} markerEnd={`url(#${uid}${id})`} />

  return (
    <Widget title="Four subspaces explorer" id="m05b-explorer">
      <div className="m05b-top">
        <Select label="Side" value={side} options={[{ value: 'input', label: 'Input side: row space and null space' }, { value: 'output', label: 'Output side: column space and left null space' }]} onChange={setSide} />
        <Select label="Preset" value={PRESETS.find((p) => p.m.every((x, i) => x === A[i]))?.value ?? 'custom'} options={[...PRESETS.map((p) => ({ value: p.value, label: p.label })), ...(PRESETS.some((p) => p.m.every((x, i) => x === A[i])) ? [] : [{ value: 'custom', label: 'Custom entries' }])]} onChange={(val) => { const p = PRESETS.find((x) => x.value === val); if (p) setA(p.m) }} />
      </div>
      <div className="m05b-entries" role="group" aria-label="Matrix entries">
        {NAMES.map((n, i) => <Entry key={n} name={n} value={A[i]} onCommit={(val) => setA(A.map((x, k) => (k === i ? Math.max(-4, Math.min(4, val)) : x)) as unknown as Mat2)} />)}
      </div>
      <svg ref={svgRef} className="m05b-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The ${input ? 'input' : 'output'} plane with the ${names.first} and the ${names.second} of the matrix, and a vector ${names.v} split into one part in each.`}>
        <defs>
          <clipPath id={`${uid}clip`}><rect x={0} y={0} width={W} height={H} /></clipPath>
          {[['a', sl.v ? `m05b-fl-${sl.v}` : 'm05b-ah-fg'], ['b', `m05b-fl-${sl.first}`], ['c', `m05b-fl-${sl.second}`]].map(([id, c]) => (
            <marker key={id} id={`${uid}${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className={c} d="M0,0 L10,5 L0,10 z" /></marker>
          ))}
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          {first.kind === 'plane' && <rect x={0} y={0} width={W} height={H} className={`m05b-pl-${sl.first}`} />}
          {second.kind === 'plane' && <rect x={0} y={0} width={W} height={H} className={`m05b-pl-${sl.second}`} />}
          {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => <line key={`v${k}`} x1={OX + k * U} y1={0} x2={OX + k * U} y2={H} className="m05b-grid" />)}
          {[-3, -2, -1, 1, 2, 3].map((k) => <line key={`h${k}`} x1={0} y1={OY + k * U} x2={W} y2={OY + k * U} className="m05b-grid" />)}
          <line x1={0} y1={OY} x2={W} y2={OY} className="m05b-axis" />
          <line x1={OX} y1={0} x2={OX} y2={H} className="m05b-axis" />
          <Line sub={first} slot={sl.first} />
          <Line sub={second} slot={sl.second} />
          {solLine && <line x1={sa[0]} y1={sa[1]} x2={sb[0]} y2={sb[1]} className="m05b-sol m05b-st-d" />}
          <line x1={t1[0]} y1={t1[1]} x2={tip[0]} y2={tip[1]} className="m05b-dash" />
          <line x1={t2[0]} y1={t2[1]} x2={tip[0]} y2={tip[1]} className="m05b-dash" />
          {corner && <polyline points={corner} className="m05b-corner" />}
          {arrow(t1, `m05b-arrow m05b-st-${sl.first}`, 'b')}
          {arrow(t2, `m05b-arrow m05b-st-${sl.second}`, 'c')}
          {arrow(tip, sl.v ? `m05b-arrow m05b-st-${sl.v}` : 'm05b-arrow-fg', 'a')}
          {solLine && <circle cx={t1[0]} cy={t1[1]} r={6} className={`m05b-short m05b-st-${sl.first}`} />}
        </g>
        {l1 && <text x={l1.x} y={l1.y} textAnchor="middle" className={`m05b-lab m05b-tx-${sl.first}`}>{names.first}</text>}
        {l2 && <text x={l2.x} y={l2.y} textAnchor="middle" className={`m05b-lab m05b-tx-${sl.second}`}>{names.second}</text>}
        {first.kind === 'plane' && <text x={12} y={H - 12} className={`m05b-lab m05b-tx-${sl.first}`}>{names.first}: everything</text>}
        {second.kind === 'plane' && <text x={12} y={H - 12} className={`m05b-lab m05b-tx-${sl.second}`}>{names.second}: everything</text>}
        <text x={12} y={20} className="m05b-lab">{input ? 'input space' : 'output space'}</text>
        <text x={lv.x} y={lv.y} textAnchor="middle" className={sl.v ? `m05b-lab m05b-tx-${sl.v}` : 'm05b-lab'}>{names.v}</text>
        <text x={lp1.x} y={lp1.y} textAnchor="middle" className={`m05b-lab m05b-tx-${sl.first}`}>{names.p1}</text>
        <text x={lp2.x} y={lp2.y} textAnchor="middle" className={`m05b-lab m05b-tx-${sl.second}`}>{names.p2}</text>
        <g
          className="m05b-handle"
          tabIndex={0}
          role="slider"
          aria-label={`${names.v}: drag or use arrow keys. Shift moves by 0.5.`}
          aria-valuetext={`${names.v} = (${fmt(v[0], 1)}, ${fmt(v[1], 1)})`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true }}
          onPointerMove={onMove}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          onKeyDown={onKey}
        >
          <circle cx={tip[0]} cy={tip[1]} r={20} className="ring" />
          <circle cx={tip[0]} cy={tip[1]} r={7} className="dot" />
        </g>
      </svg>
      {follow?.x && <NbFollow nb={follow.nb} name={follow.x} shape={[2]} onValue={(d) => moveTo([d[0], d[1]])} />}
      {follow?.matrix && <NbFollow nb={follow.nb} name={follow.matrix} shape={[2, 2]} onValue={(d) => setA(d.map((e) => Math.max(-4, Math.min(4, e))) as unknown as Mat2)} />}
      <Controls anim={anim} label="Sweep the vector around a circle">
        <Slider label="length" min={0.5} max={4} step={0.1} value={rad} onChange={setRad} />
        {input && <Toggle label="Show all solutions of A x = A x" checked={showSol} onChange={setShowSol} />}
      </Controls>
      <Readout live>
        <div className="m05b-pre">
          {`A = [${fmt(A[0])} ${fmt(A[1])}; ${fmt(A[2])} ${fmt(A[3])}]   rank ${rk}\n`}
          {`${names.first}: ${kindName(first)}   ${names.second}: ${kindName(second)}\n`}
          {`${names.v} = (${fmt(v[0])}, ${fmt(v[1])})\n`}
          {`${names.p1} = (${fmt(p1[0])}, ${fmt(p1[1])})   ${names.p2} = (${fmt(p2[0])}, ${fmt(p2[1])})\n`}
          {input
            ? `A x = (${fmt(out[0])}, ${fmt(out[1])})   A x row = (${fmt(outRow[0])}, ${fmt(outRow[1])})   null part sent to 0`
            : leftNorm < 1e-6 ? 'left part is 0: A x = b has a solution' : `left part has length ${fmt(leftNorm)}: A x = b has no solution`}
        </div>
      </Readout>
    </Widget>
  )
}
