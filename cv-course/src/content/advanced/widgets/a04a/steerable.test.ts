import { describe, expect, it } from 'vitest'
import { basis, direct, dot, patch, responseCurve, steer } from './steerable'

const maxDiff = (a: Float64Array, b: Float64Array) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))
const deg = Math.PI / 180

describe('steerable filters', () => {
  it('steering equals writing the rotated filter down, for k = 1, 2, 3', () => {
    for (const k of [1, 2, 3]) for (const a of [0.3, 1.1, 2.5, 4]) expect(maxDiff(steer(basis(k), k, a), direct(k, a))).toBeLessThan(1e-12)
  })
  it('k = 1 at 90 degrees is the y derivative', () => {
    const b = basis(1)
    expect(maxDiff(steer(b, 1, Math.PI / 2), b.s)).toBeLessThan(1e-12)
  })
  it('k = 1 response to an edge peaks when the filter points across the edge', () => {
    const alphas = Array.from({ length: 72 }, (_, i) => i * 5 * deg)
    const { values } = responseCurve(1, 30 * deg, alphas)
    const best = alphas[values.indexOf(Math.max(...values))] / deg
    expect(Math.abs(best - 30)).toBeLessThanOrEqual(5)
  })
  it('k = 2 response repeats every 180 degrees', () => {
    const { values } = responseCurve(2, 40 * deg, [0, Math.PI, 0.7, 0.7 + Math.PI])
    expect(Math.abs(values[0] - values[1])).toBeLessThan(1e-12)
    expect(Math.abs(values[2] - values[3])).toBeLessThan(1e-12)
  })
  it('k = 1 repeats only every 360 degrees (the sign flips at 180)', () => {
    const { values } = responseCurve(1, 40 * deg, [0.4, 0.4 + Math.PI])
    expect(values[0]).toBeCloseTo(-values[1], 12)
  })
  it('the edge patch is half bright', () => expect(dot(patch(1, 0), new Float64Array(225).fill(1))).toBeGreaterThan(100))
})
