import { useId } from 'react'

export type SliderProps = {
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  /** Format the shown value; default: fixed to the precision of `step`. */
  format?: (v: number) => string
  unit?: string
  /** Grey the slider out when it has no effect in the current mode. */
  disabled?: boolean
}

const decimals = (step: number) => (String(step).split('.')[1] ?? '').length

/** Labelled range input with a mono readout of the current value. */
export function Slider({ label, min, max, step, value, onChange, format, unit, disabled }: SliderProps) {
  const id = useId()
  const text = (format ? format(value) : value.toFixed(decimals(step))) + (unit ? ` ${unit}` : '')
  return (
    <div className="inp inp-slider">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="val" aria-hidden="true">
        {text}
      </span>
    </div>
  )
}

/** Labelled checkbox. */
export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId()
  return (
    <div className="inp">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>{label}</label>
    </div>
  )
}

/** Labelled select. */
export function Select<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[] | readonly T[]
  onChange: (v: T) => void
}) {
  const id = useId()
  const opts = (options as readonly (T | { value: T; label: string })[]).map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }))
  return (
    <div className="inp">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange((typeof value === 'number' ? Number(e.target.value) : e.target.value) as T)}>
        {opts.map((o) => (
          <option key={String(o.value)} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
