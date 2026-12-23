// A wide bar with a marker: tap or drag it, use the arrow keys, or press the step buttons under it.
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'

export function SliderBar({ label, value, max, step, text, less, more, className, onChange, children }: {
  label: string
  value: number
  max: number
  step: number
  /** the value in words */
  text: string
  less: string
  more: string
  className: string
  onChange: (v: number) => void
  children: ReactNode
}) {
  const set = (v: number) => onChange(Math.round(Math.min(max, Math.max(0, v)) / step) * step)
  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (r.width) set(((e.clientX - r.left) / r.width) * max)
  }
  const keys = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
    if (!d) return
    e.preventDefault()
    set(value + d * step * (e.shiftKey ? 5 : 1))
  }
  return (
    <>
      <div
        className={`l02-bar ${className}`}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Number(value.toFixed(1))}
        aria-valuetext={text}
        onKeyDown={keys}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          fromPointer(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture?.(e.pointerId)) fromPointer(e)
        }}
      >
        {children}
        <span className="l02-marker" style={{ left: `${(value / max) * 100}%` }} aria-hidden="true" />
      </div>
      <div className="l02-steps">
        <button type="button" className="btn" aria-label={less} onClick={() => set(value - step)}>
          −
        </button>
        <span className="l02-reading">{text}</span>
        <button type="button" className="btn" aria-label={more} onClick={() => set(value + step)}>
          +
        </button>
      </div>
    </>
  )
}
