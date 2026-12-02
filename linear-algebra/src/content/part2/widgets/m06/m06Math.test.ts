import { describe, expect, it } from 'vitest'
import { dot, transpose, mul } from '../../../../components/linalg'
import { ccorrNormed, gaussianVectors, histogram, levelPoint, levelSpacing, mean, pairCosines, projectLine, projectPlane, sheetsCrossed, std } from './m06Math'

describe('projectLine', () => {
  it('matches the worked example a=(3,1), b=(1,3)', () => {
    const r = projectLine([3, 1], [1, 3])
    expect(r.dotAB).toBeCloseTo(6)
    expect(r.cos).toBeCloseTo(0.6)
    expect(r.c).toBeCloseTo(0.6)
    expect(r.p[0]).toBeCloseTo(1.8)
    expect(r.p[1]).toBeCloseTo(0.6)
    expect(r.e[0]).toBeCloseTo(-0.8)
    expect(r.e[1]).toBeCloseTo(2.4)
    expect(dot([3, 1], r.e)).toBeCloseTo(0)
  })
  it('P is symmetric and idempotent', () => {
    const { P } = projectLine([3, 1], [1, 3])
    expect(P[0]).toBeCloseTo(0.9)
    expect(P[1]).toBeCloseTo(0.3)
    const PP = mul(P, P)
    PP.forEach((x, i) => expect(x).toBeCloseTo(P[i]))
    transpose(P).forEach((x, i) => expect(x).toBeCloseTo(P[i]))
  })
})

describe('projectPlane', () => {
  it('Strang example: columns (1,1,1), (0,1,2), b=(6,0,0)', () => {
    const r = projectPlane([1, 1, 1], [0, 1, 2], [6, 0, 0])
    expect(r.xhat[0]).toBeCloseTo(5)
    expect(r.xhat[1]).toBeCloseTo(-3)
    expect(r.p).toEqual([5, 2, -1].map((x) => expect.closeTo(x)))
    expect(r.e).toEqual([1, -2, 1].map((x) => expect.closeTo(x)))
    expect(r.Ate[0]).toBeCloseTo(0)
    expect(r.Ate[1]).toBeCloseTo(0)
  })
})

describe('row vector level sets', () => {
  it('w=(2,1): spacing 0.447, the c=1 line is 0.447 from the origin', () => {
    expect(levelSpacing([2, 1])).toBeCloseTo(0.4472, 4)
    const p = levelPoint([2, 1], 1)
    expect(Math.hypot(p[0], p[1])).toBeCloseTo(0.4472, 4)
    expect(dot([2, 1], p)).toBeCloseTo(1)
  })
  it('counts sheets', () => {
    expect(sheetsCrossed([2, 1], [1.5, 1])).toBe(4)
    expect(sheetsCrossed([2, 1], [-1.5, 0])).toBe(3)
  })
})

describe('cosine spread', () => {
  it('shrinks like 1/sqrt(d)', () => {
    for (const d of [3, 64, 768]) {
      const s = std(pairCosines(gaussianVectors(60, d, d), 0, false))
      expect(s / (1 / Math.sqrt(d))).toBeGreaterThan(0.85)
      expect(s / (1 / Math.sqrt(d))).toBeLessThan(1.15)
    }
  })
  it('a shared offset makes a narrow cone, and centering undoes it', () => {
    const G = gaussianVectors(60, 256, 5)
    expect(mean(pairCosines(G, 1, false))).toBeCloseTo(0.5, 1)
    expect(Math.abs(mean(pairCosines(G, 1, true)))).toBeLessThan(0.05)
  })
  it('histogram keeps every sample', () => {
    expect(histogram([-1, 0, 1, 0.5], 10).reduce((a, b) => a + b)).toBe(4)
  })
})

describe('ccorrNormed', () => {
  it('is exactly 1 where the template was cut from the image', () => {
    const img = [
      [1, 2, 3, 4],
      [2, 5, 1, 3],
      [4, 1, 6, 2],
      [3, 2, 2, 7],
    ]
    const tpl = [
      [5, 1],
      [1, 6],
    ]
    const s = ccorrNormed(img, tpl)
    expect(s[1][1]).toBeCloseTo(1)
    expect(Math.max(...s.flat())).toBeCloseTo(1)
  })
})
