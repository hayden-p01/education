import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Controls, Fig, Readout, Select, Slider, svg, useAnimation } from '../../../components'
import { GH, GW, grow, makeScene, maskIoU, targetInstance, type Pt } from './m06Logic'
import './m67.css'

const C = 12
type View = 'semantic' | 'instance' | 'panoptic'

const cellClass = (view: View, id: number): string => {
  if (view === 'semantic') return id === 0 ? 'cl-t' : id === 1 ? 'cl-p' : 'cl-a'
  if (view === 'instance') return id <= 1 ? 'cl-t' : id === 2 ? 'cl-a' : 'cl-b'
  return id === 0 ? 'cl-t' : id === 1 ? 'cl-p' : id === 2 ? 'cl-a' : 'cl-b'
}

export function PromptToMaskSandbox() {
  const scene = useMemo(() => makeScene(), [])
  const svgRef = useRef<SVGSVGElement>(null)
  const [pts, setPts] = useState<Pt[]>([{ u: 14, v: 18, pos: true }])
  const [kind, setKind] = useState<'pos' | 'neg'>('pos')
  const [view, setView] = useState<View>('semantic')
  const [tol, setTol] = useState(0.12)
  const [cur, setCur] = useState({ u: 24, v: 18 })
  const [showCursor, setShowCursor] = useState(false)

  const g = useMemo(() => grow(scene, pts, tol), [scene, pts, tol])
  const target = targetInstance(scene, pts)

  const anim = useAnimation({
    steps: Math.max(1, g.maxLayer),
    intervalMs: 160,
    autoplay: false,
    onFrame: (t) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      for (let v = 0; v < GH; v++)
        for (let u = 0; u < GW; u++) {
          const i = v * GW + u
          svg.S(sv, 'rect', cellClass(view, scene.inst[i]), { x: u * C, y: v * C, width: C + 0.5, height: C + 0.5 })
        }
      // instance borders between different things (and between stuff and things in panoptic view)
      if (view !== 'semantic') {
        for (let v = 0; v < GH; v++)
          for (let u = 0; u < GW; u++) {
            const a = scene.inst[v * GW + u]
            if (u + 1 < GW) {
              const b = scene.inst[v * GW + u + 1]
              if (a !== b && (a >= 2 || b >= 2 || view === 'panoptic')) svg.L(sv, 'cl-edge', (u + 1) * C, v * C, (u + 1) * C, (v + 1) * C)
            }
            if (v + 1 < GH) {
              const b = scene.inst[(v + 1) * GW + u]
              if (a !== b && (a >= 2 || b >= 2 || view === 'panoptic')) svg.L(sv, 'cl-edge', u * C, (v + 1) * C, (u + 1) * C, (v + 1) * C)
            }
          }
      }
      // labels
      const labels: [number, number, string][] =
        view === 'semantic'
          ? [[14.5, 18, 'apple'], [31, 17, 'apple'], [24, 31.5, 'plate'], [5, 6, 'table']]
          : view === 'instance'
            ? [[14.5, 18, 'inst 1'], [31, 17, 'inst 2']]
            : [[14.5, 18, 'apple #1'], [31, 17, 'apple #2'], [24, 31.5, 'plate (stuff)'], [5, 6, 'table (stuff)']]
      for (const [lu, lv, s] of labels) svg.S(sv, 'text', 'lbl', { x: lu * C, y: lv * C + 4 }, s)
      // mask and frontier
      for (let i = 0; i < g.layer.length; i++) {
        const l = g.layer[i]
        if (l < 0 || l > t) continue
        svg.S(sv, 'rect', l === t && t > 0 ? 'cl-front' : 'cl-mask', { x: (i % GW) * C, y: Math.floor(i / GW) * C, width: C + 0.5, height: C + 0.5 })
      }
      // prompt points
      for (const p of pts) {
        const cx = (p.u + 0.5) * C
        const cy = (p.v + 0.5) * C
        if (p.pos) svg.S(sv, 'circle', 'pt-pos', { cx, cy, r: 6 })
        else svg.S(sv, 'rect', 'pt-neg', { x: cx - 6, y: cy - 6, width: 12, height: 12, rx: 1 })
        svg.S(sv, 'text', 't mid t-on t-b', { x: cx, y: cy + 4 }, p.pos ? '+' : '−')
      }
      if (showCursor) svg.S(sv, 'rect', 'cursor', { x: cur.u * C, y: cur.v * C, width: C, height: C })

      const area = g.layer.reduce((n, l) => n + (l >= 0 && l <= t ? 1 : 0), 0)
      if (!pts.some((p) => p.pos)) return '<b>No positive point yet.</b> Click the image to add one. Negative points alone cannot start a mask.'
      const m = maskIoU(scene, g, t, target)
      const names = ['table', 'plate', 'apple A', 'apple B']
      const verdict = m.iou >= 0.85 ? '<span class="good">good</span>' : m.iou >= 0.6 ? 'partial' : '<span class="bad">leaks or misses</span>'
      return `<b>${view}</b> view · frontier step <b>${t}</b> of ${g.maxLayer} · points: ${pts.filter((p) => p.pos).length} positive, ${pts.filter((p) => !p.pos).length} negative<br>mask area <b>${area}</b> px · ground-truth <b>${names[target]}</b> = ${m.gt} px · intersection ${m.inter} · union ${m.union}<br>IoU = ${m.inter} / ${m.union} = <b>${m.iou.toFixed(3)}</b> ${t === g.maxLayer ? verdict : ''}`
    },
  })

  const { refresh, redraw } = anim
  useEffect(() => refresh(), [pts, tol, refresh])
  useEffect(() => redraw(), [view, cur, showCursor, redraw])

  const addAt = (u: number, v: number) => {
    setPts((ps) => {
      const k = ps.findIndex((p) => p.u === u && p.v === v)
      if (k >= 0) return ps.filter((_, j) => j !== k)
      return [...ps, { u, v, pos: kind === 'pos' }]
    })
  }
  const onPointer = (e: PointerEvent<SVGSVGElement>) => {
    e.preventDefault()
    const r = e.currentTarget.getBoundingClientRect()
    const u = Math.floor(((e.clientX - r.left) / r.width) * GW)
    const v = Math.floor(((e.clientY - r.top) / r.height) * GH)
    if (u < 0 || v < 0 || u >= GW || v >= GH) return
    setCur({ u, v })
    addAt(u, v)
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    if (d[e.key]) {
      e.preventDefault()
      setShowCursor(true)
      setCur((c) => ({ u: Math.min(GW - 1, Math.max(0, c.u + d[e.key][0])), v: Math.min(GH - 1, Math.max(0, c.v + d[e.key][1])) }))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setShowCursor(true)
      addAt(cur.u, cur.v)
    } else if (e.key === 'n' || e.key === 'N') setKind((k) => (k === 'pos' ? 'neg' : 'pos'))
  }

  return (
    <Fig
      ref={anim.ref}
      id="prompt-to-mask"
      controls={
        <Controls anim={anim} label="Frontier controls">
          <div className="btnrow" role="group" aria-label="Point type">
            <button type="button" className={kind === 'pos' ? 'btn on' : 'btn'} aria-pressed={kind === 'pos'} onClick={() => setKind('pos')}>
              + Positive point
            </button>
            <button type="button" className={kind === 'neg' ? 'btn on' : 'btn'} aria-pressed={kind === 'neg'} onClick={() => setKind('neg')}>
              − Negative point
            </button>
            <button type="button" className="btn" onClick={() => setPts((p) => p.slice(0, -1))} disabled={pts.length === 0}>
              Undo
            </button>
            <button type="button" className="btn" onClick={() => setPts([])} disabled={pts.length === 0}>
              Clear
            </button>
          </div>
          <Select label="Labels" value={view} onChange={setView} options={[{ value: 'semantic', label: 'semantic' }, { value: 'instance', label: 'instance' }, { value: 'panoptic', label: 'panoptic' }]} />
          <Slider label="Intensity tolerance" min={0.04} max={0.5} step={0.01} value={tol} onChange={setTol} />
        </Controls>
      }
      readout={<Readout ref={anim.readout} live />}
      caption={
        <>
          <strong>Prompt-to-mask sandbox.</strong> Click (or tap) cells to add points. Green circles are positive, magenta squares are negative; click a point again to remove it. Keyboard: focus the image, use the arrow keys, Enter to place a point and N to switch the point type. The yellow mask is grown by a simple <em>region-growing stand-in</em> that is <strong>not SAM</strong>: it floods outward from positive points over cells of similar intensity, and a cell only joins if its nearest prompt is a positive one. Play steps the frontier (white cells). The labels toggle regroups the same pixels as semantic, instance or panoptic.
        </>
      }
    >
      <div className="fluid">
        <svg
          ref={svgRef}
          className="grid-svg"
          viewBox={`0 0 ${GW * C} ${GH * C}`}
          role="img"
          aria-label="A 48 by 36 cell synthetic scene with a plate and two overlapping apples. Click cells to add positive or negative prompt points and a mask grows from the positive points."
          tabIndex={0}
          onPointerDown={onPointer}
          onKeyDown={onKey}
          onBlur={() => setShowCursor(false)}
        />
      </div>
    </Fig>
  )
}
