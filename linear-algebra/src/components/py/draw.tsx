// SVG/HTML drawings of Python values, in the course theme. Colours come from CSS custom properties only.
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { ColorSlot } from './notebook'
import { slotColor } from './slots'
import { fit, placeLabels, planeExtent, project3, ticks, type Label } from './geometry'
import { cellTone, describeAxes, fmtNum, isBoolDtype, maxAbs, shapeLabel, type NdArrayValue, type ScalarValue, type ReprValue } from './values'

/** The name, shape badge and dtype above a drawing. */
export function Head({ name, shape, dtype, note }: { name: string; shape?: number[]; dtype?: string; note?: string }) {
  return (
    <div className="py-head">
      <span className="py-name">{name}</span>
      {shape && <span className="py-shape" title="shape">{shapeLabel(shape)}</span>}
      {dtype && <span className="py-dtype">{dtype}</span>}
      {note && <span className="py-note">{note}</span>}
    </div>
  )
}

function headPoints(x0: number, y0: number, x1: number, y1: number, size = 9): string {
  const dx = x1 - x0, dy = y1 - y0
  const len = Math.hypot(dx, dy)
  if (len < 1e-6) return ''
  const ux = dx / len, uy = dy / len
  const s = Math.min(size, len * 0.6)
  const bx = x1 - ux * s, by = y1 - uy * s
  return `${x1},${y1} ${bx - uy * s * 0.45},${by + ux * s * 0.45} ${bx + uy * s * 0.45},${by - ux * s * 0.45}`
}

function Legend({ items }: { items: { name: string; slot: ColorSlot; text: string }[] }) {
  return (
    <ul className="py-legend">
      {items.map((it) => (
        <li key={it.name}>
          <i style={{ background: slotColor(it.slot) }} />
          <span className="py-name">{it.name}</span> = {it.text}
        </li>
      ))}
    </ul>
  )
}

const W = 320
const H = 300
const C = 160
const HALF = 128

/** 2-D arrows from the origin, in one shared plane. */
export function ArrowPlane({ arrows }: { arrows: { name: string; v: number[]; slot: ColorSlot }[] }) {
  const R = planeExtent(arrows.map((a) => [a.v[0], a.v[1]] as [number, number]))
  const px = (x: number) => C + (x / R) * HALF
  const py = (y: number) => H / 2 - (y / R) * HALF
  const tk = ticks(R)
  return (
    <div className="py-fig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Arrows ${arrows.map((a) => a.name).join(', ')}`} className="py-svg">
        <rect x={C - HALF} y={H / 2 - HALF} width={2 * HALF} height={2 * HALF} className="py-frame" />
        {[...tk, ...tk.map((t) => -t)].map((t) => (
          <g key={t} className="py-gridline">
            <line x1={px(t)} y1={py(-R)} x2={px(t)} y2={py(R)} />
            <line x1={px(-R)} y1={py(t)} x2={px(R)} y2={py(t)} />
          </g>
        ))}
        <line className="py-axis" x1={px(-R)} y1={py(0)} x2={px(R)} y2={py(0)} />
        <line className="py-axis" x1={px(0)} y1={py(-R)} x2={px(0)} y2={py(R)} />
        {tk.map((t) => (
          <g key={t} className="py-tick">
            <text x={px(t)} y={py(0) + 12} textAnchor="middle">{fmtNum(t)}</text>
            <text x={px(0) - 4} y={py(t) + 3} textAnchor="end">{fmtNum(t)}</text>
          </g>
        ))}
        {(() => {
          // With several arrows the legend carries the numbers, so tips show names only.
          const withNums = arrows.length <= 2
          const labels: Label[] = arrows.map((a) => {
            const tx = px(a.v[0]), ty = py(a.v[1])
            const anchor = tx > 200 ? 'end' : tx < 120 ? 'start' : 'middle'
            return { x: tx + (anchor === 'start' ? 4 : anchor === 'end' ? -4 : 0), y: ty <= H / 2 ? ty - 8 : ty + 16, anchor, text: withNums ? `${a.name} (${fmtNum(a.v[0])}, ${fmtNum(a.v[1])})` : a.name }
          })
          const placed = placeLabels(labels, W, H)
          return arrows.map((a, i) => {
            const tx = px(a.v[0]), ty = py(a.v[1])
            const l = placed[i]
            return (
              <g key={a.name} style={{ color: slotColor(a.slot) }}>
                <line x1={px(0)} y1={py(0)} x2={tx} y2={ty} className="py-arrow" />
                <polygon points={headPoints(px(0), py(0), tx, ty)} className="py-head-poly" />
                <text x={l.x} y={l.y} textAnchor={l.anchor} className="py-tiptext">{l.text}</text>
              </g>
            )
          })
        })()}
      </svg>
      <Legend items={arrows.map((a) => ({ name: a.name, slot: a.slot, text: `[${a.v.map(fmtNum).join(', ')}]` }))} />
    </div>
  )
}

