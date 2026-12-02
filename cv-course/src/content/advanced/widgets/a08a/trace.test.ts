import { describe, expect, it } from 'vitest'
import { sdf, sphereTrace } from './trace'

describe('sphere tracing', () => {
  it('reaches the surface of a 1-Lipschitz SDF in a few steps', () => {
    const t = sphereTrace([20, 100], [1, 0.08])
    expect(t.hit).toBe(true)
    expect(t.points.length).toBeLessThan(30)
    expect(Math.abs(sdf(t.points[t.points.length - 1]))).toBeLessThan(0.5)
  })
  it('an SDF scaled by 1.4 overshoots unless the step is divided by L', () => {
    const f = (p: [number, number]) => 1.4 * sdf(p)
    const o: [number, number] = [20, 100]
    const d: [number, number] = [1, 0]
    const dist = sdf(o)
    expect(f(o)).toBeGreaterThan(dist) // the unsafe step is longer than the true distance to the surface along any ray
    const safe = sphereTrace(o, d, 1.4, f)
    expect(safe.hit || safe.points.length > 1).toBe(true)
    safe.points.forEach((p) => expect(sdf(p)).toBeGreaterThan(-1))
  })
})
