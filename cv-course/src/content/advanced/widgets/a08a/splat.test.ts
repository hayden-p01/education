import { describe, expect, it } from 'vitest'
import { compositeSplats, cov3, coverage2, ellipse, projectCov, sampleProjected } from './splat'

describe('splat projection', () => {
  it('isotropic projected radius is f sigma / z on the axis', () => {
    const S = projectCov([0, 0, 4], [0.01, 0, 0, 0, 0.01, 0, 0, 0, 0.01], 800)
    expect(Math.sqrt(S[0])).toBeCloseTo(20, 9)
    const S2 = projectCov([0, 0, 2], [0.01, 0, 0, 0, 0.01, 0, 0, 0, 0.01], 800)
    expect(Math.sqrt(S2[0])).toBeCloseTo(40, 9)
  })
  it('a far Gaussian is covered 86.5 percent by its 2-sigma ellipse, a near one is not', () => {
    const far = { x: 0, z: 8, s: 0.1, yaw: 30, f: 400 }
    const near = { x: 0.6, z: 0.6, s: 0.15, yaw: 30, f: 400 }
    expect(coverage2(far, sampleProjected(far, 4000))).toBeGreaterThan(0.84)
    expect(coverage2(far, sampleProjected(far, 4000))).toBeLessThan(0.89)
    expect(Math.abs(coverage2(near, sampleProjected(near, 4000)) - 0.865)).toBeGreaterThan(0.04)
  })
  it('ellipse axes of a diagonal covariance', () => {
    const e = ellipse([9, 0, 0, 4])
    expect(e.sa).toBeCloseTo(3, 9)
    expect(e.sb).toBeCloseTo(2, 9)
    expect(cov3(0.1, 0).length).toBe(9)
  })
  it('compositing: changing the order changes the colour and the gradients', () => {
    const alpha = [0.6, 0.5, 0.4]
    const color = [0.9, 0.5, 0.2]
    const a = compositeSplats(alpha, color, [0, 1, 2])
    const b = compositeSplats(alpha, color, [2, 1, 0])
    expect(a.C).not.toBeCloseTo(b.C, 3)
    expect(a.C).toBeCloseTo(0.6 * 0.9 + 0.4 * 0.5 * 0.5 + 0.4 * 0.5 * 0.4 * 0.2, 9)
    expect(a.grad[0]).toBeGreaterThan(0)
  })
})
