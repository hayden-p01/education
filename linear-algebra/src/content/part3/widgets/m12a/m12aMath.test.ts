import { describe, expect, it } from 'vitest'
import { apply, det, dot, svd2 } from '../../../../components/linalg'
import { PRESETS, angleBetween, foldDeg, gram, rightVectors, stretchCurve, unitAt } from './m12aMath'

describe('m12aMath', () => {
  it('the largest stretch is sigma1 and the smallest is sigma2', () => {
    for (const p of PRESETS) {
      const c = stretchCurve(p.m, 3600)
      const { s1, s2 } = rightVectors(p.m)
      expect(Math.max(...c)).toBeCloseTo(s1, 4)
      expect(Math.min(...c)).toBeCloseTo(s2, 2)
    }
  })
  it('|det| = s1 s2 and v1, v2 are eigenvectors of AtA with lambda = sigma^2', () => {
    for (const p of PRESETS) {
      const { v1, v2, s1, s2 } = rightVectors(p.m)
      expect(Math.abs(det(p.m))).toBeCloseTo(s1 * s2, 9)
      const G = gram(p.m)
      const g1 = apply(G, v1)
      expect(g1[0]).toBeCloseTo(s1 * s1 * v1[0], 9)
      expect(g1[1]).toBeCloseTo(s1 * s1 * v1[1], 9)
      const g2 = apply(G, v2)
      expect(g2[0]).toBeCloseTo(s2 * s2 * v2[0], 9)
      expect(g2[1]).toBeCloseTo(s2 * s2 * v2[1], 9)
    }
  })
  it('images of v1 and v2 are perpendicular', () => {
    for (const p of PRESETS) {
      const { v1, v2 } = rightVectors(p.m)
      expect(dot(apply(p.m, v1), apply(p.m, v2))).toBeCloseTo(0, 9)
    }
  })
  it('helpers', () => {
    expect(angleBetween([1, 0], [0, 1])).toBeCloseTo(90)
    expect(foldDeg([-1, 0])).toBeCloseTo(0)
    expect(unitAt(90)[1]).toBeCloseTo(1)
    expect(svd2([3, 0, 4, 5]).s[0]).toBeCloseTo(3 * Math.sqrt(5), 9)
  })
})
