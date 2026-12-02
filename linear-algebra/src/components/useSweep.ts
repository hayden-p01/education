import { useCallback, useEffect, useRef } from 'react'
import { useAnimation, type AnimationApi } from './useAnimation'

export type UseSweepOptions = {
  from: number
  to: number
  /** Number of intervals; frames 0..steps map linearly onto from..to. */
  steps: number
  /** Current parameter value (state owned by the widget). */
  value: number
  setValue: (v: number) => void
  intervalMs?: number
  /** Default false: a sweep never starts on its own. */
  autoplay?: boolean
  /** Called after each frame (optional extra drawing hook). */
  onFrame?: (t: number, steps: number) => string | void
}

/**
 * Parameter sweep built on useAnimation. Play/Step walk `value` from `from` to `to`; Reset restores the initial value.
 * Moving the slider by hand pauses the sweep. Frame to value mapping happens in onFrame (never during render).
 * Render `<Controls anim={anim}>` with the returned api.
 */
export function useSweep({ from, to, steps, value, setValue, intervalMs = 120, autoplay = false, onFrame }: UseSweepOptions): AnimationApi {
  const initial = useRef(value)
  const written = useRef<number | null>(null) // last value this hook wrote
  const mounted = useRef(false)
  const skip = useRef(false)
  const anim = useAnimation({
    steps,
    intervalMs,
    autoplay,
    hold: 2,
    initial: 0,
    onFrame: (t, n) => {
      if (!mounted.current) mounted.current = true // first draw: keep the widget's initial value
      else if (skip.current) skip.current = false
      else {
        const v = from + ((to - from) * t) / Math.max(1, steps)
        written.current = v
        setValue(v)
      }
      return onFrame?.(t, n)
    },
  })

  // A manual change (value differs from what the sweep wrote) pauses the sweep.
  const { playing, pause } = anim
  useEffect(() => {
    if (playing && written.current !== null && value !== written.current) pause()
  }, [value, playing, pause])

  const baseReset = anim.reset
  const t = anim.t
  const reset = useCallback(() => {
    skip.current = t !== 0 // the frame change to 0 must not overwrite the restored value
    written.current = initial.current
    setValue(initial.current)
    baseReset()
  }, [t, baseReset, setValue])
  return { ...anim, reset }
}
