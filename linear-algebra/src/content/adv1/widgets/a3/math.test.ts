import { describe, expect, it } from 'vitest'
import { ballPoints, norms2, worstPoint } from './normsMath'
import { MAXL, buildLayers, measure, spectralNorm } from './depthNet'
import { track } from './powerTrack'

describe('norms2', () => {
  it('matches the hand example [[1,2],[0,1]]', () => {
    const n = norms2([1, 2, 0, 1])
    expect(n.spectral).toBeCloseTo(1 + Math.SQRT2, 6)
    expect(n.s2).toBeCloseTo(Math.SQRT2 - 1, 6)
    expect(n.fro).toBeCloseTo(Math.sqrt(6), 6)
    expect(n.nuclear).toBeCloseTo(2 * Math.SQRT2, 6)
    expect(n.one).toBe(3)
    expect(n.inf).toBe(3)
  })
  it('orders spectral <= Frobenius <= nuclear', () => {
    const n = norms2([0.5, -1.2, 2, 0.3])
    expect(n.spectral).toBeLessThanOrEqual(n.fro + 1e-12)
    expect(n.fro).toBeLessThanOrEqual(n.nuclear + 1e-12)
  })
  it('worst-case stretch equals the induced norms', () => {
    const m = [1, 2, 0, 1] as const
    expect(worstPoint(m, 'one').stretch).toBe(3)
    expect(worstPoint(m, 'inf').stretch).toBe(3)
    expect(worstPoint(m, 'euclid').stretch).toBeCloseTo(1 + Math.SQRT2, 3)
    expect(ballPoints('one')).toHaveLength(5)
  })
})

describe('depthNet', () => {
  it('layers have spectral norm 1', () => {
    for (const k of ['random', 'orthogonal', 'aligned'] as const) {
      const L = buildLayers(k)
      expect(L).toHaveLength(MAXL)
      expect(spectralNorm(L[0])).toBeCloseTo(1, 6)
    }
  })
  it('measured stays below the bound and the gap grows for random layers', () => {
    const m = measure(buildLayers('random'))
    for (let l = 0; l < MAXL; l++) expect(m.worst[l]).toBeLessThanOrEqual(1 + 1e-6)
    expect(m.worst[7]).toBeLessThan(0.5)
    expect(m.typical[7]).toBeLessThan(m.worst[7])
  })
  it('orthogonal layers keep a random direction mostly intact, aligned layers nearly reach the bound', () => {
    const o = measure(buildLayers('orthogonal'))
    const a = measure(buildLayers('aligned'))
    expect(a.worst[7]).toBeGreaterThan(o.worst[7])
    expect(a.worst[7]).toBeGreaterThan(0.5)
  })
})

describe('power tracking', () => {
  it('a persistent vector tracks sigma_1, a fresh one is noisy', () => {
    const keep = track(1, false)
    const fresh = track(1, true)
    const err = (t: { truth: number[]; est: number[] }) => Math.max(...t.est.slice(10).map((e, i) => Math.abs(e - t.truth[i + 10]) / t.truth[i + 10]))
    expect(err(keep)).toBeLessThan(0.03)
    expect(err(fresh)).toBeGreaterThan(0.1)
    expect(Math.max(...keep.est.map((e, i) => e - keep.truth[i]))).toBeLessThan(1e-9)
  })
})
