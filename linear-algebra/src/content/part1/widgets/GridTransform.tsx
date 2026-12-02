import { useRef, useState } from 'react'
import { Controls, Readout, Select, Toggle, Widget, columns, det, fmt, fmtMat, useAnimation, useUid, type Mat2, type Vec2 } from '../../../components'
import { F_SHAPE, MORPH_STEPS, PRESETS, UNIT_SQUARE, VIEW_H, VIEW_W, XMAX, clampToView, detNote, fromSvg, gridLines, mapPoly, morphMatrix, placeLabels, polyPoints, presetOf, setColumn, snap, toSvg } from './gridTransformMath'
import './gridTransform.css'

const ORIG_LINES = gridLines([1, 0, 0, 1], 10)
const NAMES = ['a11', 'a12', 'a21', 'a22'] as const

/** Number input that keeps its own text while typing and commits parseable values. */
function Entry({ name, value, onCommit }: { name: string; value: number; onCommit: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <label>
      {name}
      <input
        type="number"
        step={0.1}
        aria-label={name}
        value={draft ?? String(Math.round(value * 1000) / 1000)}
        onChange={(e) => {
          setDraft(e.target.value)
          const v = parseFloat(e.target.value)
          if (Number.isFinite(v)) onCommit(v)
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  )
}

export type GridTransformProps = { initial?: Mat2 }

export function GridTransform({ initial = [1, 1, 0, 1] }: GridTransformProps) {
  const uid = useUid()
  const [A, setA] = useState<Mat2>(initial)
  const [ghost, setGhost] = useState(true)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef<0 | 1 | null>(null)
  const anim = useAnimation({ steps: MORPH_STEPS, intervalMs: 90, autoplay: false, initial: 'end', hold: 6, onFrame: () => {} })
  const { goto } = anim

  const M = morphMatrix(A, anim.t, MORPH_STEPS)
  const [c1, c2] = columns(M)
  const d = det(M)
  const flipped = d < 0
  const commit = (next: Mat2) => {
    setA(next)
    goto(MORPH_STEPS)
  }
  const moveHandle = (col: 0 | 1, p: Vec2) => {
    const q = clampToView([snap(p[0]), snap(p[1])])
    commit(setColumn(A, col, q))
  }

  const onMove = (col: 0 | 1) => (e: React.PointerEvent) => {
    if (dragging.current !== col || !svgRef.current) return
    const ctm = svgRef.current.getScreenCTM()
    if (!ctm) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    moveHandle(col, fromSvg([pt.x, pt.y]))
  }
  const onKey = (col: 0 | 1) => (e: React.KeyboardEvent) => {
    const s = e.shiftKey ? 0.5 : 0.1
    const dv: Record<string, Vec2> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }
    const step = dv[e.key]
    if (!step) return
    e.preventDefault()
    const cur = columns(M)[col]
    moveHandle(col, [cur[0] + step[0], cur[1] + step[1]])
  }

  const lines = gridLines(M, 10)
  const mathLine = (l: { x1: number; y1: number; x2: number; y2: number }) => {
    const a = toSvg([l.x1, l.y1])
    const b = toSvg([l.x2, l.y2])
    return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }
  }
  const handleEl = (col: 0 | 1, v: Vec2) => {
    const tip = toSvg(clampToView(v))
    const name = col === 0 ? 'A e1' : 'A e2'
    return (
      <g
        key={col}
        className="gt-handle"
        data-handle={col === 0 ? 'e1' : 'e2'}
        tabIndex={0}
        role="slider"
        aria-label={`${name} tip: drag or use arrow keys. Shift moves by 0.5.`}
        aria-valuetext={`${name} = (${fmt(v[0], 1)}, ${fmt(v[1], 1)})`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          dragging.current = col
        }}
        onPointerMove={onMove(col)}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
        onKeyDown={onKey(col)}
      >
        <circle cx={tip[0]} cy={tip[1]} r={20} className="ring" />
        <circle cx={tip[0]} cy={tip[1]} r={7} className={col === 0 ? 'dot dot1' : 'dot dot2'} />
      </g>
    )
  }
  const rows = fmtMat(M)
  const morphing = anim.t < MORPH_STEPS
  const preset = presetOf(A)
  const origin = toSvg([0, 0])
  const tip1 = toSvg(clampToView(c1))
  const tip2 = toSvg(clampToView(c2))
  const [l1, l2] = placeLabels(origin, tip1, tip2)
  const aVals = [A[0], A[1], A[2], A[3]]

  return (
    <Widget title="Grid transform" id="grid-transform" ref={anim.ref}>
      <div className="gt-root">
        <div className="gt-top">
          <div className="gt-entries" role="group" aria-label="Matrix entries">
            {NAMES.map((n, i) => (
              <Entry key={n} name={n} value={aVals[i]} onCommit={(v) => commit(A.map((x, k) => (k === i ? v : x)) as unknown as Mat2)} />
            ))}
          </div>
          <Select label="Preset" value={preset} options={[...(preset === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []), ...PRESETS.map((p) => ({ value: p.value, label: p.label }))]} onChange={(v) => {
            const p = PRESETS.find((x) => x.value === v)
            if (p) commit(p.m)
          }} />
          <Toggle label="Show original shape" checked={ghost} onChange={setGhost} />
        </div>
        <svg
          ref={svgRef}
          className="gt-svg"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="img"
          aria-label={`The plane from -${XMAX} to ${XMAX} horizontally. A faint square grid, the same grid transformed by the matrix, the unit square and the letter F mapped by the matrix, and arrows from the origin to A e1 = (${fmt(c1[0])}, ${fmt(c1[1])}) and A e2 = (${fmt(c2[0])}, ${fmt(c2[1])}).`}
        >
          <defs>
            <clipPath id={`${uid}clip`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
            <marker id={`${uid}a1`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path className="gt-ah1" d="M0,0 L10,5 L0,10 z" /></marker>
            <marker id={`${uid}a2`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path className="gt-ah2" d="M0,0 L10,5 L0,10 z" /></marker>
          </defs>
          <g clipPath={`url(#${uid}clip)`}>
            {ORIG_LINES.map((l, i) => <line key={i} {...mathLine(l)} className={l.axis ? 'gt-orig-axis' : 'gt-orig'} />)}
            {lines.filter((l) => !l.axis).map((l, i) => <line key={i} {...mathLine(l)} className={l.kind === 'v' ? 'gt-tgrid gt-tgrid-v' : 'gt-tgrid'} />)}
            {lines.filter((l) => l.axis).map((l, i) => <line key={i} {...mathLine(l)} className={l.kind === 'v' ? 'gt-taxis-v' : 'gt-taxis-h'} />)}
            <polygon className={flipped ? 'gt-sq flip' : 'gt-sq'} points={polyPoints(mapPoly(M, UNIT_SQUARE))} />
            {ghost && <polygon className="gt-ghost" points={polyPoints(F_SHAPE)} />}
            <polygon className="gt-shape" points={polyPoints(mapPoly(M, F_SHAPE))} />
            <line className="gt-arrow1" x1={origin[0]} y1={origin[1]} x2={tip1[0]} y2={tip1[1]} markerEnd={`url(#${uid}a1)`} />
            <line className="gt-arrow2" x1={origin[0]} y1={origin[1]} x2={tip2[0]} y2={tip2[1]} markerEnd={`url(#${uid}a2)`} />
          </g>
          <text className="t t-b gt-lab gt-lab1" x={l1.x} y={l1.y} textAnchor={l1.anchor}>A e1</text>
          <text className="t t-b gt-lab gt-lab2" x={l2.x} y={l2.y} textAnchor={l2.anchor}>A e2</text>
          {handleEl(0, c1)}
          {handleEl(1, c2)}
        </svg>
        <Controls anim={anim} label="Animate from identity" />
        <Readout live>
          <div className="gt-pre">
            {morphing ? `morph ${Math.round((100 * anim.t) / MORPH_STEPS)}% (identity to A), current matrix\n` : 'A\n'}
            {`${rows[0]}\n${rows[1]}\n`}
            {`A e1 = (${fmt(c1[0])}, ${fmt(c1[1])})\n`}
            {`A e2 = (${fmt(c2[0])}, ${fmt(c2[1])})\n`}
            {`det A = ${fmt(d)}  (${detNote(M)})`}
          </div>
        </Readout>
      </div>
    </Widget>
  )
}
