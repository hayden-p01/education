import { describe, expect, it } from 'vitest'
import { composite, dCdAlpha, reference, renderRay, transmittanceCurve } from './volume'

const p = { m: 0.4, w: 0.06, peak: 8, n: 8, jitter: false, seed: 1 }

describe('volume rendering quadrature', () => {
  it('three samples sigma = (0.5, 2, 1), delta = 1 give the weights of check 2', () => {
    const r = composite([0.5, 2, 1], [1, 1, 1], [1, 1, 1])
    expect(r.w[0]).toBeCloseTo(0.3935, 4)
    expect(r.w[1]).toBeCloseTo(0.5244, 4)
    expect(r.w[2]).toBeCloseTo(0.0519, 4)
    expect(r.w.reduce((a, b) => a + b, 0)).toBeCloseTo(1 - r.Tend, 12)
    expect(r.Tend).toBeCloseTo(Math.exp(-3.5), 12)
  })
  it('weights sum to 1 - T_{N+1} for a rendered ray', () => {
    const r = renderRay(p)
    expect(r.w.reduce((a, b) => a + b, 0)).toBeCloseTo(1 - r.Tend, 12)
  })
  it('converges to the fine reference as N grows', () => {
    const ref = reference(p)
    const e = [4, 16, 64, 256].map((n) => Math.abs(renderRay({ ...p, n }).C - ref))
    expect(e[3]).toBeLessThan(2e-3)
    expect(e[3]).toBeLessThan(e[0])
  })
  it('a thin bump can fall between a few samples and vanish', () => {
    const thin = { ...p, w: 0.008, n: 4 }
    expect(renderRay(thin).C).toBeLessThan(reference(thin) - 0.1)
  })
  it('matches a finite-difference gradient with respect to alpha', () => {
    const alpha = [0.3, 0.6, 0.2, 0.5]
    const color = [0.9, 0.4, 0.7, 0.1]
    const f = (a: number[]) => {
      let T = 1
      let C = 0
      a.forEach((v, i) => {
        C += T * v * color[i]
        T *= 1 - v
      })
      return C
    }
    const g = dCdAlpha(alpha, color)
    alpha.forEach((_, i) => {
      const h = 1e-6
      const a2 = [...alpha]
      a2[i] += h
      expect((f(a2) - f(alpha)) / h).toBeCloseTo(g[i], 4)
    })
  })
  it('transmittance decreases from 1', () => {
    const c = transmittanceCurve(p)
    expect(c[0].T).toBe(1)
    expect(c[c.length - 1].T).toBeLessThan(0.5)
  })
})