/** 3-D arrows in a simple oblique sketch. */
export function Arrow3Plane({ arrows }: { arrows: { name: string; v: number[]; slot: ColorSlot }[] }) {
  const R = planeExtent(arrows.map((a) => [Math.max(Math.abs(a.v[0]), Math.abs(a.v[1])), Math.abs(a.v[2])] as [number, number]))
  const axes: [string, [number, number, number]][] = [['x', [R, 0, 0]], ['y', [0, R, 0]], ['z', [0, 0, R]]]
  const all: [number, number][] = [
    ...axes.flatMap(([, p]) => [project3(p), project3(p.map((c) => -c) as [number, number, number])]),
    ...arrows.map((a) => project3(a.v as [number, number, number])),
  ]
  const f = fit(all, W, 260, 34)
  const P = (p: [number, number, number]): [number, number] => {
    const [x, y] = project3(p)
    return [f.ox + f.s * x, f.oy + f.s * y]
  }
  const O = P([0, 0, 0])
  return (
    <div className="py-fig">
      <svg viewBox={`0 0 ${W} 260`} role="img" aria-label={`3-D arrows ${arrows.map((a) => a.name).join(', ')}`} className="py-svg">
        {axes.map(([n, p]) => {
          const a = P(p)
          const b = P(p.map((c) => -c) as [number, number, number])
          return (
            <g key={n}>
              <line className="py-axis" x1={b[0]} y1={b[1]} x2={a[0]} y2={a[1]} />
              <text className="py-axislabel" x={a[0] + 6} y={a[1] + 4}>{n}</text>
            </g>
          )
        })}
        {(() => {
          const tips = arrows.map((a) => P(a.v as [number, number, number]))
          const placed = placeLabels(tips.map((t, i): Label => { const anchor = t[0] > 220 ? 'end' : 'start'; return { x: t[0] + (anchor === 'start' ? 6 : -6), y: t[1] - 6, anchor, text: arrows[i].name } }), W, 260)
          return arrows.map((a, i) => {
            const v = a.v as [number, number, number]
            const t = tips[i]
            const foot = P([v[0], v[1], 0])
            return (
              <g key={a.name} style={{ color: slotColor(a.slot) }}>
                <line x1={foot[0]} y1={foot[1]} x2={t[0]} y2={t[1]} className="py-drop" />
                <line x1={O[0]} y1={O[1]} x2={t[0]} y2={t[1]} className="py-arrow" />
                <polygon points={headPoints(O[0], O[1], t[0], t[1])} className="py-head-poly" />
                <text x={placed[i].x} y={placed[i].y} textAnchor={placed[i].anchor} className="py-tiptext">{a.name}</text>
              </g>
            )
          })
        })()}
      </svg>
      <Legend items={arrows.map((a) => ({ name: a.name, slot: a.slot, text: `[${a.v.map(fmtNum).join(', ')}]` }))} />
    </div>
  )
}

const toneStyle = (x: number | null, scale: number): { className: string; style: CSSProperties } => {
  const { tone, t } = cellTone(x, scale)
  return { className: `py-cell ${tone}`, style: { '--t': t } as CSSProperties }
}

/** 1-D strip of cells. */
export function VectorStrip({ v }: { v: NdArrayValue }) {
  const SHOW = 16
  const bool = isBoolDtype(v.dtype)
  const xs = v.data.slice(0, SHOW)
  const scale = maxAbs(v.data)
  return (
    <div className="py-scroll">
      <div className="py-strip">
        {xs.map((x, i) => {
          const t = toneStyle(bool ? null : x, scale)
          return (
          <div key={i} className="py-strip-col">
            <div className={`${t.className} ${bool ? (x ? 'yes' : 'no') : ''}`} style={t.style}>{bool ? (x ? '✓' : '✗') : fmtNum(x)}</div>
            <div className="py-idx">{i}</div>
          </div>
          )
        })}
        {v.size > SHOW && <div className="py-more">… {v.size} in all</div>}
      </div>
    </div>
  )
}

