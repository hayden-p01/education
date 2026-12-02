import { describe, expect, it } from 'vitest'
import {
  BOX_A, BOX_B, bowl, cgPath, eig2sym, eigResidual, eigvalsSym, errorCurves, krylovSolve2, krylovVectors, lanczosDiag, matvec, powerRace, rayleigh, ritzRun, ritzSpectrum, ritzValues, sdPath, solveSPD, dot,
} from './iter'

describe('black box', () => {
  it('two multiplies solve A x = b in 2D', () => {
    const [b, Ab, A2b] = krylovVectors(BOX_A, BOX_B, 2)
    const s = krylovSolve2(b, Ab, A2b)!
    expect(s.c1).toBeCloseTo(5, 10)
    expect(s.c2).toBeCloseTo(-5, 10)
    const r = matvec(BOX_A, s.x)
    expect(r[0]).toBeCloseTo(BOX_B[0], 10)
    expect(r[1]).toBeCloseTo(BOX_B[1], 10)
  })
  it('eigenvector has zero residual and Rayleigh quotient equals the eigenvalue', () => {
    const { lam, top } = eig2sym(BOX_A)
    expect(lam[0]).toBeCloseTo((5 + Math.sqrt(5)) / 2, 12)
    expect(eigResidual(BOX_A, top)).toBeLessThan(1e-12)
    expect(rayleigh(BOX_A, top)).toBeCloseTo(lam[0], 12)
  })
})

describe('power race', () => {
  it('vector error follows the ratio and Rayleigh error follows its square', () => {
    const d = powerRace('separated', 0, 30)
    expect(d.ratio).toBeCloseTo(0.5, 12)
    expect(d.vec[20] / d.vec[19]).toBeCloseTo(0.5, 2)
    expect(d.ray[12] / d.ray[11]).toBeCloseTo(0.25, 1)
  })
  it('a shift changes the ratio', () => {
    expect(powerRace('clustered', 0, 5).ratio).toBeCloseTo(0.97, 12)
    expect(powerRace('clustered', 0.8, 5).ratio).toBeCloseTo(0.17 / 0.2, 12)
  })
  it('Lanczos beats power iteration on a cluster', () => {
    const d = powerRace('clustered', 0, 40)
    expect(d.kry[20]).toBeLessThan(1e-8)
    expect(d.vec[20]).toBeGreaterThan(0.3)
  })
})

describe('cg and sd', () => {
  it('CG finishes a 2D problem in two steps, SD does not', () => {
    const b = bowl(20)
    expect(cgPath(b.A, b.x0, 2).err[2]).toBeLessThan(1e-10)
    expect(sdPath(b.A, b.x0, 2).err[2]).toBeGreaterThan(1e-3)
  })
  it('the hand example from the lesson', () => {
    const A = [[3, 2], [2, 6]]
    const x = solveSPD(A, [2, -8])
    expect(x[0]).toBeCloseTo(2, 12)
    expect(x[1]).toBeCloseTo(-2, 12)
  })
  it('Jacobi helps on the scaled Laplacian and CG respects its bound', () => {
    const plain = errorCurves(20, false, 60)
    const jac = errorCurves(20, true, 60)
    expect(jac.kappa).toBeLessThan(plain.kappa / 20)
    for (let k = 0; k <= 60; k++) expect(jac.cg[k]).toBeLessThanOrEqual(jac.boundCg[k] * 1.0001 + 1e-12)
    expect(jac.cg[20]).toBeLessThan(jac.sd[20])
  })
  it('Jacobi eigenvalues of a known matrix', () => {
    const ev = eigvalsSym([[2, 1], [1, 2]])
    expect(ev[0]).toBeCloseTo(1, 12)
    expect(ev[1]).toBeCloseTo(3, 12)
  })
})

describe('lanczos', () => {
  it('Ritz values approach the extremes first and T is similar to A after n steps', () => {
    const eig = ritzSpectrum()
    const c = Array.from({ length: eig.length }, (_, i) => 1 + (i % 3))
    const { alpha, beta } = lanczosDiag(eig, c, 30, true)
    const r10 = ritzValues(alpha, beta, 10)
    expect(Math.abs(r10[9] - 14)).toBeLessThan(1e-3)
    expect(Math.abs(r10[0] - 1)).toBeLessThan(0.1)
    const r30 = ritzValues(alpha, beta, alpha.length)
    expect(alpha.length).toBeLessThanOrEqual(30)
    const sorted = [...eig].sort((a, b) => a - b)
    expect(Math.abs(r30[r30.length - 1] - sorted[sorted.length - 1])).toBeLessThan(1e-8)
  })
  it('without reorthogonalization the basis loses orthogonality and ghosts appear', () => {
    const on = ritzRun(true, 50)
    const off = ritzRun(false, 50)
    expect(on.rows.length).toBeLessThanOrEqual(30)
    expect(Math.max(...on.ortho)).toBeLessThan(1e-10)
    expect(off.ortho[49]).toBeGreaterThan(1e-3)
    const top = off.rows[49].filter((v) => Math.abs(v - 14) < 1e-6).length
    expect(top).toBeGreaterThan(1)
    expect(dot([1, 2], [3, 4])).toBe(11)
  })
})
