import { useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, notebook, useNotebookValue, useSweep, useUid, type Notebook, type PyValue, type Vec2 } from '../../../../components'
import { ArrowDefs } from './svgBits'
import { clampLabel, markerOf } from './svgHelpers'
import { PRESETS, RANGE, VIEW, basisGrid, clampView, coordsIn, fromSvg, rebuild, scaled, snap, toSvg, type Basis } from './twoGridsMath'

type HandleId = 'b1' | 'b2' | 'v'
const f2 = (x: number) => fmt(x, 2)
/** Stand-in notebook so the hooks always run; it never holds any values. */
const NO_NB = notebook({ id: 'm01-two-grids-none', title: 'none', lesson: '/course/01-vectors-and-spaces', steps: [{ id: 'x', title: 'x', code: 'pass' }] })
/** A length-2 numeric array from a notebook run, or null. */
const pair = (v: PyValue | undefined): Vec2 | null => (v && v.kind === 'ndarray' && v.shape.length === 1 && v.shape[0] === 2 && v.data.every((x) => x !== null) ? [v.data[0] as number, v.data[1] as number] : null)
const std = Array.from({ length: 2 * RANGE + 1 }, (_, i) => i - RANGE)

/** `nb`: optional notebook; when it has run and holds length-2 arrays `b1`, `b2` and `v`, the widget follows them. */
export function TwoGrids({ nb }: { nb?: Notebook } = {}) {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef<HandleId | null>(null)
  const [base, setBase] = useState<Basis>(PRESETS[0].basis)
  const [preset, setPreset] = useState('skew')
  const [v, setV] = useState<Vec2>([3, 2])
  const [s, setS] = useState(1)
  const anim = useSweep({ from: 0.5, to: 3, steps: 25, value: s, setValue: setS })

  const nb1 = pair(useNotebookValue(nb ?? NO_NB, 'b1'))
  const nb2 = pair(useNotebookValue(nb ?? NO_NB, 'b2'))
  const nbv = pair(useNotebookValue(nb ?? NO_NB, 'v'))
  const followKey = nb1 && nb2 && nbv ? [...nb1, ...nb2, ...nbv].join(',') : ''
  const [seen, setSeen] = useState('')
  if (followKey && nb1 && nb2 && nbv && followKey !== seen) {
    // adjust state during render when the notebook's values change
    setSeen(followKey)
    setBase({ b1: clampView(nb1), b2: clampView(nb2) })
    setV(clampView(nbv))
    setPreset('custom')
    setS(1)
  }

  const sr = Math.max(0.3, s)
  const B = scaled(base, sr)
  const c = coordsIn(B, v)
  const o = toSvg([0, 0])

  const tipOf = (id: HandleId): Vec2 => (id === 'b1' ? B.b1 : id === 'b2' ? B.b2 : v)
  const move = (id: HandleId, p: Vec2) => {
    const q = clampView([snap(p[0]), snap(p[1])])
    if (id === 'v') setV(q)
    else {
      setBase({ ...base, [id]: [snap(q[0] / sr * 10) / 10, snap(q[1] / sr * 10) / 10] as Vec2 })
      setPreset('custom')
    }
  }
  const onMove = (id: HandleId) => (e: React.PointerEvent) => {
    if (dragging.current !== id || !svgRef.current) return
    const ctm = svgRef.current.getScreenCTM()
    if (!ctm) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    move(id, fromSvg([pt.x, pt.y]))
  }
  const onKey = (id: HandleId) => (e: React.KeyboardEvent) => {
    const d = e.shiftKey ? 0.5 : 0.1
    const delta: Record<string, Vec2> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }
    const step = delta[e.key]
    if (!step) return
    e.preventDefault()
    const cur = tipOf(id)
    move(id, [cur[0] + step[0], cur[1] + step[1]])
  }
  const handle = (id: HandleId, cls: string) => {
    const tip = toSvg(clampView(tipOf(id)))
    return (
      <g
        key={id}
        className="m01-handle"
        tabIndex={0}
        role="slider"
        aria-label={`${id} tip: drag or use arrow keys`}
        aria-valuetext={`${id} = (${f2(tipOf(id)[0])}, ${f2(tipOf(id)[1])})`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          dragging.current = id
        }}
        onPointerMove={onMove(id)}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
        onKeyDown={onKey(id)}
      >
        <circle cx={tip[0]} cy={tip[1]} r={18} className="ring" />
        <circle cx={tip[0]} cy={tip[1]} r={6} className={cls} />
      </g>
    )
  }
  const label = (text: string, p: Vec2, cls: string) => {
    const l = clampLabel([toSvg(p)[0] + 14, toSvg(p)[1] - 12], VIEW)
    return <text className={`m01-lab ${cls}`} x={l[0]} y={l[1]} textAnchor="middle">{text}</text>
  }
  const vs = toSvg(v)
  const corner = toSvg([v[0], 0])
  const path = c ? toSvg([c[0] * B.b1[0], c[0] * B.b1[1]]) : null
  const back = c ? rebuild(B, c) : null
  const lines = [
    `v in the standard basis: (${f2(v[0])}, ${f2(v[1])})`,
    c ? `v in basis b1, b2: (${f2(c[0])}, ${f2(c[1])})` : 'b1 and b2 point the same way, so they are not a basis',
    `b1 = (${f2(B.b1[0])}, ${f2(B.b1[1])})   b2 = (${f2(B.b2[0])}, ${f2(B.b2[1])})   stretch ${f2(sr)}`,
    c && back ? `rebuilt c1 b1 + c2 b2 = (${f2(back[0])}, ${f2(back[1])})` : '',
  ].filter(Boolean)

  return (
    <Widget title="Two grids, one arrow" id="m01-two-grids">
      <Controls anim={anim}>
        <Select
          label="Second basis"
          value={preset}
          options={[...(preset === 'custom' ? [{ value: 'custom', label: 'Custom (dragged)' }] : []), ...PRESETS.map((p) => ({ value: p.value, label: p.label }))]}
          onChange={(val) => {
            const p = PRESETS.find((x) => x.value === val)
            if (p) {
              setBase(p.basis)
              setPreset(val)
            }
          }}
        />
      </Controls>
      <Slider label="Stretch both basis arrows by" min={0.5} max={3} step={0.1} value={s} onChange={setS} />
      <svg ref={svgRef} className="m01-svg" viewBox={`0 0 ${VIEW} ${VIEW}`} role="img" aria-label={lines.join('. ')}>
        <ArrowDefs uid={uid} />
        <clipPath id={`${uid}clip`}><rect x={0} y={0} width={VIEW} height={VIEW} /></clipPath>
        <g clipPath={`url(#${uid}clip)`}>
          {std.map((k) => (
            <g key={k}>
              <line className={k === 0 ? 'm01-axis' : 'm01-grid'} x1={toSvg([k, 0])[0]} y1={0} x2={toSvg([k, 0])[0]} y2={VIEW} />
              <line className={k === 0 ? 'm01-axis' : 'm01-grid'} x1={0} y1={toSvg([0, k])[1]} x2={VIEW} y2={toSvg([0, k])[1]} />
            </g>
          ))}
          {c &&
            basisGrid(B, 12).map((l, i) => {
              const a = toSvg([l.x1, l.y1])
              const b = toSvg([l.x2, l.y2])
              return <line key={i} className={l.family === 1 ? 'm01-bgrid m01-bgrid-1' : 'm01-bgrid m01-bgrid-2'} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            })}
          <polyline className="m01-path-std" points={`${o.join(',')} ${corner.join(',')} ${vs.join(',')}`} />
          {path && <polyline className="m01-path" points={`${o.join(',')} ${path.join(',')} ${vs.join(',')}`} />}
          <line className="m01-arrow m01-arrow-a" x1={o[0]} y1={o[1]} x2={toSvg(B.b1)[0]} y2={toSvg(B.b1)[1]} markerEnd={markerOf(uid, 'a')} />
          <line className="m01-arrow m01-arrow-b" x1={o[0]} y1={o[1]} x2={toSvg(B.b2)[0]} y2={toSvg(B.b2)[1]} markerEnd={markerOf(uid, 'b')} />
          <line className="m01-arrow m01-arrow-r" x1={o[0]} y1={o[1]} x2={vs[0]} y2={vs[1]} markerEnd={markerOf(uid, 'r')} />
        </g>
        {label('b1', B.b1, 'm01-lab-a')}
        {label('b2', B.b2, 'm01-lab-b')}
        {label('v', v, 'm01-lab-r')}
        {handle('b1', 'dot-a')}
        {handle('b2', 'dot-b')}
        {handle('v', 'dot-r')}
      </svg>
      <Readout live>
        <div className="m01-pre">{lines.join('\n')}</div>
      </Readout>
    </Widget>
  )
}
