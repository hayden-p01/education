import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import { Controls, Readout, Select, Slider, Widget, applyH, clamp, useSweep } from '../../../components'
import type { Vec2 } from '../../../components'
import { BAY_H, BAY_W, IMG_H, IMG_W, ROWS, ROW_PITCH, SLOTS, SLOT_W, imageCorners, makeProducts, mmToImage, rectify, truthHomography } from './rectifier'

const Himg = mmToImage(truthHomography())
const TRUE = imageCorners(Himg)
const PRODUCTS = makeProducts()
const SC = 0.45
const OX = 50
const OY = IMG_H + 24
const rx = (mm: number) => OX + mm * SC
const ry = (mm: number) => OY + mm * SC
const NAMES = ['top-left', 'top-right', 'bottom-right', 'bottom-left']
const poly = (pts: Vec2[], f: (p: Vec2) => Vec2) => pts.map((p) => f(p).map((v) => v.toFixed(1)).join(',')).join(' ')
const quadMm = (p: (typeof PRODUCTS)[number]): Vec2[] => [[p.x1, p.top], [p.x2, p.top], [p.x2, p.bottom], [p.x1, p.bottom]]

export default function RectifierWidget() {
  const [clicked, setClicked] = useState<Vec2[]>(TRUE.map((p) => [...p] as Vec2))
  const [sel, setSel] = useState(1)
  const [pert, setPert] = useState(0)
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef(-1)

  const anim = useSweep({ from: 0, to: 40, steps: 20, value: pert, setValue: setPert })

  // the perturbation moves the selected corner away from the corner the reader clicked, along (0.87, 0.5)
  const eff = useMemo(
    () => clicked.map((c, i) => (i === sel ? ([c[0] + pert * 0.87, c[1] + pert * 0.5] as Vec2) : c)),
    [clicked, sel, pert],
  )
  const res = useMemo(() => rectify(eff, Himg, PRODUCTS), [eff])
  const err = eff.map((c, i) => Math.hypot(c[0] - TRUE[i][0], c[1] - TRUE[i][1]))

  const pos = (e: RPointerEvent<SVGSVGElement>): Vec2 | null => {
    const sv = svgRef.current
    const m = sv?.getScreenCTM()
    if (!sv || !m) return null
    const pt = sv.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(m.inverse())
    return [clamp(p.x, 0, IMG_W), clamp(p.y, 0, IMG_H)]
  }
  const setCorner = (i: number, p: Vec2) => setClicked((c) => c.map((q, k) => (k === i ? p : q)))
  const off = clicked[sel][0] - TRUE[sel][0]
  const offY = clicked[sel][1] - TRUE[sel][1]
  const H = res.H
  const rowsText = Array.from({ length: ROWS }, (_, r) => res.assignments.filter((a) => a.product.row === r))
  const toRect = (p: Vec2): Vec2 => [rx(p[0]), ry(p[1])]
  const toImg = (p: Vec2): Vec2 => applyH(Himg, p)

  return (
    <Widget title="Shelf rectifier" id="shelf-rectifier">
      <Controls anim={anim} label="Corner perturbation controls">
        <Select label="Corner" value={sel} options={NAMES.map((n, i) => ({ value: i, label: n }))} onChange={setSel} />
        <Slider label="Corner dx" min={-40} max={40} step={1} value={Math.round(off)} onChange={(v) => setCorner(sel, [TRUE[sel][0] + v, clicked[sel][1]])} unit="px" />
        <Slider label="Corner dy" min={-40} max={40} step={1} value={Math.round(offY)} onChange={(v) => setCorner(sel, [clicked[sel][0], TRUE[sel][1] + v])} unit="px" />
        <Slider label="Perturb" min={0} max={40} step={2} value={pert} onChange={setPert} unit="px" />
        <button type="button" className="btn" onClick={() => setClicked(TRUE.map((p) => [...p] as Vec2))}>
          Reset corners
        </button>
      </Controls>
      <svg
        ref={svgRef}
        className="drag"
        viewBox={`0 0 ${IMG_W} ${IMG_H + 24 + BAY_H * SC + 16}`}
        role="img"
        aria-label={`Top: a skewed photo of a three row shelf bay with four draggable corners. Bottom: the bay rectified to millimetres on the shelf front. ${res.wrong} of ${PRODUCTS.length} products land in the wrong slot.`}
        onPointerMove={(e) => {
          if (drag.current < 0) return
          const p = pos(e)
          if (p) {
            anim.pause()
            setPert(0)
            setSel(drag.current)
            setCorner(drag.current, p)
          }
        }}
        onPointerUp={() => (drag.current = -1)}
        onPointerCancel={() => (drag.current = -1)}
      >
        <rect className="s-panel" x={0} y={0} width={IMG_W} height={IMG_H} />
        <polygon className="s-pend" points={poly(TRUE, (p) => p)} />
        {PRODUCTS.map((p, i) => (
          <polygon key={i} className="s-box" points={poly(quadMm(p), toImg)} />
        ))}
        <polygon className="s-lineacc" fill="none" points={poly(eff, (p) => p)} />
        {eff.map((c, i) => (
          <circle
            key={i}
            className="s-accf handle"
            cx={c[0]}
            cy={c[1]}
            r={i === sel ? 15 : 13}
            onPointerDown={(e) => {
              drag.current = i
              svgRef.current?.setPointerCapture(e.pointerId)
            }}
          />
        ))}
        {eff.map((c, i) => (
          <text key={i} className="t t-s" x={clamp(c[0] + 12, 4, IMG_W - 60)} y={clamp(c[1] - 10, 12, IMG_H - 4)}>
            {i + 1}
          </text>
        ))}

        <rect className="s-panel" x={0} y={IMG_H + 8} width={IMG_W} height={BAY_H * SC + 32} />
        <rect className="s-pend" x={rx(0)} y={ry(0)} width={BAY_W * SC} height={BAY_H * SC} />
        {Array.from({ length: SLOTS + 1 }, (_, s) => (
          <line key={s} className="s-grid" x1={rx(s * SLOT_W)} y1={ry(0)} x2={rx(s * SLOT_W)} y2={ry(BAY_H)} />
        ))}
        {Array.from({ length: SLOTS }, (_, s) => (
          <text key={s} className="t t-s mid" x={rx(s * SLOT_W + SLOT_W / 2)} y={ry(0) - 4} textAnchor="middle" style={{ fontSize: 9 }}>
            {s}
          </text>
        ))}
        {Array.from({ length: ROWS }, (_, r) => (
          <g key={r}>
            <line className="s-grid" x1={rx(0)} y1={ry(r * ROW_PITCH + 236)} x2={rx(BAY_W)} y2={ry(r * ROW_PITCH + 236)} />
            <text className="t t-s" x={rx(0) - 16} y={ry(r * ROW_PITCH + 236)}>
              r{r}
            </text>
          </g>
        ))}
        {res.assignments.map((a, i) => (
          <g key={i}>
            <polygon className={a.ok ? 's-ok' : 's-heat'} points={poly(a.poly, toRect)} />
            <circle className={a.ok ? 's-okf' : 's-heatf'} cx={toRect(applyH(H, a.foot))[0]} cy={toRect(applyH(H, a.foot))[1]} r={2.2} />
          </g>
        ))}
      </svg>
      <Readout live>
        <div>
          H (image px to shelf mm, scaled so H[2][2] = 1):
          <span className="sh-mat">
            {H.map((r) => r.map((v) => v.toPrecision(4).padStart(10)).join(' ')).join('\n')}
          </span>
        </div>
        <div>corner errors (px): {err.map((e, i) => `${i + 1}: ${e.toFixed(1)}`).join('   ')}</div>
        <div>
          slots: <span className={res.wrong ? 'hot' : 'tag-ok'}>{res.wrong} of {PRODUCTS.length} products in the wrong slot</span> (bay {BAY_W} x {BAY_H} mm, slot {SLOT_W} mm, {ROWS} rows)
        </div>
        {rowsText.map((as, r) => (
          <div key={r}>
            row {r}: {as.map((a, i) => (
              <span key={i} className={a.ok ? undefined : 'hot'}>
                {a.slot}
                {a.ok ? '' : `*(${a.row},${a.product.slot})`}{' '}
              </span>
            ))}
          </div>
        ))}
        <div>* = assigned slot, with (row, true slot) for the wrong ones</div>
      </Readout>
    </Widget>
  )
}
