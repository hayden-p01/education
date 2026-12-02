import { describe, expect, it } from 'vitest'
import { atWr, fitHuber, fitPoly, huberWeight, lineInData, residuals, sumSquares, tilt } from './m07Math'

describe('lesson 07 math', () => {
  it('four points: line 0.7 + 1.2 t, SSE 1.8, A^T e = 0', () => {
    const xs = [0, 1, 2, 3]
    const ys = [1, 2, 2, 5]
    const f = fitPoly(xs, ys, 1)
    const { intercept, slope } = lineInData(f)
    expect(intercept).toBeCloseTo(0.7, 10)
    expect(slope).toBeCloseTo(1.2, 10)
    const r = residuals(f, xs, ys)
    expect(sumSquares(r)).toBeCloseTo(1.8, 10)
    atWr(xs, r, 1).forEach((v) => expect(Math.abs(v)).toBeLessThan(1e-10))
  })
  it('Huber weights and IRLS resist an outlier', () => {
    expect(huberWeight(10, 1)).toBeCloseTo(0.1, 12)
    expect(huberWeight(0.5, 1)).toBe(1)
    const xs = [1, 2, 3, 4, 5, 6, 7, 8]
    const ys = xs.map((x) => 1 + 0.5 * x)
    ys[7] = -6
    const sq = lineInData(fitPoly(xs, ys, 1)).slope
    const hu = lineInData(fitHuber(xs, ys, 1).fit).slope
    expect(Math.abs(hu - 0.5)).toBeLessThan(Math.abs(sq - 0.5) / 2)
  })
  it('degree m-1 interpolates', () => {
    const xs = [1, 2, 3, 4]
    const ys = [2, 1, 4, 3]
    const f = fitPoly(xs, ys, 3)
    expect(sumSquares(residuals(f, xs, ys))).toBeLessThan(1e-18)
  })
  it('tilt: small angle amplifies a small nudge', () => {
    const a = tilt(60, 0.1)
    const b = tilt(5, 0.1)
    expect(a.x[0]).toBeCloseTo(1, 10)
    expect(b.kappaAtA).toBeGreaterThan(100 * a.kappaAtA)
    const move = (t: ReturnType<typeof tilt>) => Math.hypot(t.xNudged[0] - t.x[0], t.xNudged[1] - t.x[1])
    expect(move(b)).toBeGreaterThan(8 * move(a))
    expect(Math.hypot(b.pNudged[0] - b.p[0], b.pNudged[1] - b.p[1])).toBeCloseTo(0.1, 12)
  })
})
