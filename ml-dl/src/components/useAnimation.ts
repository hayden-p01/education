import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { clampFrame, initialFrame, nextTick, playStart, stepBack, stepForward } from './animationLogic'

export type UseAnimationOptions = {
  /** Index of the last frame. Frames run 0..steps. May change between renders (for example a toggle). */
  steps: number
  /**
   * Draw frame `t`. Called after every frame change and after `redraw()`.
   * May return an HTML string (own, trusted markup); it is written into the element attached to `anim.readout`.
   */
  onFrame: (t: number, steps: number) => string | void
  /** Milliseconds per frame at 1x. Default 800. */
  intervalMs?: number
  /** Start playing when at least 30% on screen (never with reduced motion or after a manual pause). Default true. */
  autoplay?: boolean
  /** Extra ticks to rest on the last frame before looping. Default 4. */
  hold?: number
  /** Starting speed multiplier (default 1). */
  initialSpeed?: number
  /** Frame shown first. "end" (default) shows the finished picture. */
  initial?: number | 'end'
}

export type AnimationApi = {
  /** Attach to the outer element (the `<Fig>`); used to detect when it is on screen. */
  ref: RefObject<HTMLElement | null>
  /** Attach to <Readout ref={anim.readout}>: receives the HTML string returned by onFrame. */
  readout: RefObject<HTMLDivElement | null>
  t: number
  steps: number
  playing: boolean
  speed: number
  setSpeed: (s: number) => void
  play: () => void
  pause: () => void
  toggle: () => void
  step: () => void
  back: () => void
  reset: () => void
  goto: (t: number) => void
  /** Redraw the current frame (call after inputs the drawing depends on change). */
  redraw: () => void
  /** Reset after a parameter change: to frame 0 if playing, otherwise to the finished frame. */
  refresh: () => void
}

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useAnimation(opts: UseAnimationOptions): AnimationApi {
  const { steps, intervalMs = 800, autoplay = true, hold = 4, initial, initialSpeed = 1 } = opts
  const ref = useRef<HTMLElement | null>(null)
  const readout = useRef<HTMLDivElement | null>(null)
  const [t, setT] = useState(() => initialFrame(initial, steps))
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed)
  const [redrawTick, setRedrawTick] = useState(0)

  // Latest values for callbacks and timers, without re-subscribing.
  const latest = useRef({ steps, hold, onFrame: opts.onFrame, t, playing })
  useLayoutEffect(() => {
    latest.current = { steps, hold, onFrame: opts.onFrame, t, playing }
  })
  const manualPause = useRef(false)

  // Draw. Layout effect so the SVG matches state before paint.
  useLayoutEffect(() => {
    const frame = clampFrame(t, steps)
    const html = latest.current.onFrame(frame, steps)
    if (typeof html === 'string' && readout.current) readout.current.innerHTML = html
  }, [t, steps, redrawTick])

  // Timer.
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setT((cur) => nextTick(cur, latest.current.steps, latest.current.hold))
    }, Math.max(16, intervalMs / speed))
    return () => window.clearInterval(id)
  }, [playing, intervalMs, speed])

  const play = useCallback(() => {
    manualPause.current = false
    setT((cur) => playStart(cur, latest.current.steps))
    setPlaying(true)
  }, [])
  const pause = useCallback(() => {
    manualPause.current = true
    setPlaying(false)
  }, [])
  const toggle = useCallback(() => (latest.current.playing ? pause() : play()), [pause, play])
  const step = useCallback(() => {
    manualPause.current = true
    setPlaying(false)
    setT((cur) => stepForward(cur, latest.current.steps))
  }, [])
  const back = useCallback(() => {
    manualPause.current = true
    setPlaying(false)
    setT((cur) => stepBack(cur))
  }, [])
  const reset = useCallback(() => {
    manualPause.current = true
    setPlaying(false)
    setT(0)
  }, [])
  const goto = useCallback((n: number) => setT(clampFrame(n, latest.current.steps)), [])
  const redraw = useCallback(() => setRedrawTick((n) => n + 1), [])
  const refresh = useCallback(() => {
    setT(latest.current.playing ? 0 : latest.current.steps)
    setRedrawTick((n) => n + 1)
  }, [])

  // Autoplay only while on screen, and not with reduced motion. Pause when it leaves the screen.
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            if (autoplay && !manualPause.current && !prefersReducedMotion() && !latest.current.playing) {
              setT((cur) => playStart(cur, latest.current.steps))
              setPlaying(true)
            }
          } else {
            setPlaying(false)
          }
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [autoplay])

  return { ref, readout, t: clampFrame(t, steps), steps, playing, speed, setSpeed, play, pause, toggle, step, back, reset, goto, redraw, refresh }
}
