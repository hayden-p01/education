import { describe, expect, it } from 'vitest'
import {
  clusterCloud, cumulative, entry, jlEps, jlMinDim, makeRows, pcaRows, planeCloud, projStats, randomAngles, randomSubspaceRows,
  ratiosAt, rowProjections, separatingMask, sqDists, summarize, worstByK, firstKBelow,
} from './rp'
import { rng } from '../../../../components'

describe('JL bound', () => {
  it('matches the numbers quoted in the lesson (and sklearn)', () => {
    expect(jlMinDim(1e6, 0.1)).toBe(11841)
    expect(jlMinDim(1e6, 0.2)).toBe(3188)
    expect(jlMinDim(1e6, 0.5)).toBe(663)
    expect(jlMinDim(1000, 0.1)).toBe(5920)
  })
  it('halving eps about quadruples k', () => {
    expect(jlMinDim(1e6, 0.05) / jlMinDim(1e6, 0.1)).toBeGreaterThan(3.8)
    expect(jlMinDim(1e6, 0.05) / jlMinDim(1e6, 0.1)).toBeLessThan(4.2)
  })
  it('jlEps inverts jlMinDim', () => {
    expect(jlEps(1e6, 11841)).toBeCloseTo(0.1, 3)
    expect(jlEps(1e6, 3188)).toBeCloseTo(0.2, 3)
  })
  it('entries have unit second moment', () => {
    const r = rng(3)
    for (const kind of ['gaussian', 'sign'] as const) {
      let s = 0
      for (let i = 0; i < 20000; i++) s += entry(r, kind) ** 2
      expect(s / 20000).toBeGreaterThan(0.95)
      expect(s / 20000).toBeLessThan(1.05)
    }
  })
})

describe('projection of a cloud', () => {
  const n = 40
  const d = 200
  const X = clusterCloud(n, d, 1)
  const orig = sqDists(X, n, d)
  it('distortion shrinks as k grows, and the mean ratio is near 1', () => {
    const G = makeRows(150, d, 5, 'gaussian')
    const cum = cumulative(rowProjections(X, n, d, G, 150), n, 150)
    const small = summarize(ratiosAt(cum, orig, 4))
    const big = summarize(ratiosAt(cum, orig, 150))
    expect(big.worst).toBeLessThan(small.worst)
    expect(big.worst).toBeLessThan(0.45)
    const mean = ratiosAt(cum, orig, 150).reduce((s, v) => s + v, 0) / orig.length
    expect(mean).toBeGreaterThan(0.9)
    expect(mean).toBeLessThan(1.1)
  })
  it('worstByK agrees with summarize', () => {
    const G = makeRows(30, d, 5, 'sign')
    const proj = rowProjections(X, n, d, G, 30)
    const w = worstByK(proj, n, 30, orig)
    expect(w[29]).toBeCloseTo(summarize(ratiosAt(cumulative(proj, n, 30), orig, 30)).worst, 10)
    expect(firstKBelow(w, 1e9)).toBe(1)
    expect(firstKBelow(w, 0)).toBeNull()
  })
})

describe('random hyperplanes', () => {
  it('the separating fraction is close to theta / pi', () => {
    const phis = randomAngles(4000, 2)
    for (const deg of [30, 90, 150]) {
      const theta = (deg * Math.PI) / 180
      const frac = separatingMask(theta, phis, 4000).filter(Boolean).length / 4000
      expect(Math.abs(frac - theta / Math.PI)).toBeLessThan(0.03)
    }
  })
})

describe('3D cloud', () => {
  it('PCA keeps almost all variance of the planar cloud with k = 2, a random plane does not', () => {
    const { pts } = planeCloud(80, 1, false)
    const pca = projStats(pts, pcaRows(pts, 2), 1)
    expect(pca.kept).toBeGreaterThan(0.95)
    let beaten = 0
    for (let s = 1; s <= 12; s++) {
      if (projStats(pts, randomSubspaceRows(2, s), Math.sqrt(3 / 2)).kept < pca.kept) beaten++
    }
    expect(beaten).toBe(12)
  })
  it('on an isotropic ball PCA keeps about the same as random (k = 1: about a third)', () => {
    const { pts } = planeCloud(300, 1, true)
    const pca = projStats(pts, pcaRows(pts, 1), 1).kept
    expect(pca).toBeGreaterThan(0.33)
    expect(pca).toBeLessThan(0.5)
  })
  it('random subspace rows are orthonormal', () => {
    const q = randomSubspaceRows(2, 4)
    expect(q[0][0] * q[1][0] + q[0][1] * q[1][1] + q[0][2] * q[1][2]).toBeCloseTo(0, 12)
  })
})
