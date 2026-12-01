import type { ReactNode } from 'react'
import type { AnimationApi } from './useAnimation'

export type ControlsProps = {
  anim: AnimationApi
  /** accessible name for the button group */
  label?: string
  /** show a Back button (default false; the pipeline and ILP figures only use Step) */
  showBack?: boolean
  /** speed multipliers; renders a select when given, e.g. [1, 2, 4] */
  speeds?: number[]
  /** extra controls (checkboxes, selects) shown after the buttons */
  children?: ReactNode
}

/** Shared control row for every animation: Play/Pause, Step, Back, Reset, speed. */
export function Controls({ anim, label = 'Animation controls', showBack, speeds, children }: ControlsProps) {
  return (
    <div className="anim-ctl">
      <div className="btnrow" role="group" aria-label={label}>
        <button type="button" className={anim.playing ? 'btn on' : 'btn'} onClick={anim.toggle}>
          {anim.playing ? 'Pause' : 'Play'}
        </button>
        {showBack && (
          <button type="button" className="btn" onClick={anim.back} disabled={anim.t <= 0}>
            ← Back
          </button>
        )}
        <button type="button" className="btn" onClick={anim.step}>
          Step →
        </button>
        <button type="button" className="btn" onClick={anim.reset}>
          Reset
        </button>
      </div>
      {speeds && (
        <label>
          Speed{' '}
          <select value={anim.speed} onChange={(e) => anim.setSpeed(Number(e.target.value))}>
            {speeds.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
        </label>
      )}
      {children}
    </div>
  )
}
