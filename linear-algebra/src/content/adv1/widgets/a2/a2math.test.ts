import { describe, expect, it } from 'vitest'
import { SYM3, SPECTRA, bound, buildMatrix, deflate3, dot3, eigSym2, errNorm, fro, gradientDescent, jacobiEig, matVec, mm, randomSearch, rayleigh2, rayleigh3, sidePull2, sidePull3, spec, svdFromAtA, tr, unit3, type Mat } from './a2math'

describe('Rayleigh quotient', () => {
  it('S = [[2,1],[1,2]] has R = 2 + sin 2t, max 3 at 45 and min 1 at 135 degrees', () => {
    for (const d of [0, 20, 45, 100, 135, 250]) {
      const t = (d * Math.PI) / 180
      expect(rayleigh2(2, 1, 2, t)).toBeCloseTo(2 + Math.sin(2 * t), 12)
    }
    const e = eigSym2(2, 1, 2)
    expect(e.l1).toBeCloseTo(3, 12)
    expect(e.l2).toBeCloseTo(1, 12)
    expect(e.th1).toBeCloseTo(Math.PI / 4, 12)
  })
  it('the sideways pull vanishes at the eigenvectors and only there', () => {
    const e = eigSym2(2, 1, 2)
    expect(Math.hypot(...sidePull2(2, 1, 2, e.th1))).toBeLessThan(1e-12)
    expect(Math.hypot(...sidePull2(2, 1, 2, e.th1 + Math.PI / 2))).toBeLessThan(1e-12)
    expect(Math.hypot(...sidePull2(2, 1, 2, 0.3))).toBeGreaterThan(0.1)
  })
  it('3x3: eigenvectors are stationary, deflation caps the maximum at lambda 2', () => {
    for (const p of SYM3) {
      const { values, V } = jacobiEig(p.S)
      const v1: [number, number, number] = [V[0][0], V[1][0], V[2][0]]
      expect(sidePull3(p.S, v1)).toBeLessThan(1e-9)
      expect(rayleigh3(p.S, v1)).toBeCloseTo(values[0], 9)
      let best = -Infinity
      for (let i = 0; i < 400; i++) {
        const x = deflate3(unit3(i * 0.37, Math.sin(i) * 1.2), v1)
        if (x[0] === 0 && x[1] === 0 && x[2] === 0) continue
        best = Math.max(best, rayleigh3(p.S, x))
      }
      expect(best).toBeLessThanOrEqual(values[1] + 1e-9)
      expect(best).toBeGreaterThan(values[1] - 0.02)
    }
  })
  it('presets: spectra 3,2.1.. distinct; ties are 3,1,1 and 3,3,1', () => {
    const a = jacobiEig(SYM3[1].S).values
    expect(a[0]).toBeCloseTo(3, 9)
    expect(a[1]).toBeCloseTo(1, 9)
    expect(a[2]).toBeCloseTo(1, 9)
    const b = jacobiEig(SYM3[2].S).values
    expect(b[0]).toBeCloseTo(3, 9)
    expect(b[1]).toBeCloseTo(3, 9)
    expect(b[2]).toBeCloseTo(1, 9)
  })
})

describe('SVD from A^T A', () => {
  it('hand example [[2,2],[-1,1]]: A^T A = [[5,3],[3,5]], sigma = 2 sqrt 2 and sqrt 2', () => {
    const f = svdFromAtA([2, 2, -1, 1])
    expect([...f.AtA]).toEqual([5, 3, 3, 5])
    expect(f.lambda[0]).toBeCloseTo(8, 12)
    expect(f.lambda[1]).toBeCloseTo(2, 12)
    expect(f.sigma[0]).toBeCloseTo(2 * Math.SQRT2, 12)
    expect(f.u[0][0]).toBeCloseTo(1, 12)
    expect(f.u[1][1]).toBeCloseTo(1, 12)
    expect(f.orthErr).toBeLessThan(1e-12)
    expect(f.reconErr).toBeLessThan(1e-12)
  })
  it('works for a rank-1 matrix', () => {
    const f = svdFromAtA([1, 2, 2, 4])
    expect(f.rankDeficient).toBe(true)
    expect(f.reconErr).toBeLessThan(1e-12)
    expect(f.orthErr).toBeLessThan(1e-12)
  })
})

describe('Eckart-Young competitors', () => {
  it('buildMatrix has the requested singular values', () => {
    const { A } = buildMatrix(SPECTRA[0].sigma)
    const { values } = jacobiEig(mm(tr(A), A))
    SPECTRA[0].sigma.forEach((s, i) => expect(Math.sqrt(values[i])).toBeCloseTo(s, 9))
  })
  it('the truncation attains the bound in both norms', () => {
    const { A, U, V } = buildMatrix(SPECTRA[0].sigma)
    for (const k of [1, 2, 3, 4]) {
      const Ak: Mat = mm(U.map((row) => row.map((x, j) => (j < k ? x * SPECTRA[0].sigma[j] : 0))), tr(V))
      expect(spec(Mat2(A, Ak))).toBeCloseTo(bound(SPECTRA[0].sigma, k, 'spec'), 9)
      expect(fro(Mat2(A, Ak))).toBeCloseTo(bound(SPECTRA[0].sigma, k, 'fro'), 9)
    }
  })
  it('no trial ever goes below the bound, and the best gets close', () => {
    for (const sp of SPECTRA) {
      const { A } = buildMatrix(sp.sigma)
      for (const k of [1, 2, 3, 4]) {
        for (const norm of ['fro', 'spec'] as const) {
          const b = bound(sp.sigma, k, norm)
          const rs = randomSearch(A, k, norm, 600)
          const gd = gradientDescent(A, k, norm, 600)
          for (const t of [rs, gd]) expect(Math.min(...t.trials)).toBeGreaterThanOrEqual(b - 1e-9)
          expect(gd.best[599]).toBeLessThan(b * 1.25 + 0.05)
          expect(rs.best[599]).toBeLessThan(rs.best[0])
        }
      }
    }
  })
  it('errNorm agrees with hand values', () => {
    expect(errNorm('fro', [[3, 0], [0, 4]], [[0, 0], [0, 0]])).toBeCloseTo(5, 12)
    expect(errNorm('spec', [[3, 0], [0, 4]], [[0, 0], [0, 0]])).toBeCloseTo(4, 12)
  })
  it('matVec sanity', () => {
    expect(dot3(matVec([[1, 0, 0], [0, 2, 0], [0, 0, 3]], [1, 1, 1]), [1, 1, 1])).toBe(6)
  })
})

function Mat2(A: Mat, B: Mat): Mat {
  return A.map((r, i) => r.map((x, j) => x - B[i][j]))
}
