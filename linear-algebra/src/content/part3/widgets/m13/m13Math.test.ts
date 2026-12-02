import { describe, expect, it } from 'vitest'
import {
  IMG,
  bestThresholdAccuracy,
  centerColumns,
  jacobiEigen,
  keptShare,
  lowRank,
  makeClasses,
  makeCloud,
  makeImage,
  pca2,
  relError,
  scoresAlong,
  smallSvd,
  varianceAlong,
  leftoverAlong,
} from './m13Math'

describe('2D PCA', () => {
  const pts = makeCloud(400, 3, 1, 30)
  const p = pca2(pts)
  it('the best line is the top eigenvector and its variance is lambda_1', () => {
    let best = 0
    let bv = -1
    for (let a = 0; a < 180; a++) {
      const v = varianceAlong(pts, a)
      if (v > bv) {
        bv = v
        best = a
      }
    }
    expect(Math.abs(best - p.angleDeg)).toBeLessThanOrEqual(1)
    expect(bv).toBeCloseTo(p.l1, 1)
    expect(varianceAlong(pts, p.angleDeg)).toBeCloseTo(p.l1, 8)
    expect(varianceAlong(pts, p.angleDeg + 90)).toBeCloseTo(p.l2, 8)
  })
  it('shadow variance plus leftover is the total variance for every angle', () => {
    for (const a of [0, 33, 75, 120]) expect(varianceAlong(pts, a) + leftoverAlong(pts, a)).toBeCloseTo(p.total, 8)
  })
  it('recovers the tilt of the cloud', () => {
    expect(Math.abs(p.angleDeg - 30)).toBeLessThan(6)
  })
})

describe('Jacobi and small SVD', () => {
  it('eigen-decomposes a symmetric matrix', () => {
    const S = [
      [2, 1, 0],
      [1, 2, 1],
      [0, 1, 2],
    ]
    const { w } = jacobiEigen(S)
    expect(w[0]).toBeCloseTo(2 + Math.SQRT2, 9)
    expect(w[2]).toBeCloseTo(2 - Math.SQRT2, 9)
  })
  it('rank-k reconstruction error equals the dropped energy (Eckart-Young)', () => {
    const img = makeImage('noisy')
    const svd = smallSvd(img)
    const full = lowRank(svd, IMG)
    expect(relError(img, full)).toBeLessThan(1e-12)
    for (const k of [1, 3, 8]) {
      const e = relError(img, lowRank(svd, k))
      expect(e).toBeCloseTo(1 - keptShare(svd.s, k), 8)
    }
  })
  it('a smooth scene is low rank; noise is not', () => {
    const k95 = (kind: 'scene' | 'noise') => {
      const s = smallSvd(centerColumns(makeImage(kind))).s
      let k = 1
      while (keptShare(s, k) < 0.95) k++
      return k
    }
    expect(k95('scene')).toBeLessThanOrEqual(4)
    expect(k95('noise')).toBeGreaterThanOrEqual(20)
  })
})

describe('where PCA misleads', () => {
  const data = makeClasses(200, 3, 0.5, 0.9, 20)
  const pts = data.map((d) => d.p)
  const labels = data.map((d) => d.cls)
  it('PC1 does not separate the classes but PC2 does', () => {
    const p = pca2(pts)
    const a1 = bestThresholdAccuracy(scoresAlong(pts, p.angleDeg), labels)
    const a2 = bestThresholdAccuracy(scoresAlong(pts, p.angleDeg + 90), labels)
    expect(a1).toBeLessThan(0.65)
    expect(a2).toBeGreaterThan(0.9)
  })
  it('threshold accuracy of a perfect split is 1', () => {
    expect(bestThresholdAccuracy([1, 2, 3, 4], [0, 0, 1, 1])).toBe(1)
    expect(bestThresholdAccuracy([1, 2, 3, 4], [1, 1, 0, 0])).toBe(1)
  })
})
