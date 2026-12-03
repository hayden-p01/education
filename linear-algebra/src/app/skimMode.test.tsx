import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { createSkimModeStore, SKIM_KEY, skimModeStore } from './skimMode'
import { SkimToggle } from './SkimToggle'

afterEach(() => {
  cleanup()
  skimModeStore.set(false)
  localStorage.clear()
})

describe('skim mode', () => {
  it('persists under the prefixed key', () => {
    expect(SKIM_KEY).toBe('linear-algebra-skim-mode')
    const mem = new Map<string, string>()
    const store = createSkimModeStore({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) })
    store.set(true)
    expect(mem.get('linear-algebra-skim-mode')).toBe('1')
    expect(createSkimModeStore({ getItem: (k) => mem.get(k) ?? null, setItem: () => {} }).get()).toBe(true)
  })
  it('the switch toggles the store and the stored value', () => {
    const { getByRole } = render(<SkimToggle />)
    const sw = getByRole('switch', { name: /Skim: key ideas only/ })
    expect(sw.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(sw)
    expect(skimModeStore.get()).toBe(true)
    expect(localStorage.getItem('linear-algebra-skim-mode')).toBe('1')
    expect(getByRole('switch').getAttribute('aria-checked')).toBe('true')
  })
})
