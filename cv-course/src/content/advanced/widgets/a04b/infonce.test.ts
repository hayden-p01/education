import { describe, expect, it } from 'vitest'
import { infoNce, miBound, negativeAngles, scene, simulateLoss, softmax, topNegativeShare } from './infonce'

describe('infonce', () => {
  it('softmax sums to one', () => {
    expect(softmax([1, 2, 3]).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12)
  })
  it('equal similarities give loss log N and a zero bound', () => {
    const { loss } = infoNce([0.3, 0.3, 0.3, 0.3], 0.5)
    expect(loss).toBeCloseTo(Math.log(4), 10)
    expect(miBound(4, loss)).toBeCloseTo(0, 10)
  })
  it('a perfectly separated positive reaches the log N ceiling', () => {
    const { loss } = infoNce([1, -1, -1, -1, -1, -1, -1, -1], 0.05)
    expect(loss).toBeLessThan(1e-6)
    expect(miBound(8, loss)).toBeCloseTo(Math.log(8), 5)
  })
  it('the bound never exceeds log N and grows with N', () => {
    for (const n of [2, 8, 32]) {
      const s = scene(n, 0.1, 10)
      expect(s.bound).toBeLessThanOrEqual(Math.log(n) + 1e-9)
    }
    expect(scene(64, 0.1, 10).bound).toBeGreaterThan(scene(4, 0.1, 10).bound)
  })
  it('a low temperature concentrates the gradient on the hardest negative', () => {
    const lo = topNegativeShare(scene(32, 0.05, 25).probs)
    const hi = topNegativeShare(scene(32, 1, 25).probs)
    expect(lo).toBeGreaterThan(hi)
    expect(lo).toBeGreaterThan(0.4)
  })
  it('negative pool is stable when N grows', () => {
    expect(negativeAngles(63).slice(0, 5)).toEqual(negativeAngles(63).slice(0, 5))
    expect(scene(4, 0.1, 20).cands[1].angle).toBe(scene(16, 0.1, 20).cands[1].angle)
  })
  it('simulated loss with an uninformative positive is about log N', () => {
    expect(simulateLoss(16, 0.5, 100)).toBeGreaterThan(Math.log(16) * 0.8)
  })
})
