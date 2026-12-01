import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent, KeyboardEvent } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../components'
import { SKUS, angleBetween, angleDeg, cosine, decide, makeGallery, pathPoint, topK } from './retrieval'

const C = 210
const S = 150
const GROUP_CLS: Record<string, string> = { cola: 's-heat', juice: 's-ok', chips: 's-box', home: 's-mute', tea: 's-waste' }
const sx = (x: number) => C + x * S
const sy = (y: number) => C - y * S

export default function RetrievalDemo() {
  const gallery = useMemo(() => makeGallery(), [])
  const [q, setQ] = useState(pathPoint(0))
  const [pathT, setPathT] = useState(0)
  const [k, setK] = useState(5)
  const [tau, setTau] = useState(0.95)
  const [margin, setMargin] = useState(0.01)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)

  const anim = useSweep({
    from: 0,
    to: 1,
    steps: 40,
    value: pathT,
    setValue: (v) => {
      setPathT(v)
      setQ(pathPoint(v))
    },
  })

  const move = (e: RPointerEvent<SVGSVGElement>) => {
    const sv = svgRef.current
    const m = sv?.getScreenCTM()
    if (!sv || !m) return
    const pt = sv.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(m.inverse())
    let x = (p.x - C) / S
    let y = (C - p.y) / S
    const r = Math.hypot(x, y)
    if (r > 1.05) {
      x *= 1.05 / r
      y *= 1.05 / r
    }
    setQ({ x, y })
  }
  const setPolar = (angle: number, radius: number) => {
    anim.pause()
    setQ({ x: radius * Math.cos((angle * Math.PI) / 180), y: radius * Math.sin((angle * Math.PI) / 180) })
  }
  const qa = angleDeg(q)
  const qr = Math.hypot(q.x, q.y)
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const d = e.key === 'ArrowLeft' ? 2 : e.key === 'ArrowRight' ? -2 : 0
    const dr = e.key === 'ArrowUp' ? 0.03 : e.key === 'ArrowDown' ? -0.03 : 0
    if (!d && !dr) return
    e.preventDefault()
    setPolar(qa + d, Math.min(1.05, Math.max(0.05, qr + dr)))
  }

  const nn = topK(q, gallery, k)
  const dec = decide(q, gallery, k, tau, margin)
  const nnSet = new Set(nn.map((n) => n.index))
  const top = nn[0]
  const arc = (() => {
    const a0 = (qa * Math.PI) / 180
    const a1 = (angleDeg(gallery[top.index]) * Math.PI) / 180
    const R = 40
    let d = a1 - a0
    while (d > Math.PI) d -= 2 * Math.PI
    while (d < -Math.PI) d += 2 * Math.PI
    const p0 = [C + R * Math.cos(a0), C - R * Math.sin(a0)]
    const p1 = [C + R * Math.cos(a0 + d), C - R * Math.sin(a0 + d)]
    return `M${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${R},${R} 0 0 ${d > 0 ? 0 : 1} ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`
  })()
  const verdictText = dec.verdict === 'sku' ? SKUS[dec.winner].name : dec.verdict === 'unknown' ? 'UNKNOWN' : `AMBIGUOUS: ${SKUS[dec.winner].name} or ${SKUS[dec.secondSku].name}`

  return (
    <Widget title="Embedding retrieval demo" id="retrieval-demo">
      <Controls anim={anim} label="Query path controls">
        <Slider label="Top k" min={1} max={9} step={1} value={k} onChange={setK} />
        <Slider label="Unknown threshold tau" min={0.5} max={1} step={0.005} value={tau} onChange={setTau} />
        <Slider label="Margin" min={0} max={0.1} step={0.005} value={margin} onChange={setMargin} />
        <Slider label="Query angle" min={-180} max={180} step={1} value={Math.round(qa)} onChange={(v) => setPolar(v, qr)} unit="deg" />
        <Slider label="Query length" min={0.1} max={1.05} step={0.01} value={Math.round(qr * 100) / 100} onChange={(v) => setPolar(qa, v)} />
      </Controls>
      <svg
        ref={svgRef}
        className="drag"
        viewBox="0 0 420 420"
        role="img"
        tabIndex={0}
        aria-label="Two dimensional projection of the product gallery. Drag the query point, or use the arrow keys. Cosine similarity depends only on the angle from the origin."
        onPointerDown={(e) => {
          anim.pause()
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={(e) => dragging.current && move(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={onKey}
      >
        <rect className="s-panel" x={0} y={0} width={420} height={420} />
        <circle className="s-grid" cx={C} cy={C} r={S} />
        <circle className="s-grid" cx={C} cy={C} r={S / 2} />
        <line className="s-grid" x1={C - S - 10} y1={C} x2={C + S + 10} y2={C} />
        <line className="s-grid" x1={C} y1={C - S - 10} x2={C} y2={C + S + 10} />
        <text className="t t-s" x={sx(0.62) } y={sy(-0.55)}>empty sector</text>
        {SKUS.map((s, i) => (
          <text key={s.id} className="t t-s mid" x={sx(1.2 * Math.cos((s.angle * Math.PI) / 180)) } y={sy(1.2 * Math.sin((s.angle * Math.PI) / 180)) + (i % 2 ? 10 : 0) } textAnchor="middle" style={{ fontSize: 10 }}>
            {s.name}
          </text>
        ))}
        {nn.map((n) => (
          <line key={n.index} className="s-line" x1={C} y1={C} x2={sx(gallery[n.index].x)} y2={sy(gallery[n.index].y)} />
        ))}
        <line className="s-lineacc" x1={C} y1={C} x2={sx(q.x)} y2={sy(q.y)} />
        <path d={arc} fill="none" stroke="var(--accent)" strokeWidth={1.6} />
        {gallery.map((g, i) => (
          <circle key={i} className={GROUP_CLS[SKUS[g.sku].group]} cx={sx(g.x)} cy={sy(g.y)} r={nnSet.has(i) ? 5.5 : 3.6} />
        ))}
        <circle className="s-accf handle" cx={sx(q.x)} cy={sy(q.y)} r={11} />
        <text className="t t-b" x={sx(q.x) + 11} y={sy(q.y) - 9}>q</text>
      </svg>
      <div className="sh-legend">
        <span><i className="h" />cola</span>
        <span><i className="o" />juice</span>
        <span><i />chips</span>
        <span>other grey: soap, tea</span>
        <span>rays: origin to the top-k neighbours; arc: angle from q to the best match</span>
      </div>
      <Readout live>
        <div>
          q = ({q.x.toFixed(2)}, {q.y.toFixed(2)}), angle {qa.toFixed(1)} deg, |q| = {qr.toFixed(2)} (the length does not change the cosine)
        </div>
        <table>
          <tbody>
            {nn.map((n, i) => (
              <tr key={n.index}>
                <td>#{i + 1}</td>
                <td>{SKUS[n.sku].name}</td>
                <td>cos {n.cos.toFixed(3)}</td>
                <td>{n.angle.toFixed(1)} deg</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div>
          votes: {SKUS.map((s, i) => (dec.votes[i] > 0 ? `${s.name} ${dec.votes[i].toFixed(2)}` : null)).filter(Boolean).join(', ')}
        </div>
        <div>
          best {dec.best.toFixed(3)} vs tau {tau.toFixed(3)}; margin to the best other SKU {dec.margin.toFixed(3)} vs {margin.toFixed(3)} (cos {cosine(q, gallery[top.index]).toFixed(3)}, angle {angleBetween(q, gallery[top.index]).toFixed(1)} deg)
        </div>
        <div>
          decision: <span className={dec.verdict === 'sku' ? 'tag-ok' : 'hot'}>{verdictText}</span> ({dec.reason})
        </div>
      </Readout>
    </Widget>
  )
}
