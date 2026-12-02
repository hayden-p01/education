import { describe, expect, it } from 'vitest'
import { grid, posterior, truth } from './gp'

const at = (x: number) => grid.reduce((b, g, i) => (Math.abs(g - x) < Math.abs(grid[b] - x) ? i : b), 0)

describe('GP stand-in for a scene', () => {
  it('the band is tight at observations and wide far from them', () => {
    const p = posterior(2, 0.1)
    expect(p.sd[at(0.1)]).toBeLessThan(0.1)
    expect(p.sd[at(0.5)]).toBeGreaterThan(0.9)
  })
  it('more views shrink the average uncertainty', () => {
    const avg = (n: number) => posterior(n, 0.15).sd.reduce((a, b) => a + b, 0) / grid.length
    expect(avg(6)).toBeLessThan(avg(2))
  })
  it('a longer length scale spreads each observation further', () => {
    expect(posterior(1, 0.4).sd[at(0.4)]).toBeLessThan(posterior(1, 0.05).sd[at(0.4)])
  })
  it('the mean passes through the observations and samples are deterministic', () => {
    const p = posterior(4, 0.15)
    expect(p.mean[at(0.5)]).toBeCloseTo(truth(0.5), 1)
    expect(posterior(4, 0.15).samples[0][10]).toBe(p.samples[0][10])
    expect(p.samples).toHaveLength(3)
  })
})
