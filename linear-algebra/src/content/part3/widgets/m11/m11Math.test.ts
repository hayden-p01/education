import { describe, expect, it } from 'vitest'
import { classify, cholesky2, contourOne, covariance, descent, etaFromShare, quad, shapeCloud, standardCloud, symEig, symFunc } from './m11Math'

describe('symmetric 2x2', () => {
  it('[[2,1],[1,2]] has eigenvalues 3 and 1 with perpendicular eigenvectors', () => {
    const { l, q } = symEig(2, 1, 2)
    expect(l[0]).toBeCloseTo(3, 10)
    expect(l[1]).toBeCloseTo(1, 10)
    expect(q[0][0] * q[1][0] + q[0][1] * q[1][1]).toBeCloseTo(0, 10)
    expect(Math.abs(q[0][0])).toBeCloseTo(Math.SQRT1_2, 10)
  })
  it('classifies definiteness', () => {
    expect(classify(3, 1)).toBe('positive definite')
    expect(classify(2, 0)).toBe('positive semidefinite')
    expect(classify(1, -1)).toBe('indefinite')
    expect(classify(-1, -2)).toBe('negative definite')
  })
  it('contour points satisfy x^T A x = 1', () => {
    for (const [a, b, c] of [[2, 1, 2], [1, 2, -1], [4, 0, 1]] as const) {
      for (const line of contourOne(a, b, c)) for (const p of line) expect(quad(a, b, c, p[0], p[1])).toBeCloseTo(1, 8)
    }
    expect(contourOne(1, 0, -1)).toHaveLength(2)
    expect(contourOne(-1, 0, -1)).toHaveLength(0)
    expect(contourOne(1, 1, 1)).toHaveLength(2)
  })
  it('diag(4,1) has semi-axes 1/2 and 1', () => {
    const pts = contourOne(4, 0, 1)[0]
    expect(Math.max(...pts.map((p) => Math.abs(p[0])))).toBeCloseTo(0.5, 2)
    expect(Math.max(...pts.map((p) => Math.abs(p[1])))).toBeCloseTo(1, 2)
  })
})

describe('covariance', () => {
  const z = standardCloud(7, 80)
  const pts = shapeCloud(z, 1.5, 0.5, 30)
  const C = covariance(pts)
  it('Cholesky factor multiplies back to C', () => {
    const L = cholesky2(C)!
    expect(L[0] * L[0]).toBeCloseTo(C.c11, 10)
    expect(L[0] * L[2]).toBeCloseTo(C.c12, 10)
    expect(L[2] * L[2] + L[3] * L[3]).toBeCloseTo(C.c22, 10)
    expect(cholesky2({ ...C, c12: 5 })).toBeNull()
  })
  it('C^{-1/2} whitens the cloud to the identity', () => {
    const W = symFunc(C, (x) => 1 / Math.sqrt(x))
    const w = pts.map((p) => [W[0] * p[0] + W[1] * p[1], W[2] * p[0] + W[3] * p[1]] as const)
    const Cw = covariance(w)
    expect(Cw.c11).toBeCloseTo(1, 8)
    expect(Cw.c22).toBeCloseTo(1, 8)
    expect(Cw.c12).toBeCloseTo(0, 8)
  })
})

describe('gradient descent on the bowl with eigenvalues 100 and 1', () => {
  it('converges below 2/lambda_max and diverges above', () => {
    expect(Math.abs(descent(0.9, 30).g1)).toBeLessThan(1)
    expect(descent(0.9, 30).g1).toBeLessThan(0)
    expect(Math.abs(descent(1.1, 30).g1)).toBeGreaterThan(1)
    expect(descent(0.5, 5).g1).toBeCloseTo(0, 12)
    expect(etaFromShare(1)).toBeCloseTo(0.02, 12)
    const d = descent(0.5, 40)
    expect(d.f[40]).toBeLessThan(d.f[0])
    expect(descent(1.1, 40).f[40]).toBeGreaterThan(descent(1.1, 40).f[0])
  })
})
