import { describe, expect, it } from 'vitest'
import { I2, mul, type Mat2, type Vec2 } from '../../../../components'
import {
  DK_CHOICES, N_UPDATE, adapterParams, attention, bases, energyKept, frobenius, localMatrix, lowRank, pattern,
  rank2, singularValues, stagePoint, type LayerParams,
} from './d3Math'

const P: LayerParams = { W1: [1, 0.5, -0.5, 1], b: [0.3, -0.4], W2: [1, 0.8, 0, 1] }
const dotv = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0)

describe('layer by layer', () => {
  it('stage 0 is the input and stage 4 is the full layer', () => {
    const x: Vec2 = [0.7, -0.2]
    expect(stagePoint(P, x, 0)).toEqual(x)
    const z: Vec2 = [P.W1[0] * x[0] + P.W1[1] * x[1] + P.b[0], P.W1[2] * x[0] + P.W1[3] * x[1] + P.b[1]]
    const h: Vec2 = [Math.max(0, z[0]), Math.max(0, z[1])]
    const y = stagePoint(P, x, 4)
    expect(y[0]).toBeCloseTo(P.W2[0] * h[0] + P.W2[1] * h[1])
    expect(y[1]).toBeCloseTo(P.W2[2] * h[0] + P.W2[3] * h[1])
  })
  it('inside a region the net is exactly the local matrix plus a constant', () => {
    const x: Vec2 = [0.7, -0.2]
    const d: Vec2 = [1e-4, -2e-4]
    const a = stagePoint(P, x, 4)
    const b = stagePoint(P, [x[0] + d[0], x[1] + d[1]], 4)
    const J = localMatrix(P, x)
    expect(b[0] - a[0]).toBeCloseTo(J[0] * d[0] + J[1] * d[1], 10)
    expect(b[1] - a[1]).toBeCloseTo(J[2] * d[0] + J[3] * d[1], 10)
  })
  it('without a bend the layers collapse: W2 (W1 x) = (W2 W1) x and rank cannot grow', () => {
    const W1: Mat2 = [1, 2, 2, 4] // rank 1
    const W2: Mat2 = [3, 1, 0, 2]
    expect(rank2(W1)).toBe(1)
    expect(rank2(mul(W2, W1))).toBe(1)
    expect(mul(I2, W1)).toEqual(W1)
  })
  it('the pattern tells which units are on', () => {
    expect(pattern(P, [2, 0])).toEqual([true, false])
  })
})

describe('attention scale', () => {
  it('unscaled score std grows like sqrt(d_k), scaled stays near 1', () => {
    for (const dk of DK_CHOICES) {
      expect(attention(dk, false).scoreStd / Math.sqrt(dk)).toBeGreaterThan(0.6)
      expect(attention(dk, false).scoreStd / Math.sqrt(dk)).toBeLessThan(1.5)
      expect(attention(dk, true).scoreStd).toBeGreaterThan(0.5)
      expect(attention(dk, true).scoreStd).toBeLessThan(1.6)
    }
  })
  it('rows sum to one and the unscaled rows at d_k = 256 are almost one-hot', () => {
    const a = attention(256, false)
    for (const w of a.weights) expect(w.reduce((s, v) => s + v, 0)).toBeCloseTo(1)
    expect(a.meanTop).toBeGreaterThan(0.8)
    expect(attention(256, true).meanTop).toBeLessThan(0.6)
  })
})

describe('rank dial', () => {
  it('the bases are orthonormal', () => {
    const { U, V } = bases()
    for (const B of [U, V]) {
      for (let i = 0; i < N_UPDATE; i++) {
        for (let j = 0; j < N_UPDATE; j++) expect(dotv(B[i], B[j])).toBeCloseTo(i === j ? 1 : 0, 10)
      }
    }
  })
  it('the truncation error equals the dropped singular values (Eckart-Young)', () => {
    for (const kind of ['decay', 'flat'] as const) {
      const full = lowRank(kind, N_UPDATE)
      const s = singularValues(kind)
      for (const r of [1, 4, 8]) {
        const E = full.map((row, i) => row.map((v, j) => v - lowRank(kind, r)[i][j]))
        const dropped = Math.sqrt(s.slice(r).reduce((a, v) => a + v * v, 0))
        expect(frobenius(E)).toBeCloseTo(dropped, 8)
        expect(1 - energyKept(kind, r)).toBeCloseTo((dropped / frobenius(full)) ** 2, 8)
      }
    }
  })
  it('the fast-decay update is almost rank 4 and the flat one is not', () => {
    expect(energyKept('decay', 4)).toBeGreaterThan(0.99)
    expect(energyKept('flat', 4)).toBeLessThan(0.5)
  })
  it('adapter parameter counts match the lesson', () => {
    expect(adapterParams(4096, 4096, 8)).toBe(65536)
    expect(4096 * 4096).toBe(16777216)
    expect((4096 * 4096) / adapterParams(4096, 4096, 8)).toBe(256)
  })
})
