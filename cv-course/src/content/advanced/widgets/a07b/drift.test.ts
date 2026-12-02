import { describe, expect, it } from 'vitest'
import { expectedChainRms, simulateDrift, type DriftParams } from './drift'

const base: DriftParams = { n: 60, sigma: 0.3, bias: 0, occStart: 20, occLen: 0, seed: 1 }

describe('drift of chained flow', () => {
  it('has zero error without noise, bias or occlusion', () => {
    const r = simulateDrift({ ...base, sigma: 0 })
    expect(Math.max(...r.errChained)).toBeLessThan(1e-9)
    expect(Math.max(...r.errAnchored)).toBeLessThan(1e-9)
  })
  it('a bias of b px per frame drifts by b n after n frames', () => {
    const r = simulateDrift({ ...base, sigma: 0, bias: 0.05 })
    expect(r.errChained[60]).toBeCloseTo(3, 6)
  })
  it('random drift grows like sigma sqrt(2 n) across seeds', () => {
    let s = 0
    const trials = 400
    for (let i = 0; i < trials; i++) s += simulateDrift({ ...base, seed: i + 1 }).errChained[60] ** 2
    expect(Math.sqrt(s / trials)).toBeGreaterThan(0.9 * expectedChainRms(60, 0.3, 0))
    expect(Math.sqrt(s / trials)).toBeLessThan(1.1 * expectedChainRms(60, 0.3, 0))
  })
  it('anchored error does not grow with the number of frames', () => {
    const a = simulateDrift({ ...base, n: 20 })
    const b = simulateDrift({ ...base, n: 80 })
    expect(Math.max(...b.errAnchored)).toBeLessThan(6 * 0.3 * 2)
    expect(Math.max(...a.errAnchored)).toBeLessThan(6 * 0.3 * 2)
  })
  it('occlusion breaks the chain for good but the anchored track re-acquires', () => {
    const r = simulateDrift({ ...base, sigma: 0, occStart: 20, occLen: 10 })
    expect(r.visible.slice(20, 30).every((v) => !v)).toBe(true)
    expect(r.visible[30]).toBe(true)
    expect(Number.isNaN(r.errAnchored[25])).toBe(true)
    expect(r.errChained[60]).toBeGreaterThan(10)
    expect(r.errAnchored[60]).toBeLessThan(1e-9)
  })
})
