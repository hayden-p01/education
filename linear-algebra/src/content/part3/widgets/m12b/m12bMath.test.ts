import { describe, expect, it } from 'vitest'
import { PINV_SIGMA, PINV_U, PINV_V, fitNull, kabsch2, lowRank, lowRankStats, makeImage, normAh, nullPoints, pinvSolve, storedNumbers, svdJacobi } from './m12bMath'

const frob = (A: number[][], B: number[][]) => Math.sqrt(A.reduce((s, r, i) => s + r.reduce((t, v, j) => t + (v - B[i][j]) ** 2, 0), 0))

describe('svdJacobi', () => {
  it('rebuilds a matrix and sorts singular values', () => {
    const A = [
      [3, 1],
      [1, 2],
      [0, 1],
    ]
    const svd = svdJacobi(A)
    expect(svd.S[0]).toBeGreaterThanOrEqual(svd.S[1])
    expect(frob(lowRank(svd, 2), A)).toBeLessThan(1e-12)
  })
})

describe('Eckart-Young on the test images', () => {
  for (const kind of ['scene', 'stripes', 'noise'] as const) {
    it(`${kind}: Frobenius error of A_k is the root of the tail sum of squares`, () => {
      const A = makeImage(kind)
      const svd = svdJacobi(A)
      for (const k of [1, 5, 12]) {
        const st = lowRankStats(svd.S, 32, 32, k)
        expect(frob(lowRank(svd, k), A)).toBeCloseTo(st.frobenius, 8)
      }
    })
  }
  it('spectral error equals sigma_{k+1}: the residual has top singular value S[k]', () => {
    const A = makeImage('scene')
    const svd = svdJacobi(A)
    const R = lowRank(svd, 5).map((r, i) => r.map((v, j) => A[i][j] - v))
    expect(svdJacobi(R).S[0]).toBeCloseTo(svd.S[5], 8)
  })
  it('smooth scenes decay fast, noise does not', () => {
    const rel = (kind: 'scene' | 'noise') => lowRankStats(svdJacobi(makeImage(kind)).S, 32, 32, 5).relFrobenius
    expect(rel('scene')).toBeLessThan(0.1)
    expect(rel('noise')).toBeGreaterThan(0.2)
  })
  it('storage count', () => {
    expect(storedNumbers(32, 32, 5)).toBe(325)
  })
})

describe('pinvSolve', () => {
  it('U and V are orthogonal and noise-free solve is exact', () => {
    for (const M of [PINV_U, PINV_V]) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) expect(M.reduce((s, r) => s + r[a] * r[b], 0)).toBeCloseTo(a === b ? 1 : 0, 12)
    expect(pinvSolve(0, 0).error).toBeLessThan(1e-12)
  })
  it('noise 0.01 blows up the tiny direction; cutoff 0.01 steadies it', () => {
    const raw = pinvSolve(0.01, 0)
    const cut = pinvSolve(0.01, 0.01)
    expect(raw.error).toBeGreaterThan(0.5)
    expect(cut.error).toBeLessThan(raw.error)
    expect(cut.error).toBeGreaterThan(0.9) // the dropped direction costs about 1
    expect(PINV_SIGMA[3]).toBeLessThan(0.01)
  })
})

describe('fitNull', () => {
  it('best h is perpendicular to the line and ||Ah|| = sigma_2', () => {
    const pts = nullPoints(0.1)
    const fit = fitNull(pts)
    expect(normAh(pts, fit.angV2)).toBeCloseTo(fit.sigma[1], 10)
    expect(normAh(pts, fit.angV1)).toBeCloseTo(fit.sigma[0], 10)
    for (let t = 0; t < Math.PI; t += 0.05) expect(normAh(pts, t)).toBeGreaterThanOrEqual(fit.sigma[1] - 1e-9)
    expect(((fit.angV2 * 180) / Math.PI) % 180).toBeCloseTo(125, -1)
  })
})

describe('kabsch2', () => {
  it('recovers a rotation and refuses a reflection', () => {
    const P: [number, number][] = [
      [1, 0],
      [0, 2],
      [-1, -1],
      [0.5, -1],
    ]
    const mx = P.reduce((s, p) => s + p[0], 0) / 4
    const my = P.reduce((s, p) => s + p[1], 0) / 4
    const Pc = P.map((p) => [p[0] - mx, p[1] - my] as [number, number])
    const t = 0.6
    const Q = Pc.map(([x, y]) => [Math.cos(t) * x - Math.sin(t) * y, Math.sin(t) * x + Math.cos(t) * y] as [number, number])
    expect(kabsch2(Pc, Q).angleDeg).toBeCloseTo((t * 180) / Math.PI, 8)
    const Qm = Pc.map(([x, y]) => [-x, y] as [number, number])
    const r = kabsch2(Pc, Qm)
    expect(r.R[0][0] * r.R[1][1] - r.R[0][1] * r.R[1][0]).toBeCloseTo(1, 10)
  })
})
