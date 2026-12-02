import { describe, expect, it } from 'vitest'
import { angleDeg, cost, costGrid, dampedStep, dial, dialStep, gaussNewton, jacobian, levenbergMarquardt, modelDecrease, modelEllipse, normalParts, residual } from './m16bMath'
import { dot } from '../../../../components'

describe('curve fit', () => {
  it('has shapes (8,) and (8, 2)', () => {
    expect(residual([1, 0]).length).toBe(8)
    expect(jacobian([1, 0])[0].length).toBe(2)
  })
  it('the analytic Jacobian matches finite differences', () => {
    const x: [number, number] = [1.3, 0.7]
    const J = jacobian(x)
    const h = 1e-6
    const ra = residual([x[0] + h, x[1]])
    const rb = residual([x[0], x[1] + h])
    const r0 = residual(x)
    J.forEach((row, i) => {
      expect(row[0]).toBeCloseTo((ra[i] - r0[i]) / h, 4)
      expect(row[1]).toBeCloseTo((rb[i] - r0[i]) / h, 4)
    })
  })
  it('Gauss-Newton converges from (3, 0) to the fit near (1.47, 0.90)', () => {
    const f = gaussNewton([3, 0], 10)
    const x = f[10].x
    expect(x[0]).toBeCloseTo(1.469, 2)
    expect(x[1]).toBeCloseTo(0.903, 2)
    expect(f[10].cost).toBeCloseTo(0.148, 2)
  })
  it('Gauss-Newton from (1, -1) leaves the plot and its cost explodes, Levenberg-Marquardt converges', () => {
    const g = gaussNewton([1, -1], 8)
    expect(g[1].x[1]).toBeGreaterThan(10)
    expect(g[8].cost).toBeGreaterThan(10)
    const l = levenbergMarquardt([1, -1], 30)
    expect(l[30].cost).toBeCloseTo(0.148, 2)
    expect(l[1].accepted).toBe(false)
    expect(l[2].lambda).toBeGreaterThan(l[1].lambda)
  })
  it('a large lambda gives a short step along minus the gradient', () => {
    const x: [number, number] = [1, 0.2]
    const d = dampedStep(x, 1e6)!
    const { Jtr } = normalParts(x)
    expect(d[0] * 1e6).toBeCloseTo(-Jtr[0], 2)
    expect(d[1] * 1e6).toBeCloseTo(-Jtr[1], 2)
  })
  it('grid has the requested size', () => {
    expect(costGrid(0, 3, -1.5, 4, 30, 34).length).toBe(30 * 34)
    expect(cost([1.469, 0.903])).toBeCloseTo(0.148, 2)
  })
})

describe('damping dial', () => {
  it('lambda near 0 gives the Gauss-Newton step and the new error is perpendicular to the columns', () => {
    const m = dial(3)
    const d = dialStep(m, 1e-9)
    expect(d[0]).toBeCloseTo(m.dGN[0], 4)
    expect(d[1]).toBeCloseTo(m.dGN[1], 4)
    // normal equations: M d = -g
    expect(m.M[0] * d[0] + m.M[1] * d[1]).toBeCloseTo(-m.g[0], 6)
  })
  it('large lambda points along minus the gradient and shortens', () => {
    const m = dial(3)
    const d = dialStep(m, 1000)
    expect(angleDeg(d, [-m.g[0], -m.g[1]])).toBeLessThan(1)
    expect(Math.hypot(...d)).toBeLessThan(Math.hypot(...dialStep(m, 1)))
  })
  it('the step norm falls monotonically with lambda and the model decrease stays positive', () => {
    const m = dial(4)
    let prev = Infinity
    for (const l of [0.001, 0.01, 0.1, 1, 10, 100]) {
      const d = dialStep(m, l)
      expect(Math.hypot(...d)).toBeLessThan(prev)
      prev = Math.hypot(...d)
      expect(modelDecrease(m, d)).toBeGreaterThan(0)
    }
  })
  it('the first ellipse passes through the origin', () => {
    const m = dial(2)
    const c0 = 0.5 * dot(m.dGN, [m.M[0] * m.dGN[0] + m.M[1] * m.dGN[1], m.M[2] * m.dGN[0] + m.M[3] * m.dGN[1]])
    const pts = modelEllipse(m, c0, 720)
    const closest = Math.min(...pts.map((p) => Math.hypot(p[0], p[1])))
    expect(closest).toBeLessThan(0.02)
  })
})
