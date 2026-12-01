import { describe, expect, it } from 'vitest'
import { alphaBar, buildTraj, makeMixture, scoreExact, snr, forwardNoise } from './m10denoise'

describe('m10 denoise', () => {
  it('alpha bar decreases from 1 to near 0', () => {
    const a = alphaBar(50)
    expect(a[0]).toBe(1)
    for (let t = 1; t < a.length; t++) expect(a[t]).toBeLessThan(a[t - 1])
    expect(a[50]).toBeLessThan(1e-3)
    expect(snr(a[0])).toBe(Infinity)
  })
  it('score of a single Gaussian matches the closed form', () => {
    const m = { mu: [[1, 0]] as [number, number][], s0: 0.5 }
    const ab = 0.5
    const v = ab * 0.25 + 0.5
    const s = scoreExact(m, ab, [0.3, -0.2])
    expect(s[0]).toBeCloseTo(-(0.3 - Math.sqrt(ab)) / v, 10)
    expect(s[1]).toBeCloseTo(0.2 / v, 10)
  })
  it('forward noising keeps unit variance for unit-variance data', () => {
    const x = forwardNoise([1, 0], [0, 1], 0.36)
    expect(x[0]).toBeCloseTo(0.6)
    expect(x[1]).toBeCloseTo(0.8)
  })
  it('reverse DDIM lands near the ring modes', () => {
    const m = makeMixture('ring')
    const tr = buildTraj('ring')
    const end = tr.reverse[0]
    const d = end.map((p) => Math.min(...m.mu.map((c) => Math.hypot(p[0] - c[0], p[1] - c[1]))))
    const mean = d.reduce((a, b) => a + b, 0) / d.length
    expect(mean).toBeLessThan(0.3)
    expect(tr.forward[50].length).toBe(300)
  })
})
