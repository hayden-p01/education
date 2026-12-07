import { describe, expect, it } from 'vitest'
import { SCREEN3, ax3, bestFit3, project3, twoViews, atWr, fitHuber, fitPoly, huberWeight, lineInData, residuals, sumSquares, tilt } from './m07Math'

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
  it('three boxes: x^ = (1.5, 0.5), e = (-0.5, 1, -0.5), Pythagoras at x = (1, 1)', () => {
    const [c, m] = bestFit3([1, 3, 2])
    expect(c).toBeCloseTo(1.5, 12)
    expect(m).toBeCloseTo(0.5, 12)
    const best = twoViews(c, m)
    expect(best.e[0]).toBeCloseTo(-0.5, 12)
    expect(best.e[1]).toBeCloseTo(1, 12)
    expect(best.e[2]).toBeCloseTo(-0.5, 12)
    expect(best.sqE).toBeCloseTo(1.5, 12)
    expect(best.sqBill).toBeCloseTo(0, 12)
    expect(Math.abs(best.atMiss[0]) + Math.abs(best.atMiss[1])).toBeLessThan(1e-12)
    const other = twoViews(1, 1)
    expect(other.sqMiss).toBeCloseTo(2, 12)
    expect(other.sqE + other.sqBill).toBeCloseTo(2, 12)
    expect(other.sqBill).toBeCloseTo(0.5, 12)
    expect(other.atMiss).toEqual([0, -1])
    expect(ax3(1, 1)).toEqual([1, 2, 3])
  })
  it('the 3D sketch stays inside the 400 by 300 drawing at the slider extremes', () => {
    expect(SCREEN3.u).toBeGreaterThan(0)
    for (const c of [-0.5, 3]) for (const m of [-0.6, 1.6]) {
      const [x, y] = project3(ax3(c, m))
      expect(x).toBeGreaterThan(10)
      expect(x).toBeLessThan(390)
      expect(y).toBeGreaterThan(10)
      expect(y).toBeLessThan(290)
    }
    const [x, y] = project3([1, 3, 2])
    expect(x).toBeGreaterThan(10); expect(x).toBeLessThan(390); expect(y).toBeGreaterThan(10); expect(y).toBeLessThan(290)
  })
})
