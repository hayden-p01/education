import { describe, expect, it } from 'vitest'
import { MATS, frob, mulM, partialSum, subM, svdSmall, transposeM } from './smallSvd'

describe('smallSvd', () => {
  it('ranks match the labels and the sum of all pieces rebuilds A', () => {
    const ranks: Record<string, number> = { wide: 2, tall: 3, sq: 3 }
    for (const { id, m } of MATS) {
      const f = svdSmall(m)
      expect(f.rank).toBe(ranks[id])
      expect(frob(subM(m, partialSum(f, f.rank)))).toBeLessThan(1e-6)
    }
  })
  it('V has orthonormal columns and the null columns satisfy A v = 0', () => {
    const { m } = MATS[0]
    const f = svdSmall(m)
    const VtV = mulM(transposeM(f.V), f.V)
    VtV.forEach((r, i) => r.forEach((x, j) => expect(x).toBeCloseTo(i === j ? 1 : 0, 8)))
    for (let j = f.rank; j < m[0].length; j++) {
      const v = f.V.map((r) => [r[j]])
      expect(frob(mulM(m, v))).toBeLessThan(1e-6)
    }
  })
  it('error after k pieces is the tail of sigma', () => {
    const { m } = MATS[1]
    const f = svdSmall(m)
    expect(frob(subM(m, partialSum(f, 1)))).toBeCloseTo(Math.hypot(f.s[1], f.s[2]), 6)
  })
})
