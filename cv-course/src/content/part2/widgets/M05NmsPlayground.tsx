import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Controls, Fig, Readout, Select, Slider, iou, useAnimation } from '../../../components'
import { SCENE_H, SCENE_W, greedyNms, makeScene, mostOverlapping, type DetBox, type SceneKind } from './m05nms'
import './m45.css'

const TAG_W = 46
const TAG_H = 15

const clampBox = (b: DetBox['box'], dx: number, dy: number): DetBox['box'] => {
  const w = b[2] - b[0]
  const h = b[3] - b[1]
  const x1 = Math.min(SCENE_W - w, Math.max(0, b[0] + dx))
  const y1 = Math.min(SCENE_H - h, Math.max(0, b[1] + dy))
  return [x1, y1, x1 + w, y1 + h]
}
const f2 = (v: number) => v.toFixed(2)

/** Place each score tag at its box's top-left corner, pushing it down until it overlaps no earlier tag. The selected tag is placed first. */
function placeTags(boxes: DetBox[], sel: number | null): Map<number, { x: number; y: number; moved: boolean }> {
  const placed: { x: number; y: number }[] = []
  const out = new Map<number, { x: number; y: number; moved: boolean }>()
  const ordered = boxes.slice().sort((a, b) => (a.id === sel ? -1 : b.id === sel ? 1 : a.id - b.id))
  for (const b of ordered) {
    const x = Math.min(SCENE_W - TAG_W - 1, Math.max(1, b.box[0] + 3))
    const y0 = Math.min(SCENE_H - TAG_H - 1, Math.max(1, b.box[1] + 3))
    let y = y0
    for (let guard = 0; guard < 40; guard++) {
      const hit = placed.find((p) => Math.abs(p.x - x) < TAG_W && Math.abs(p.y - y) < TAG_H + 1)
      if (!hit) break
      y = Math.min(SCENE_H - TAG_H - 1, hit.y + TAG_H + 2)
      if (y >= SCENE_H - TAG_H - 1) break
    }
    placed.push({ x, y })
    out.set(b.id, { x, y, moved: Math.abs(y - y0) > 4 })
  }
  return out
}

