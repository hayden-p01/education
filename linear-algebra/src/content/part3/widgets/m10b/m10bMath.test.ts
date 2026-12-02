import { describe, expect, it } from 'vitest'
import { DEFAULT_LINKS, N, googleMatrix, iterates, l1, linkMatrix, mulVec, stationary } from './pageRankMath'
import { PRESETS, describe as info, fitRadius, rotateScale, trajectory } from './repeatedMapMath'

const preset = (id: string) => PRESETS.find((p) => p.id === id)!.m

describe('repeated map math', () => {
  it('the settle matrix has eigenvalues 1 and 0.7 and the hand-worked iterates', () => {
    const d = info(preset('settle'))
    expect(d.kind).toBe('real')
    expect(d.values[0]).toBeCloseTo(1, 9)
    expect(d.values[1]).toBeCloseTo(0.7, 9)
    const t = trajectory(preset('settle'), [1, 0], 60)
    expect(t[1][0]).toBeCloseTo(0.9, 9)
    expect(t[1][1]).toBeCloseTo(0.1, 9)
    expect(t[60][0]).toBeCloseTo(2 / 3, 9)
    expect(t[60][1]).toBeCloseTo(1 / 3, 9)
  })
  it('presets classify as the page says', () => {
    expect(info(preset('grow')).rho).toBeGreaterThan(1.3)
    expect(info(preset('die')).rho).toBeCloseTo(0.7, 9)
    expect(info(preset('flip')).values[0]).toBeLessThan(0)
    expect(info(preset('shear')).kind).toBe('defective')
    const c = info(preset('in'))
    expect(c.kind).toBe('complex')
    expect(c.modulus).toBeCloseTo(0.9, 9)
    expect(c.angleDeg).toBeCloseTo(30, 6)
    expect(info(preset('circle')).verdict).toContain('circles')
    expect(info([2, 0, 0, 2]).kind).toBe('scalar')
  })
  it('the shear sends (0, 1) to (k, 1)', () => {
    const t = trajectory(preset('shear'), [0, 1], 5)
    expect(t[5][0]).toBeCloseTo(5, 9)
    expect(t[5][1]).toBeCloseTo(1, 9)
  })
  it('normalizing keeps length 1 and lands on the top eigenvector direction', () => {
    const t = trajectory(preset('grow'), [1, -0.5], 40, true)
    expect(Math.hypot(...t[40])).toBeCloseTo(1, 9)
    const v = info(preset('grow')).dirs![0]
    expect(Math.abs(t[40][0] * v[0] + t[40][1] * v[1])).toBeCloseTo(1, 6)
  })
  it('rotate-and-scale: a pair a + ib has modulus r', () => {
    const d = info(rotateScale(0.8, 45))
    expect(d.modulus).toBeCloseTo(0.8, 9)
    expect(d.angleDeg).toBeCloseTo(45, 6)
    expect(fitRadius([[3, 4]])).toBeCloseTo(5.75, 9)
  })
})

describe('page rank math', () => {
  it('the link matrix is column stochastic and the Google matrix fixes the stationary vector', () => {
    const M = linkMatrix(DEFAULT_LINKS)
    for (let j = 0; j < N; j++) expect(M.reduce((s, row) => s + row[j], 0)).toBeCloseTo(1, 12)
    const G = googleMatrix(DEFAULT_LINKS, 0.85)
    const r = stationary(G)
    expect(r.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12)
    expect(l1(mulVec(G, r).map((v, i) => v - r[i]))).toBeLessThan(1e-12)
    expect(r[0]).toBeCloseTo(0.3463, 3)
    expect(r[2]).toBeCloseTo(0.3721, 3)
    expect(r[3]).toBeCloseTo(0.0522, 3)
  })
  it('the L1 error shrinks by at least a factor d per step', () => {
    for (const d of [0.5, 0.85, 0.99]) {
      const G = googleMatrix(DEFAULT_LINKS, d)
      const star = stationary(G)
      const its = iterates(G, 20)
      for (let k = 1; k <= 20; k++) {
        const e = l1(its[k].map((v, i) => v - star[i]))
        const p = l1(its[k - 1].map((v, i) => v - star[i]))
        if (p > 1e-9) expect(e / p).toBeLessThanOrEqual(d + 1e-9)
      }
    }
  })
  it('a page with no out-links spreads its rank evenly', () => {
    const links = DEFAULT_LINKS.map((row, i) => (i === 1 ? row.map(() => false) : row))
    const M = linkMatrix(links)
    expect(M[0][1]).toBeCloseTo(0.2, 12)
  })
})
