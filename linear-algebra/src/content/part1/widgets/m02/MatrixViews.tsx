import { useEffect, useRef, useState } from 'react'
import { Readout, Select, Slider, Widget, apply, columns, fmt, useUid, useNotebookValue, type Mat2, type Notebook, type Vec2 } from '../../../../components'
import { F_SHAPE, PRESETS, UNIT_SQUARE, gridLines, mapPoly, presetOf, setColumn } from '../gridTransformMath'
import { Entry } from './Entry'
import { VIEW, VIEW_PX, clampView, fromView, mvPolyPoints, mvSnap, toView, viewMode, type ViewMode } from './matrixViewsMath'

const ORIG = gridLines([1, 0, 0, 1], 10)
const NAMES = ['a11', 'a12', 'a21', 'a22'] as const

const seg = (a: Vec2, b: Vec2) => {
  const p = toView(a)
  const q = toView(b)
  return { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }
}

/** Follows a 2x2 matrix variable of a notebook, so editing a cell and running it moves the widget. */
function NbSync({ nb, name, onMatrix }: { nb: Notebook; name: string; onMatrix: (m: Mat2) => void }) {
  const v = useNotebookValue(nb, name)
  useEffect(() => {
    if (v && v.kind === 'ndarray' && v.shape.length === 2 && v.shape[0] === 2 && v.shape[1] === 2 && v.data.every((d) => d !== null)) {
      onMatrix(v.data as unknown as Mat2)
    }
  }, [v, onMatrix])
  return null
}

export type MatrixViewsProps = {
  initial?: Mat2
  /** Input vector, default (3, 2). */
  x?: Vec2
  /** Notebook and variable name of a 2x2 matrix the widget should follow (optional). */
  follow?: { nb: Notebook; name: string }
}

