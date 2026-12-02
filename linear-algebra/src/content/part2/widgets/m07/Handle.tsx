import { useRef, type RefObject } from 'react'

export type HandleProps = {
  svgRef: RefObject<SVGSVGElement | null>
  cx: number
  cy: number
  label: string
  valueText: string
  tone: 'a' | 'b' | 'c'
  onDrag: (x: number, y: number) => void
  onNudge: (dx: number, dy: number) => void
}

/** A draggable svg handle with keyboard support (arrow keys, Shift for bigger steps). */
export function Handle({ svgRef, cx, cy, label, valueText, tone, onDrag, onNudge }: HandleProps) {
  const active = useRef(false)
  return (
    <g
      className="m07-handle"
      tabIndex={0}
      role="slider"
      aria-label={`${label}: drag or use arrow keys`}
      aria-valuetext={valueText}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        active.current = true
      }}
      onPointerMove={(e) => {
        const svg = svgRef.current
        if (!active.current || !svg) return
        const ctm = svg.getScreenCTM()
        if (!ctm) return
        const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
        onDrag(pt.x, pt.y)
      }}
      onPointerUp={() => (active.current = false)}
      onPointerCancel={() => (active.current = false)}
      onKeyDown={(e) => {
        const s = e.shiftKey ? 20 : 5
        const d: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }
        const v = d[e.key]
        if (!v) return
        e.preventDefault()
        onNudge(v[0], v[1])
      }}
    >
      <circle cx={cx} cy={cy} r={18} className="ring" />
      <circle cx={cx} cy={cy} r={6} className={`dot dot-${tone}`} />
    </g>
  )
}
