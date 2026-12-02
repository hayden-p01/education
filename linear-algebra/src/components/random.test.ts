import { describe, expect, it } from 'vitest'
import { gaussian, rng } from './random'

describe('random', () => {
  it('is deterministic per seed and stays in [0, 1)', () => {
    const a = rng(7), b = rng(7)
    for (let i = 0; i < 100; i++) {
      const x = a()
      expect(x).toBe(b())
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })
  it('gives standard normal samples', () => {
    const r = rng(1)
    const xs = Array.from({ length: 20000 }, () => gaussian(r))
    const mean = xs.reduce((s, x) => s + x, 0) / xs.length
    const v = xs.reduce((s, x) => s + (x - mean) ** 2, 0) / xs.length
    expect(Math.abs(mean)).toBeLessThan(0.03)
    expect(Math.abs(v - 1)).toBeLessThan(0.05)
  })
})