/** 2-D matrix as coloured numbers; large ones as a heatmap. */
export function GridView({ v, heatmap }: { v: NdArrayValue; heatmap?: boolean }) {
  const [R, Cn] = v.dataShape
  const bool = isBoolDtype(v.dtype)
  const scale = maxAbs(v.data)
  const strided = v.dataShape[0] !== v.shape[0] || v.dataShape[1] !== v.shape[1]
  if (heatmap || strided || R > 12 || Cn > 12) {
    return (
      <div className="py-fig">
        <svg viewBox={`0 0 ${Cn} ${R}`} className="py-heat" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Heatmap ${shapeLabel(v.shape)}`}>
          {v.data.map((x, i) => {
            const t = toneStyle(bool ? (x ? 1 : null) : x, scale)
            return <rect key={i} x={i % Cn} y={Math.floor(i / Cn)} width={1.02} height={1.02} className={t.className} style={t.style} />
          })}
        </svg>
        {strided && <div className="py-note">Showing a {R} × {Cn} sample of the {v.shape[0]} × {v.shape[1]} array. Blue-green is positive, pink is negative.</div>}
      </div>
    )
  }
  return (
    <div className="py-scroll">
      <table className="py-grid">
        <thead>
          <tr>
            <th />
            {Array.from({ length: Cn }, (_, j) => <th key={j}>{j}</th>)}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: R }, (_, i) => (
            <tr key={i}>
              <th>{i}</th>
              {Array.from({ length: Cn }, (_, j) => {
                const x = v.data[i * Cn + j]
                const t = toneStyle(bool ? null : x, scale)
                return <td key={j} className={`${t.className} ${bool ? (x ? 'yes' : 'no') : ''}`} style={t.style}>{bool ? (x ? '✓' : '✗') : fmtNum(x)}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A 2x2 matrix as the unit square and grid it turns into, with the two column arrows. */
export function WarpPlane({ v }: { v: NdArrayValue }) {
  const [a, b, c, d] = v.data.map((x) => x ?? 0)
  // Columns are (a, c) and (b, d).
  const c1: [number, number] = [a, c]
  const c2: [number, number] = [b, d]
  const R = planeExtent([c1, c2, [a + b, c + d], [1, 0], [0, 1]], 1.25)
  const px = (x: number) => C + (x / R) * HALF
  const py = (y: number) => H / 2 - (y / R) * HALF
  const map = (x: number, y: number): [number, number] => [px(a * x + b * y), py(c * x + d * y)]
  const N = 8
  const lines: ReactNode[] = []
  for (let i = -N; i <= N; i++) {
    const p = map(i, -N), q = map(i, N), r = map(-N, i), s = map(N, i)
    lines.push(<line key={`v${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />, <line key={`h${i}`} x1={r[0]} y1={r[1]} x2={s[0]} y2={s[1]} />)
  }
  const O = map(0, 0), E1 = map(1, 0), E2 = map(0, 1), E12 = map(1, 1)
  const clip = `py-clip-${Math.abs(Math.round((a * 7 + b * 13 + c * 17 + d * 19) * 1000))}`
  return (
    <div className="py-fig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The grid after the matrix acts, with its two columns" className="py-svg">
        <defs>
          <clipPath id={clip}><rect x={C - HALF} y={H / 2 - HALF} width={2 * HALF} height={2 * HALF} /></clipPath>
        </defs>
        <rect x={C - HALF} y={H / 2 - HALF} width={2 * HALF} height={2 * HALF} className="py-frame" />
        <g clipPath={`url(#${clip})`}>
          <g className="py-gridline">{lines}</g>
          <polygon points={[O, E1, E12, E2].map((p) => p.join(',')).join(' ')} className="py-unit" />
        </g>
        <line className="py-axis" x1={px(-R)} y1={py(0)} x2={px(R)} y2={py(0)} />
        <line className="py-axis" x1={px(0)} y1={py(-R)} x2={px(0)} y2={py(R)} />
        {(() => {
          const cols = [{ p: E1, slot: 'a' as ColorSlot, n: `e₁ → (${fmtNum(a)}, ${fmtNum(c)})` }, { p: E2, slot: 'b' as ColorSlot, n: `e₂ → (${fmtNum(b)}, ${fmtNum(d)})` }]
          const placed = placeLabels(cols.map(({ p, n }): Label => { const anchor = p[0] > 200 ? 'end' : p[0] < 120 ? 'start' : 'middle'; return { x: p[0] + (anchor === 'start' ? 4 : anchor === 'end' ? -4 : 0), y: p[1] <= H / 2 ? p[1] - 8 : p[1] + 16, anchor, text: n } }), W, H)
          return cols.map(({ p, slot, n }, i) => (
            <g key={n} style={{ color: slotColor(slot) }}>
              <line x1={O[0]} y1={O[1]} x2={p[0]} y2={p[1]} className="py-arrow" />
              <polygon points={headPoints(O[0], O[1], p[0], p[1])} className="py-head-poly" />
              <text x={placed[i].x} y={placed[i].y} textAnchor={placed[i].anchor} className="py-tiptext">{n}</text>
            </g>
          ))
        })()}
      </svg>
      <div className="py-note">The unit square and the grid after the matrix acts. Each column is where a basis arrow lands.</div>
    </div>
  )
}

/** (H, W) or (H, W, 3|4) pixels on a canvas, nearest-neighbour. */
export function ImageView({ v }: { v: NdArrayValue }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [h, w] = v.dataShape
  const ch = v.dataShape.length === 3 ? v.dataShape[2] : 1
  const max = v.dtype === 'uint8' || v.data.some((x) => (x ?? 0) > 1) ? 255 : 1
  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const img = ctx.createImageData(w, h)
    for (let i = 0; i < w * h; i++) {
      const px = (k: number) => Math.max(0, Math.min(255, Math.round(((v.data[i * ch + k] ?? 0) / max) * 255)))
      const r = px(0)
      img.data[i * 4] = r
      img.data[i * 4 + 1] = ch >= 3 ? px(1) : r
      img.data[i * 4 + 2] = ch >= 3 ? px(2) : r
      img.data[i * 4 + 3] = ch === 4 ? px(3) : 255
    }
    ctx.putImageData(img, 0, 0)
  }, [v, w, h, ch, max])
  const scale = Math.max(1, Math.min(24, Math.floor(240 / Math.max(w, 1))))
  const sampled = h !== v.shape[0] || w !== v.shape[1]
  return (
    <div className="py-fig">
      <canvas ref={ref} width={w} height={h} className="py-image" style={{ width: w * scale, maxWidth: '100%', aspectRatio: `${w} / ${h}` }} role="img" aria-label={`Image ${shapeLabel(v.shape)}`} />
      {sampled && <div className="py-note">Downsampled for display.</div>}
    </div>
  )
}

/** Any other N-D array: shape, axes and a few values. */
export function NdSummary({ v }: { v: NdArrayValue }) {
  const shown = v.data.slice(0, 8).map(fmtNum).join(', ')
  return (
    <div className="py-nd">
      <div>{describeAxes(v.shape)}</div>
      <div className="py-muted">first values: {shown}{v.size > 8 ? ', …' : ''} ({v.size} in all)</div>
    </div>
  )
}

export function ScalarChip({ name, v }: { name: string; v: ScalarValue }) {
  const text = typeof v.value === 'boolean' ? (v.value ? '✓ True' : '✗ False') : typeof v.value === 'string' ? JSON.stringify(v.value) : fmtNum(v.value as number | null)
  return (
    <div className="py-chip">
      <span className="py-name">{name}</span> = <span className="py-chipval">{text}</span>
      <span className="py-dtype">{v.dtype ?? v.type}</span>
    </div>
  )
}

export function ReprChip({ name, v }: { name: string; v: ReprValue }) {
  return (
    <div className="py-chip">
      <span className="py-name">{name}</span> = <code className="py-chipval">{v.text}</code>
      <span className="py-dtype">{v.type}{v.len != null ? ` · len ${v.len}` : ''}</span>
    </div>
  )
}
