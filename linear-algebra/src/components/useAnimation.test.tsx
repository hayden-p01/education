import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAnimation } from './useAnimation'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const setup = (steps = 4, extra: Partial<Parameters<typeof useAnimation>[0]> = {}) => {
  const frames: number[] = []
  const hook = renderHook(() => useAnimation({ steps, intervalMs: 100, hold: 1, autoplay: false, onFrame: (t) => void frames.push(t), ...extra }))
  return { hook, frames }
}

describe('useAnimation', () => {
  it('shows the finished frame first and draws it', () => {
    const { hook, frames } = setup()
    expect(hook.result.current.t).toBe(4)
    expect(frames.at(-1)).toBe(4)
  })

  it('reset goes to 0, step advances and wraps, back stops at 0', () => {
    const { hook } = setup()
    act(() => hook.result.current.reset())
    expect(hook.result.current.t).toBe(0)
    act(() => hook.result.current.back())
    expect(hook.result.current.t).toBe(0)
    act(() => hook.result.current.step())
    expect(hook.result.current.t).toBe(1)
    act(() => hook.result.current.goto(4))
    act(() => hook.result.current.step())
    expect(hook.result.current.t).toBe(0)
  })

  it('plays on a timer, holds, loops, and pauses', () => {
    const { hook } = setup()
    act(() => hook.result.current.reset())
    act(() => hook.result.current.play())
    expect(hook.result.current.playing).toBe(true)
    act(() => void vi.advanceTimersByTime(100))
    expect(hook.result.current.t).toBe(1)
    act(() => void vi.advanceTimersByTime(300))
    expect(hook.result.current.t).toBe(4)
    act(() => void vi.advanceTimersByTime(100)) // hold tick: t=5 is clamped to the last frame
    expect(hook.result.current.t).toBe(4)
    act(() => void vi.advanceTimersByTime(100)) // loop
    expect(hook.result.current.t).toBe(0)
    act(() => hook.result.current.pause())
    act(() => void vi.advanceTimersByTime(1000))
    expect(hook.result.current.t).toBe(0)
    expect(hook.result.current.playing).toBe(false)
  })

  it('play at the end restarts from the first frame', () => {
    const { hook } = setup()
    act(() => hook.result.current.play())
    expect(hook.result.current.t).toBe(0)
  })

  it('speed shortens the interval', () => {
    const { hook } = setup()
    act(() => hook.result.current.reset())
    act(() => hook.result.current.setSpeed(2))
    act(() => hook.result.current.play())
    act(() => void vi.advanceTimersByTime(100))
    expect(hook.result.current.t).toBe(2)
  })

  it('writes the returned html to the readout element', () => {
    const el = document.createElement('div')
    const hook = renderHook(() => useAnimation({ steps: 2, autoplay: false, onFrame: (t) => `frame ${t}` }))
    hook.result.current.readout.current = el
    act(() => hook.result.current.redraw())
    expect(el.innerHTML).toBe('frame 2')
  })

  it('stops its timer on unmount', () => {
    const { hook } = setup()
    act(() => hook.result.current.reset())
    act(() => hook.result.current.play())
    hook.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('clamps when steps shrink', () => {
    let steps = 9
    const hook = renderHook(() => useAnimation({ steps, autoplay: false, onFrame: () => {} }))
    expect(hook.result.current.t).toBe(9)
    steps = 8
    hook.rerender()
    expect(hook.result.current.t).toBe(8)
  })
})
