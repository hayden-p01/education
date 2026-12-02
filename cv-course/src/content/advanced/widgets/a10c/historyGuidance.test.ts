import { describe, expect, it } from 'vitest'
import { guide } from './historyGuidance'

describe('history guidance in 1D', () => {
  it('w = 0 is the unconditional model: mean near 0, wide', () => {
    const g = guide(0, 0)
    expect(Math.abs(g.mean)).toBeLessThan(0.05)
    expect(g.std).toBeGreaterThan(1)
  })
  it('w = 1 with a clean history is plain conditioning', () => {
    const g = guide(1, 0)
    expect(g.mean).toBeCloseTo(1, 2)
    expect(g.std).toBeCloseTo(0.35, 2)
    expect(g.consistency).toBeGreaterThan(0.8)
  })
  it('a larger w narrows the distribution and raises consistency', () => {
    const a = guide(1, 0)
    const b = guide(2.5, 0)
    expect(b.std).toBeLessThan(a.std)
    expect(b.consistency).toBeGreaterThan(a.consistency)
  })
  it('a fully noised history gives no guidance', () => {
    const a = guide(0, 1)
    const b = guide(3, 1)
    expect(b.mean).toBeCloseTo(a.mean, 6)
    expect(b.std).toBeCloseTo(a.std, 6)
  })
  it('consistency falls as the history is noised', () => {
    expect(guide(1, 0.6).consistency).toBeLessThan(guide(1, 0.2).consistency)
  })
})
