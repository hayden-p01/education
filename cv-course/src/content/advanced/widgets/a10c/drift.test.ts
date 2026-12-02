import { describe, expect, it } from 'vitest'
import { boundAt, simulate, spectralRadius } from './drift'

const base = { eps: 0.02, g: 1.05, c: 0, T: 100, aligned: false }

describe('rollout drift', () => {
  it('the lesson question: error 0.02, gain 1.05, 100 steps gives a bound of about 52', () => {
    expect(boundAt(0.02, 1.05, 100)).toBeCloseTo(52.2, 1)
  })
  it('random-direction error never exceeds the geometric bound', () => {
    for (const g of [0.9, 1, 1.05]) {
      const d = simulate({ ...base, g })
      d.err.forEach((e, t) => expect(e).toBeLessThanOrEqual(d.bound[t] + 1e-9))
    }
  })
  it('worst-case aligned noise attains the bound', () => {
    const d = simulate({ ...base, aligned: true })
    expect(d.err[100]).toBeCloseTo(d.bound[100], 6)
  })
  it('gain below 1 saturates near eps/(1-g)', () => {
    const d = simulate({ ...base, g: 0.9, aligned: true, T: 200 })
    expect(d.err[200]).toBeCloseTo(0.02 / 0.1, 3)
  })
  it('contraction lowers the spectral radius', () => {
    expect(spectralRadius(1.05, 0.1)).toBeCloseTo(0.945, 6)
    expect(simulate({ ...base, c: 0.1, aligned: true }).err[100]).toBeLessThan(0.02 / (1 - 0.945) + 1e-6)
  })
  it('is deterministic', () => {
    expect(simulate(base).err[50]).toBe(simulate(base).err[50])
  })
})
