import { useEffect, useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, columns, det, fmt, useNotebookValue, useSweep, useUid, type Notebook, type Vec2 } from '../../../../components'
import { MODES, VIEW_H, VIEW_W, XMAX, YMAX, clamp, fromSvg, lineEnds, matrixAt, modeOf, rowLines, snap, solve2, toSvg, type ModeKey } from './solveMath'

const v2 = (v: Vec2) => `(${fmt(v[0], 2)}, ${fmt(v[1], 2)})`
const seg = (a: Vec2, b: Vec2) => {
  const p = toSvg(a)
  const q = toSvg(b)
  return { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }
}
const ticks = [-4, -3, -2, -1, 1, 2, 3, 4]
/** Label position near a tip, kept inside the view box. */
const labelAt = (p: Vec2, dx: number, dy: number): { x: number; y: number } => ({
  x: Math.max(6, Math.min(VIEW_W - 28, p[0] + dx)),
  y: Math.max(34, Math.min(VIEW_H - 8, p[1] + dy)),
})

/** Follows a length-2 vector variable of a notebook, so editing b in a cell and running it moves the target. */
function NbSync({ nb, name, onVec }: { nb: Notebook; name: string; onVec: (v: Vec2) => void }) {
  const v = useNotebookValue(nb, name)
  useEffect(() => {
    if (v && v.kind === 'ndarray' && v.shape.length === 1 && v.shape[0] === 2 && v.data.every((d) => d !== null)) {
      const [p, q] = v.data as unknown as number[]
      onVec([clamp(snap(p), -XMAX, XMAX), clamp(snap(q), -YMAX, YMAX)])
    }
  }, [v, onVec])
  return null
}

export type RowColumnPictureProps = {
  /** Notebook and variable name of a length-2 vector the widget should use as b (optional). */
  follow?: { nb: Notebook; name: string }
}

