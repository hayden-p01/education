import { describe, expect, it } from 'vitest'
import { budget } from './errorBudget'

describe('budget', () => {
  it('matches the worked example: 3% scale, 10% area, 8% height, 15% density', () => {
    const b = budget({ area: 0.1, height: 0.08, scale: 0.03, density: 0.15 })
    expect(b.total).toBeCloseTo(Math.sqrt(0.01 + 0.0064 + 0.0081 + 0.0225), 6)
    expect(b.total).toBeCloseTo(0.2168, 3)
  })
  it('scale only: total is 3 s', () => {
    expect(budget({ area: 0, height: 0, scale: 0.05, density: 0 }).total).toBeCloseTo(0.15, 9)
  })
  it('folding scale into area and height and treating them as independent undercounts', () => {
    const b = budget({ area: 0, height: 0, scale: 0.05, density: 0 })
    expect(b.naive).toBeCloseTo(Math.sqrt(5) * 0.05, 9)
    expect(b.naive).toBeLessThan(b.total)
  })
  it('exact cube error', () => {
    expect(budget({ area: 0, height: 0, scale: 0.1, density: 0 }).scaleExact).toBeCloseTo(0.331, 6)
  })
  it('shares sum to one', () => {
    const b = budget({ area: 0.1, height: 0.08, scale: 0.03, density: 0.15 })
    expect(b.share.reduce((a, c) => a + c, 0)).toBeCloseTo(1, 9)
  })
})