/** One matrix, three views: numbers (entries), a warped grid with the column walk, and the NumPy code with its live result. */
export function MatrixViews({ initial = [1, -1, 1, 2], x: x0 = [3, 2], follow }: MatrixViewsProps) {
  const uid = useUid()
  const [A, setA] = useState<Mat2>(initial)
  const [x, setX] = useState<Vec2>(x0)
  const [mode, setMode] = useState<ViewMode>('columns')
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef<0 | 1 | null>(null)

  const [a1, a2] = columns(A)
  const y = apply(A, x)
  const p1: Vec2 = [x[0] * a1[0], x[0] * a1[1]]
  const origin: Vec2 = [0, 0]
  const preset = presetOf(A)

  const moveHandle = (col: 0 | 1, p: Vec2) => setA((m) => setColumn(m, col, clampView([mvSnap(p[0]), mvSnap(p[1])])))
  const onMove = (col: 0 | 1) => (e: React.PointerEvent) => {
    if (dragging.current !== col || !svgRef.current) return
    const ctm = svgRef.current.getScreenCTM()
    if (!ctm) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    moveHandle(col, fromView([pt.x, pt.y]))
  }
  const onKey = (col: 0 | 1) => (e: React.KeyboardEvent) => {
    const s = e.shiftKey ? 1 : 0.5
    const dv: Record<string, Vec2> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }
    const step = dv[e.key]
    if (!step) return
    e.preventDefault()
    const cur = columns(A)[col]
    moveHandle(col, [cur[0] + step[0], cur[1] + step[1]])
  }
  const handle = (col: 0 | 1, v: Vec2) => {
    const tip = toView(clampView(v))
    return (
      <g
        key={col}
        className="mv-handle"
        tabIndex={0}
        role="slider"
        aria-label={`Column ${col + 1} tip: drag or use arrow keys. Shift moves by 1.`}
        aria-valuetext={`a${col + 1} = (${fmt(v[0], 1)}, ${fmt(v[1], 1)})`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          dragging.current = col
        }}
        onPointerMove={onMove(col)}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
        onKeyDown={onKey(col)}
      >
        <circle cx={tip[0]} cy={tip[1]} r={18} className="mv-ring" />
        <circle cx={tip[0]} cy={tip[1]} r={6} className={col === 0 ? 'mv-dot-a' : 'mv-dot-b'} />
      </g>
    )
  }

  const xin = toView(clampView(x))
  const yout = toView(clampView(y))
  const lab = (p: Vec2, text: string, cls: string, dx = 8, dy = -8) => {
    const q = toView(clampView(p))
    return <text className={`mv-lab ${cls}`} x={Math.min(VIEW_PX - 4, Math.max(4, q[0] + dx))} y={Math.min(VIEW_PX - 6, Math.max(14, q[1] + dy))}>{text}</text>
  }
  const n = (v: number) => fmt(v, 2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')
  const vec = (v: Vec2) => `(${n(v[0])}, ${n(v[1])})`
  const row = (r: 0 | 1) => [A[2 * r], A[2 * r + 1]] as const
  const result = `[${n(y[0])}, ${n(y[1])}]`

  return (
    <Widget title="One matrix, three views" id="m02-views">
      {follow && <NbSync nb={follow.nb} name={follow.name} onMatrix={setA} />}
      <div className="m02-top">
        <div className="m02-entries m02-e2" role="group" aria-label="Matrix entries">
          {NAMES.map((nm, i) => (
            <Entry key={nm} name={nm} value={A[i]} onCommit={(v) => setA((m) => m.map((e, k) => (k === i ? Math.max(-8, Math.min(8, v)) : e)) as unknown as Mat2)} />
          ))}
        </div>
        <Select label="Preset" value={preset} options={[...(preset === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []), ...PRESETS.map((p) => ({ value: p.value, label: p.label }))]} onChange={(v) => {
          const p = PRESETS.find((q) => q.value === v)
          if (p) setA(p.m)
        }} />
        <Select label="Reading" value={mode} options={[{ value: 'columns', label: 'By columns: walk along the landing arrows' }, { value: 'rows', label: 'By rows: one measurement per output' }]} onChange={(v) => setMode(viewMode(v))} />
      </div>
      <div className="m02-top">
        <Slider label="x1" min={-4} max={4} step={0.5} value={x[0]} onChange={(v) => setX([v, x[1]])} />
        <Slider label="x2" min={-4} max={4} step={0.5} value={x[1]} onChange={(v) => setX([x[0], v])} />
      </div>
      <svg
        ref={svgRef}
        className="m02-svg mv-svg"
        viewBox={`0 0 ${VIEW_PX} ${VIEW_PX}`}
        role="img"
        aria-label={`The plane from -${VIEW} to ${VIEW}. The grid is carried by the matrix. The input point x = ${vec(x)} lands at A x = ${vec(y)}. In the column reading you walk ${n(x[0])} times a1 = ${vec(a1)}, then ${n(x[1])} times a2 = ${vec(a2)}.`}
      >
        <defs>
          <clipPath id={`${uid}clip`}><rect x={0} y={0} width={VIEW_PX} height={VIEW_PX} /></clipPath>
          <marker id={`${uid}ma`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path className="mv-ah-a" d="M0,0 L10,5 L0,10 z" /></marker>
          <marker id={`${uid}mb`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path className="mv-ah-b" d="M0,0 L10,5 L0,10 z" /></marker>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          {ORIG.map((l, i) => <line key={`o${i}`} {...seg([l.x1, l.y1], [l.x2, l.y2])} className={l.axis ? 'm02-axis' : 'm02-grid'} />)}
          {gridLines(A, 10).filter((l) => !l.axis).map((l, i) => <line key={`t${i}`} {...seg([l.x1, l.y1], [l.x2, l.y2])} className="m02-tgrid" />)}
          <polygon className="m02-ghost" points={mvPolyPoints(F_SHAPE)} />
          <polygon className="m02-sq" points={mvPolyPoints(mapPoly(A, UNIT_SQUARE))} />
          <polygon className="m02-shape" points={mvPolyPoints(mapPoly(A, F_SHAPE))} />
          <line {...seg(x, y)} className="mv-moves" />
          {mode === 'columns' ? (
            <>
              <line {...seg(origin, p1)} className="mv-walk-a" markerEnd={`url(#${uid}ma)`} />
              <line {...seg(p1, y)} className="mv-walk-b" markerEnd={`url(#${uid}mb)`} />
            </>
          ) : (
            <>
              <line {...seg(y, [y[0], 0])} className="mv-guide" />
              <line {...seg(y, [0, y[1]])} className="mv-guide" />
            </>
          )}
          <line {...seg(origin, a1)} className="mv-arrow-a" />
          <line {...seg(origin, a2)} className="mv-arrow-b" />
          <circle className="mv-dot-d" cx={xin[0]} cy={xin[1]} r={5} />
          <circle className="mv-dot-c" cx={yout[0]} cy={yout[1]} r={6} />
        </g>
        {lab(x, 'x', 'mv-lab-d')}
        {lab(y, 'Ax', 'mv-lab-c')}
        {lab(a1, 'a1', 'mv-lab-a', 10, 16)}
        {lab(a2, 'a2', 'mv-lab-b', 10, 16)}
        {handle(0, a1)}
        {handle(1, a2)}
      </svg>
      <div className="mv-panels">
        <pre className="mv-code" aria-label="The same matrix as NumPy code">
{`A = np.array([[${n(A[0])}, ${n(A[1])}],
              [${n(A[2])}, ${n(A[3])}]])
x = np.array([${n(x[0])}, ${n(x[1])}])
A @ x           # -> ${result}`}
        </pre>
        <Readout live>
          <div className="m02-pre">
            {mode === 'columns' ? (
              <>
                <span className="sym-c">Ax</span> = <span className="sym-d">x1</span> <span className="sym-a">a1</span> + <span className="sym-d">x2</span> <span className="sym-b">a2</span>{'\n'}
                {'   = '}<span className="sym-d">{n(x[0])}</span> <span className="sym-a">{vec(a1)}</span> + <span className="sym-d">{n(x[1])}</span> <span className="sym-b">{vec(a2)}</span>{'\n'}
                {'   = '}<span className="sym-c">{vec(y)}</span>
              </>
            ) : (
              <>
                {'row 1 paired with x: '}{n(row(0)[0])}·{n(x[0])} + {n(row(0)[1])}·{n(x[1])} = <span className="sym-c">{n(y[0])}</span>{'\n'}
                {'row 2 paired with x: '}{n(row(1)[0])}·{n(x[0])} + {n(row(1)[1])}·{n(x[1])} = <span className="sym-c">{n(y[1])}</span>
              </>
            )}
          </div>
        </Readout>
      </div>
    </Widget>
  )
}
