import { describe, expect, it } from 'vitest'
import { CANDIDATES, EXAMPLES, W0, analyticSlope, batchGrad, fdCurve, fdEntry, judge, makeLab, outer, rank2 } from './m15aMath'

describe('lesson 15A math', () => {
  it('hand example: gradient is g x^T = [[1,2],[-2,-4]]', () => {
    expect(outer([1, -2], [1, 2])).toEqual([
      [1, 2],
      [-2, -4],
    ])
    const ex = [EXAMPLES[0]]
    expect(batchGrad(ex)).toEqual([
      [1, 2],
      [-2, -4],
    ])
    expect(W0).toEqual([
      [2, 1],
      [0, 3],
    ])
  })
  it('central difference of the quadratic loss is exact, one-sided is off by h x_j^2 / 2', () => {
    const ex = [EXAMPLES[0]]
    const f = fdEntry(ex, 0, 1, 0.5)
    expect(f.central).toBeCloseTo(2, 10)
    expect(f.oneSided).toBeCloseTo(2 + 0.5 * 4 * 0.5, 10) // g1 x2 + h x2^2 / 2 = 2 + 1
  })
  it('batch of two: G^T X = [[2.5,1.5],[1,-5]] with rank 2; one example has rank 1', () => {
    const g = batchGrad(EXAMPLES.slice(0, 2))
    expect(g).toEqual([
      [2.5, 1.5],
      [1, -5],
    ])
    expect(rank2(g)).toBe(2)
    expect(rank2(batchGrad(EXAMPLES.slice(0, 1)))).toBe(1)
  })
  it('shape judge: X.T @ G is silent on a square layer and wrong-shape otherwise', () => {
    const bad = CANDIDATES['W.grad'][1]
    expect(judge('W.grad', bad, { B: 5, nin: 4, nout: 4 }).verdict).toBe('silent')
    expect(judge('W.grad', bad, { B: 5, nin: 7, nout: 3 }).verdict).toBe('wrong-shape')
    expect(judge('W.grad', CANDIDATES['W.grad'][0], { B: 5, nin: 7, nout: 3 }).verdict).toBe('correct')
    expect(judge('W.grad', CANDIDATES['W.grad'][2], { B: 5, nin: 7, nout: 3 }).verdict).toBe('error')
  })
  it('gradcheck lab: float64 central reaches about 1e-8, float32 cannot, a 1% bug stays visible', () => {
    const lab = makeLab()
    const best = (c: ReturnType<typeof fdCurve>) => Math.min(...c.map((p) => p.relCentral))
    expect(best(fdCurve(lab, false, false))).toBeLessThan(1e-8)
    expect(best(fdCurve(lab, true, false))).toBeGreaterThan(1e-8)
    expect(best(fdCurve(lab, false, true))).toBeGreaterThan(1e-3)
    expect(Math.abs(analyticSlope(lab, true) / analyticSlope(lab, false) - 1.01)).toBeLessThan(1e-12)
  })
})
