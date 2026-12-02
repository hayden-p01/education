import { describe, expect, it } from 'vitest'
import {
  GROUPS, SCAN, basisVector, cAbs, circConv, circulant, dft, dftMatrix, errorNorm, fftRecursive, filterAt, filterStats, idft, matVec, partialSum, shift, cMul,
  type Cx,
} from './d2Math'

const near = (a: Cx, re: number, im: number) => {
  expect(a[0]).toBeCloseTo(re, 9)
  expect(a[1]).toBeCloseTo(im, 9)
}

describe('d2 math: the numbers the lesson claims', () => {
  const X = dft(SCAN)
  it('hand-computed coefficients of the scan line', () => {
    near(X[0], 28, 0)
    near(X[2], 8, -6)
    near(X[4], 0, 0)
    near(X[6], 8, 6)
    expect(cAbs(X[2])).toBeCloseTo(10, 9)
  })
  it('F^H F = 8 I', () => {
    const F = dftMatrix()
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 8; b++) {
        let re = 0
        let im = 0
        for (let j = 0; j < 8; j++) {
          const p = cMul([F[j][a][0], -F[j][a][1]], F[j][b])
          re += p[0]
          im += p[1]
        }
        expect(re).toBeCloseTo(a === b ? 8 : 0, 9)
        expect(im).toBeCloseTo(0, 9)
      }
  })
  it('inverse and energy (Parseval with the 1/n)', () => {
    expect(errorNorm(idft(X), SCAN)).toBeLessThan(1e-12)
    const e = X.reduce((s, c) => s + c[0] * c[0] + c[1] * c[1], 0) / 8
    expect(e).toBeCloseTo(140, 9)
  })
  it('partial sums are real and finish at x', () => {
    expect(errorNorm(partialSum(X, GROUPS.length), SCAN)).toBeLessThan(1e-12)
    expect(partialSum(X, 1).every((v) => Math.abs(v - 3.5) < 1e-12)).toBe(true)
    const two = partialSum(X, 3).map((v, j) => v - partialSum(X, 2)[j])
    const want = [2, 1.5, -2, -1.5, 2, 1.5, -2, -1.5]
    two.forEach((v, j) => expect(v).toBeCloseTo(want[j], 9))
  })
  it('w_7 is the conjugate of w_1', () => {
    const a = basisVector(1)
    const b = basisVector(7)
    a.forEach((v, j) => near(b[j], v[0], -v[1]))
  })
  it('shift multiplies X_k by omega^k', () => {
    const Y = dft(shift(SCAN, 1))
    for (let k = 0; k < 8; k++) {
      const w: Cx = [Math.cos((-2 * Math.PI * k) / 8), Math.sin((-2 * Math.PI * k) / 8)]
      const e = cMul(w, X[k])
      near(Y[k], e[0], e[1])
    }
  })
  it('circulant equals circular convolution, and the convolution theorem holds', () => {
    const h = filterAt('blur', 1)
    const y = matVec(circulant(h), SCAN)
    y.forEach((v, i) => expect(v).toBeCloseTo(circConv(h, SCAN)[i], 12))
    expect(y).toEqual([3.25, 3, 2.25, 3.75, 5.75, 5.5, 2.75, 1.75])
    const H = dft(h)
    const Y = dft(y)
    for (let k = 0; k < 8; k++) {
      const p = cMul(H[k], X[k])
      near(Y[k], p[0], p[1])
    }
  })
  it('the 1-2-1 blur has an exact zero at frequency 4 and the wide blur a near zero', () => {
    expect(filterStats(dft(filterAt('blur', 1))).singular).toBe(true)
    expect(filterStats(dft(filterAt('blur', 0.5))).singular).toBe(false)
    const w = filterStats(dft(filterAt('wide', 1)))
    expect(w.minAbs).toBeCloseTo(0.0187, 3)
    expect(w.cond).toBeGreaterThan(50)
    expect(filterStats(dft(filterAt('edge', 1))).singular).toBe(true)
  })
  it('recursive FFT matches the direct DFT', () => {
    const r = fftRecursive(SCAN.map((v) => [v, 0] as Cx))
    r.forEach((v, k) => near(v, X[k][0], X[k][1]))
  })
})