export function NmsPlayground() {
  const [kind, setKind] = useState<SceneKind>('spread')
  const [boxes, setBoxes] = useState<DetBox[]>(() => makeScene('spread'))
  const [iouThr, setIouThr] = useState(0.5)
  const [scoreThr, setScoreThr] = useState(0.4)
  const [sel, setSel] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; box: DetBox['box'] } | null>(null)

  const trace = useMemo(() => greedyNms(boxes, iouThr, scoreThr), [boxes, iouThr, scoreThr])
  const nSteps = Math.max(1, trace.steps.length)
  const anim = useAnimation({ steps: nSteps, intervalMs: 1200, onFrame: () => {} })
  const { refresh, pause } = anim
  useEffect(() => refresh(), [kind, iouThr, scoreThr, refresh])
  const t = Math.min(anim.t, trace.steps.length)

  const done = trace.steps.slice(0, t)
  const cur = t > 0 ? trace.steps[t - 1] : null
  const kept = new Set(done.map((s) => s.pick))
  const suppressed = new Set(done.flatMap((s) => s.compared.filter((c) => c.suppressed).map((c) => c.id)))
  const below = new Set(trace.below)
  const byId = new Map(boxes.map((b) => [b.id, b]))

  const move = (id: number, dx: number, dy: number, from?: DetBox['box']) =>
    setBoxes((bs) => bs.map((b) => (b.id === id ? { ...b, box: clampBox(from ?? b.box, dx, dy) } : b)))

  const onDown = (e: PointerEvent<SVGGElement>, b: DetBox) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: b.id, x: e.clientX, y: e.clientY, box: b.box }
    setSel(b.id)
    pause()
  }
  const onMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current
    const el = svgRef.current
    if (!d || !el) return
    const k = SCENE_W / el.getBoundingClientRect().width
    move(d.id, (e.clientX - d.x) * k, (e.clientY - d.y) * k, d.box)
  }
  const onUp = () => {
    drag.current = null
  }
  const onKey = (e: KeyboardEvent<SVGGElement>, b: DetBox) => {
    const step = e.shiftKey ? 16 : 4
    const m: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    const v = m[e.key]
    if (v) {
      e.preventDefault()
      setSel(b.id)
      pause()
      move(b.id, v[0], v[1])
    }
  }

  const order = boxes.slice().sort((a, b) => a.score - b.score)
  const tags = placeTags(boxes, sel)
  const selBox = sel == null ? null : (byId.get(sel) ?? null)
  const selBest = selBox ? mostOverlapping(boxes, selBox.id) : null
  const selOther = selBest ? byId.get(selBest.id)! : null
  const center = (b: DetBox['box']) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]

  const status = (id: number) => (below.has(id) ? 'below' : cur?.pick === id ? 'pick' : kept.has(id) ? 'kept' : suppressed.has(id) ? 'supp' : 'rest')

  return (
    <Fig
      ref={anim.ref}
      wide
      controls={
        <>
          <Controls anim={anim} label="NMS controls" speeds={[1, 2]}>
            <Slider label="IoU threshold τ" min={0.1} max={0.9} step={0.05} value={iouThr} onChange={setIouThr} />
            <Slider label="score threshold" min={0.05} max={0.95} step={0.05} value={scoreThr} onChange={setScoreThr} />
          </Controls>
          <div className="controls">
            <Select
              label="scene"
              value={kind}
              options={[
                { value: 'spread', label: 'three spread-out objects' },
                { value: 'crowded', label: 'two touching objects' },
              ]}
              onChange={(k) => {
                setKind(k)
                setBoxes(makeScene(k))
                setSel(null)
              }}
            />
            <button
              type="button"
              className="btn"
              onClick={() => {
                setBoxes(makeScene(kind))
                setSel(null)
              }}
            >
              Reset boxes
            </button>
          </div>
        </>
      }
      readout={
        <Readout live>
          {t === 0 ? (
            <div>
              {boxes.length} candidate boxes, <b>{trace.order.length}</b> at or above score {f2(scoreThr)}. Press Step: each step takes the best remaining box, keeps it and drops every box whose IoU with it is above τ = {f2(iouThr)}.
            </div>
          ) : (
            <div>
              <b>Step {t} of {trace.steps.length}</b>: keep box {cur!.pick} (score {f2(byId.get(cur!.pick)!.score)}).{' '}
              {cur!.compared.length === 0
                ? 'No boxes left to compare.'
                : cur!.compared
                    .slice()
                    .sort((a, b) => b.iou - a.iou)
                    .slice(0, 6)
                    .map((c) => `box ${c.id}: IoU ${f2(c.iou)} ${c.suppressed ? '> τ, drop' : '<= τ, stays'}`)
                    .join(';  ')}
              {cur!.compared.length > 6 ? ` ... (${cur!.compared.length - 6} more)` : ''}
            </div>
          )}
          {t === trace.steps.length && <div>Done: <b>{trace.keep.length}</b> boxes survive out of {trace.order.length} candidates.</div>}
          <div>
            {selBox && selBest && selOther ? (
              <>
                Selected box {selBox.id} vs box {selOther.id} (its closest neighbour): IoU = <b>{f2(selBest.iou)}</b>
                {selBest.iou > iouThr ? <span className="hot"> above τ</span> : ' below τ'}.
              </>
            ) : (
              'Drag a score tag (or focus it and use the arrow keys) to move a box and watch its IoU change.'
            )}
          </div>
        </Readout>
      }
      caption={
        <>
          <strong>Greedy NMS, one decision per step.</strong> Green boxes are kept, the cyan box is the one being kept now, magenta dashed boxes were
          dropped, and the numbers on the other boxes are their IoU with the current pick. Try the crowded scene: at τ = 0.3 the real neighbour is
          deleted, at τ = 0.7 duplicates survive. Boxes under the score threshold never enter the loop.
        </>
      }
    >
      <svg
        ref={svgRef}
        className="drag"
        viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
        role="img"
        aria-label="A canvas with overlapping candidate detection boxes around three products and a few low score background boxes. Each box has a draggable tag with its score. Greedy non-maximum suppression is shown step by step."
      >
        <rect className="s-panel" x={0} y={0} width={SCENE_W} height={SCENE_H} />
        {order.map((b) => {
          const st = status(b.id)
          const cls = st === 'below' ? 's-pend' : st === 'pick' ? 's-acc flash' : st === 'kept' ? 's-ok' : st === 'supp' ? 's-heat s-dash' : 's-box'
          return (
            <rect
              key={b.id}
              className={cls}
              style={{ fill: st === 'pick' ? 'var(--accent-soft)' : 'none', fillOpacity: 0.45, strokeWidth: st === 'pick' ? 2.6 : st === 'kept' ? 2 : 1.4, opacity: st === 'supp' || st === 'below' ? 0.55 : 1 }}
              x={b.box[0]}
              y={b.box[1]}
              width={b.box[2] - b.box[0]}
              height={b.box[3] - b.box[1]}
            />
          )
        })}
        {cur &&
          cur.compared.map((c) => {
            const b = byId.get(c.id)!
            return (
              <text key={c.id} className="lbl" style={{ fill: c.suppressed ? 'var(--heat)' : 'var(--fg)' }} x={b.box[0] + 6 + (c.id % 5) * 34} y={b.box[3] - 6}>
                {f2(c.iou)}
              </text>
            )
          })}
        {selBox && selOther && (
          <g>
            <line className="s-lineacc s-dash" x1={center(selBox.box)[0]} y1={center(selBox.box)[1]} x2={center(selOther.box)[0]} y2={center(selOther.box)[1]} />
            <text className="lbl t-acc" x={(center(selBox.box)[0] + center(selOther.box)[0]) / 2 + 6} y={(center(selBox.box)[1] + center(selOther.box)[1]) / 2 - 6}>
              IoU {f2(iou(selBox.box, selOther.box))}
            </text>
          </g>
        )}
        {order.map((b) => {
          const st = status(b.id)
          const { x: tx, y: ty, moved } = tags.get(b.id)!
          const active = sel === b.id
          return (
            <g
              key={`tag${b.id}`}
              className="tag-g"
              tabIndex={0}
              role="button"
              aria-label={`Box ${b.id}, score ${f2(b.score)}. Arrow keys move it.`}
              onPointerDown={(e) => onDown(e, b)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={(e) => onKey(e, b)}
              onFocus={() => setSel(b.id)}
            >
              {moved && <line className="s-line" style={{ opacity: 0.6 }} x1={tx + 2} y1={ty} x2={b.box[0]} y2={b.box[1]} />}
              <rect className={active ? 's-accf' : st === 'kept' || st === 'pick' ? 's-ok' : st === 'supp' || st === 'below' ? 's-mute' : 's-box'} x={tx} y={ty} width={TAG_W} height={TAG_H} rx={3} />
              <text className={active ? 'tag-txt on' : 'tag-txt'} x={tx + 5} y={ty + 11}>
                {b.id}:{f2(b.score).slice(1)}
              </text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}
