import { describe, expect, it } from 'vitest'
import { SPECTRA, errorRatio, lsData, makeCloud, matrixWithSpectrum, M_ROWS, N_COLS, ratios, residualNorm, rsvd, sketchSolve, specOf, symEig, twoStage } from './sketch'

const median = (a: number[]) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)]

describe('sketch math', () => {
  it('symEig diagonalizes', () => {
    const { values } = symEig([[2, 1], [1, 2]])
    expect(values[0]).toBeCloseTo(3, 10)
    expect(values[1]).toBeCloseTo(1, 10)
  })
  it('residual norm of the exact top-k subspace is sigma_{k+1}', () => {
    const spec = specOf('fast', N_COLS)
    const A = matrixWithSpectrum(spec, M_ROWS, N_COLS, 5)
    // full-rank sketch: l = n gives Q spanning the range, so the rank-k truncation is optimal
    const { Qk } = rsvd(A, M_ROWS, { k: 5, p: 25, q: 0, stable: true, seed: 1 })
    expect(residualNorm(A, Qk, M_ROWS, 200)).toBeCloseTo(spec[5], 3)
  })
  it('oversampling shrinks the error ratio on a fast spectrum', () => {
    const r0 = median(ratios('fast', { k: 5, p: 0, q: 0, stable: true }, 12))
    const r10 = median(ratios('fast', { k: 5, p: 10, q: 0, stable: true }, 12))
    expect(r10).toBeLessThan(r0)
    expect(r10).toBeLessThan(1.5)
    expect(r0).toBeGreaterThan(0.99)
  })
  it('power iterations help on a slow spectrum', () => {
    const r0 = median(ratios('slow', { k: 5, p: 5, q: 0, stable: true }, 10))
    const r2 = median(ratios('slow', { k: 5, p: 5, q: 2, stable: true }, 10))
    expect(r2).toBeLessThan(r0)
  })
  it('without QR, high q ruins a wide-range spectrum; with QR it does not', () => {
    const bad = median(ratios('wide', { k: 5, p: 5, q: 4, stable: false }, 8))
    const good = median(ratios('wide', { k: 5, p: 5, q: 4, stable: true }, 8))
    expect(good).toBeLessThan(2)
    expect(bad).toBeGreaterThan(10 * good)
    const bad1 = median(ratios('wide', { k: 5, p: 5, q: 1, stable: false }, 8))
    expect(bad1).toBeLessThan(3)
  })
  it('spectra are decreasing', () => {
    for (const id of Object.keys(SPECTRA) as (keyof typeof SPECTRA)[]) {
      const s = specOf(id, N_COLS)
      for (let i = 1; i < s.length; i++) expect(s[i]).toBeLessThanOrEqual(s[i - 1] + 1e-12)
    }
  })
  it('errorRatio is at least about 1', () => {
    const spec = specOf('plateau', N_COLS)
    const A = matrixWithSpectrum(spec, M_ROWS, N_COLS, 5)
    expect(errorRatio(A, M_ROWS, spec, { k: 5, p: 5, q: 0, stable: true, seed: 3 })).toBeGreaterThan(0.98)
  })
})

describe('cloud demo', () => {
  it('error against the optimum, angle in range', () => {
    const c = makeCloud(0.4)
    const s = twoStage(c, 3)
    expect(s.err).toBeGreaterThanOrEqual(c.sig[2] - 1e-9)
    expect(s.angleDeg).toBeGreaterThanOrEqual(0)
    expect(s.angleDeg).toBeLessThan(90)
    expect(c.sig[0]).toBeGreaterThan(c.sig[1])
    expect(c.sig[1]).toBeGreaterThan(c.sig[2])
  })
  it('more noise means a larger angle on average', () => {
    const avg = (noise: number) => {
      const c = makeCloud(noise)
      let t = 0
      for (let s = 0; s < 20; s++) t += twoStage(c, s).angleDeg
      return t / 20
    }
    expect(avg(1.6)).toBeGreaterThan(avg(0.1))
  })
})

describe('sketched least squares', () => {
  const d = lsData()
  it('exact fit recovers the line', () => {
    expect(d.exact[0]).toBeCloseTo(0.5, 1)
    expect(d.exact[1]).toBeCloseTo(1.2, 1)
  })
  it('residual ratio is at least 1 and falls with s', () => {
    const m = (s: number, kind: 'gaussian' | 'sparse') => median(Array.from({ length: 9 }, (_, t) => sketchSolve(d, s, kind, t + 1).ratio))
    const small = m(8, 'gaussian')
    const big = m(96, 'gaussian')
    expect(small).toBeGreaterThanOrEqual(1 - 1e-9)
    expect(big).toBeLessThan(small)
    expect(big).toBeLessThan(1.1)
    expect(m(96, 'sparse')).toBeLessThan(1.15)
  })
})
