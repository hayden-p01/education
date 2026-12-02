import { describe, expect, it, vi } from 'vitest'
import { ADVANCED_KEY, createAdvancedModeStore } from './advancedMode'

function memory(initial?: string) {
  const m = new Map<string, string>(initial === undefined ? [] : [[ADVANCED_KEY, initial]])
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }
}

describe('advanced mode store', () => {
  it('is off by default', () => {
    expect(createAdvancedModeStore(memory()).get()).toBe(false)
  })
  it('sets and toggles, storing 1 or 0', () => {
    const st = memory()
    const s = createAdvancedModeStore(st)
    s.toggle()
    expect(s.get()).toBe(true)
    expect(st.m.get(ADVANCED_KEY)).toBe('1')
    s.set(false)
    expect(st.m.get(ADVANCED_KEY)).toBe('0')
  })
  it('persists across store instances', () => {
    const st = memory()
    createAdvancedModeStore(st).set(true)
    expect(createAdvancedModeStore(st).get()).toBe(true)
  })
  it('treats corrupt values as off', () => {
    expect(createAdvancedModeStore(memory('yes')).get()).toBe(false)
    expect(createAdvancedModeStore(memory('')).get()).toBe(false)
  })
  it('works in memory without storage', () => {
    const s = createAdvancedModeStore(null)
    s.set(true)
    expect(s.get()).toBe(true)
  })
  it('works when storage throws', () => {
    const boom = () => {
      throw new Error('denied')
    }
    const s = createAdvancedModeStore({ getItem: boom, setItem: boom })
    expect(s.get()).toBe(false)
    s.set(true)
    expect(s.get()).toBe(true)
  })
  it('notifies subscribers only on change and stops after unsubscribe', () => {
    const s = createAdvancedModeStore(memory())
    const l = vi.fn()
    const off = s.subscribe(l)
    s.set(false)
    expect(l).not.toHaveBeenCalled()
    s.set(true)
    s.set(true)
    expect(l).toHaveBeenCalledTimes(1)
    off()
    s.toggle()
    expect(l).toHaveBeenCalledTimes(1)
  })
})