export function RowColumnPicture({ follow }: RowColumnPictureProps = {}) {
  const uid = useUid()
  const [s, setS] = useState(0)
  const [b, setB] = useState<Vec2>([3, 4])
  const colRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const anim = useSweep({ from: 0, to: 1, steps: 20, value: s, setValue: setS, intervalMs: 140 })

  const A = matrixAt(s)
  const [a1, a2] = columns(A)
  const d = det(A)
  const out = solve2(A, b)
  const [l1, l2] = rowLines(A, b)
  const mode = modeOf(s, b)
  const moveB = (p: Vec2) => setB([clamp(snap(p[0]), -XMAX, XMAX), clamp(snap(p[1]), -YMAX, YMAX)])

  const onMove = (e: React.PointerEvent) => {
    if (!dragging.current || !colRef.current) return
    const ctm = colRef.current.getScreenCTM()
    if (!ctm) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    moveB(fromSvg([pt.x, pt.y]))
  }
  const onKey = (e: React.KeyboardEvent) => {
    const st = e.shiftKey ? 1 : 0.5
    const dv: Record<string, Vec2> = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }
    const step = dv[e.key]
    if (!step) return
    e.preventDefault()
    moveB([b[0] + step[0], b[1] + step[1]])
  }

  const o = toSvg([0, 0])
  const tb = toSvg(b)
  const t1 = toSvg(a1)
  const t2 = toSvg(a2)
  // the recipe b = x1 a1 + x2 a2, drawn tip to tail, when a solution exists
  const x: Vec2 | null = out.kind === 'unique' ? out.x : out.kind === 'infinite' ? out.xp : null
  const mid: Vec2 | null = x ? [x[0] * a1[0], x[0] * a1[1]] : null
  const lineSpan = Math.abs(d) < 1e-9 ? lineEnds({ a: -a1[1], b: a1[0], c: 0 }) : null
  const l1e = lineEnds(l1)
  const l2e = lineEnds(l2)

  const text =
    out.kind === 'unique'
      ? `unique solution x = ${v2(out.x)}\nx1 a1 + x2 a2 = ${v2([out.x[0] * a1[0] + out.x[1] * a2[0], out.x[0] * a1[1] + out.x[1] * a2[1]])}`
      : out.kind === 'none'
        ? 'no solution: b is off the line the columns span,\nand the two lines in the row picture are parallel'
        : `infinitely many: x = ${v2(out.xp)} + t ${v2(out.v)}\nthe two equations describe the same line`

  return (
    <Widget title="Row picture versus column picture" id="m04-row-column" ref={anim.ref}>
      {follow && <NbSync nb={follow.nb} name={follow.name} onVec={setB} />}
      <div className="m04-root">
        <Controls anim={anim} label="Squash the columns together">
          <Slider label="squash s" min={0} max={1} step={0.05} value={s} onChange={setS} />
        </Controls>
        <div className="m04-top">
          <Select
            label="Case"
            value={mode}
            options={[...(mode === 'custom' ? [{ value: 'custom' as const, label: 'Custom' }] : []), ...(Object.keys(MODES) as ModeKey[]).map((k) => ({ value: k, label: MODES[k].label }))]}
            onChange={(k) => {
              if (k === 'custom') return
              setS(MODES[k].s)
              setB(MODES[k].b)
            }}
          />
          <Slider label="b1" min={-5} max={5} step={0.5} value={b[0]} onChange={(v) => setB([v, b[1]])} />
          <Slider label="b2" min={-4} max={4} step={0.5} value={b[1]} onChange={(v) => setB([b[0], v])} />
        </div>
        <div className="m04-panels">
          <svg className="m04-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={`Row picture: the two equations as lines. ${out.kind === 'unique' ? `They cross at ${v2(out.x)}.` : out.kind === 'none' ? 'They are parallel and never meet.' : 'They coincide.'}`}>
            <defs>
              <clipPath id={`${uid}rc`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
            </defs>
            <g clipPath={`url(#${uid}rc)`}>
              {ticks.map((k) => <line key={`v${k}`} {...seg([k, -YMAX], [k, YMAX])} className="m04-grid" />)}
              {ticks.filter((k) => Math.abs(k) <= 3).map((k) => <line key={`h${k}`} {...seg([-XMAX, k], [XMAX, k])} className="m04-grid" />)}
              <line {...seg([-XMAX, 0], [XMAX, 0])} className="m04-axis" />
              <line {...seg([0, -YMAX], [0, YMAX])} className="m04-axis" />
              {l1e && <line {...seg(l1e[0], l1e[1])} className="m04-row1" />}
              {l2e && <line {...seg(l2e[0], l2e[1])} className="m04-row2" />}
              {x && <circle cx={toSvg(x)[0]} cy={toSvg(x)[1]} r={6} className="m04-sol" />}
            </g>
            <text className="t t-b m04-lab" x={8} y={20}>rows</text>
          </svg>
          <svg
            ref={colRef}
            className="m04-svg"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="img"
            aria-label={`Column picture: the columns a1 = ${v2(a1)} and a2 = ${v2(a2)}, and the target b = ${v2(b)}. ${out.kind === 'unique' ? 'b is reached by one combination.' : out.kind === 'none' ? 'b is off the line the columns span.' : 'b is on the line the columns span, reached in many ways.'}`}
          >
            <defs>
              <clipPath id={`${uid}cc`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
              <marker id={`${uid}m1`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m04-ah1" d="M0,0 L10,5 L0,10 z" /></marker>
              <marker id={`${uid}m2`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m04-ah2" d="M0,0 L10,5 L0,10 z" /></marker>
              <marker id={`${uid}m3`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m04-ah3" d="M0,0 L10,5 L0,10 z" /></marker>
            </defs>
            <g clipPath={`url(#${uid}cc)`}>
              {ticks.map((k) => <line key={`v${k}`} {...seg([k, -YMAX], [k, YMAX])} className="m04-grid" />)}
              {ticks.filter((k) => Math.abs(k) <= 3).map((k) => <line key={`h${k}`} {...seg([-XMAX, k], [XMAX, k])} className="m04-grid" />)}
              <line {...seg([-XMAX, 0], [XMAX, 0])} className="m04-axis" />
              <line {...seg([0, -YMAX], [0, YMAX])} className="m04-axis" />
              {lineSpan && <line {...seg(lineSpan[0], lineSpan[1])} className="m04-span" />}
              {mid && x && (
                <>
                  <line {...seg([0, 0], mid)} className="m04-part1" />
                  <line {...seg(mid, b)} className="m04-part2" />
                </>
              )}
              <line x1={o[0]} y1={o[1]} x2={t1[0]} y2={t1[1]} className="m04-col1" markerEnd={`url(#${uid}m1)`} />
              <line x1={o[0]} y1={o[1]} x2={t2[0]} y2={t2[1]} className="m04-col2" markerEnd={`url(#${uid}m2)`} />
              <line x1={o[0]} y1={o[1]} x2={tb[0]} y2={tb[1]} className={out.kind === 'none' ? 'm04-colb off' : 'm04-colb'} markerEnd={`url(#${uid}m3)`} />
            </g>
            <text className="t t-b m04-lab" x={8} y={20}>columns</text>
            <text className="t t-b m04-lab m04-lab1" {...labelAt(t1, 8, -8)}>a1</text>
            <text className="t t-b m04-lab m04-lab2" {...labelAt(t2, 8, 18)}>a2</text>
            <text className="t t-b m04-lab m04-lab3" {...labelAt(tb, 12, -12)}>b</text>
            <g
              className="m04-handle"
              tabIndex={0}
              role="slider"
              aria-label="Target b: drag or use arrow keys. Shift moves by 1."
              aria-valuetext={`b = ${v2(b)}`}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                dragging.current = true
              }}
              onPointerMove={onMove}
              onPointerUp={() => (dragging.current = false)}
              onPointerCancel={() => (dragging.current = false)}
              onKeyDown={onKey}
            >
              <circle cx={tb[0]} cy={tb[1]} r={20} className="ring" />
              <circle cx={tb[0]} cy={tb[1]} r={7} className="dot" />
            </g>
          </svg>
        </div>
        <p className="m04-legend">
          <span className="m04-sw m04-sw1" /> a1 <span className="m04-sw m04-sw2" /> a2 <span className="m04-sw m04-sw3" /> b <span className="m04-sw m04-sw7" /> x <span className="m04-sw m04-sw4" /> equation 1 <span className="m04-sw m04-sw5" /> equation 2
        </p>
        <Readout live>
          <div className="m04-pre">
            {`A = [ ${fmt(A[0])} ${fmt(A[1])} ; ${fmt(A[2])} ${fmt(A[3])} ]   b = ${v2(b)}\ndet A = ${fmt(d)}\n${text}`}
          </div>
        </Readout>
      </div>
    </Widget>
  )
}
