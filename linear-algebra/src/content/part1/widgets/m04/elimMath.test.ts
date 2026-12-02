import { describe, expect, it } from 'vitest'
import { SYSTEMS, coeffs, eliminate, lowerFromMults, matMul } from './elimMath'

const sys = (k: string) => SYSTEMS.find((s) => s.key === k)!

describe('elimination frames', () => {
  it('2x2: one multiplier 0.5, pivots 2 and 2.5, solution (1, 3)', () => {
    const { frames, summary } = eliminate(sys('two'))
    expect(summary.rank).toBe(2)
    expect(frames[1].mults).toEqual([{ i: 1, j: 0, v: 0.5 }])
    expect(frames[1].m).toEqual([[2, 1, 5], [0, 2.5, 7.5]])
    expect(frames[frames.length - 1].x).toEqual([1, 3])
  })
  it('3x3: multipliers 2, 4, 3, pivots 2, 1, 2, solution (1, 2, 3), A = L U', () => {
    const { frames, summary } = eliminate(sys('three'))
    const last = frames[frames.length - 1]
    expect(summary.pivots).toEqual([0, 1, 2])
    expect(last.mults.map((u) => u.v)).toEqual([2, 4, 3])
    expect(last.x).toEqual([1, 2, 3])
    const L = lowerFromMults(3, last.mults)
    const U = coeffs(last.m)
    expect(U).toEqual([[2, 1, 1], [0, 1, 1], [0, 0, 2]])
    expect(L).toEqual([[1, 0, 0], [2, 1, 0], [4, 3, 1]])
    expect(matMul(L, U)).toEqual(sys('three').A)
  })
  it('A = L U holds at every frame', () => {
    for (const s of SYSTEMS) {
      const { frames } = eliminate(s)
      for (const f of frames) {
        const LU = matMul(lowerFromMults(s.A.length, f.mults), coeffs(f.m))
        const PA = f.perm.map((i) => s.A[i])
        LU.forEach((r, i) => r.forEach((v, j) => expect(v).toBeCloseTo(PA[i][j], 12)))
      }
    }
  })
  it('row swap system swaps first and solves to (1, 1, 2)', () => {
    const { frames } = eliminate(sys('swap'))
    expect(frames[1].phase).toBe('swap')
    expect(frames[frames.length - 1].x).toEqual([1, 1, 2])
  })
  it('rank 2 with a free column: x = (1 - t, 2 - t, t)', () => {
    const { frames, summary } = eliminate(sys('free'), 2)
    expect(summary.rank).toBe(2)
    expect(summary.free).toEqual([2])
    expect(summary.consistent).toBe(true)
    expect(frames[frames.length - 1].x).toEqual([-1, 0, 2])
  })
  it('rank 2 inconsistent: row 3 reads 0 = 1 and there is no back-substitution', () => {
    const { frames, summary } = eliminate(sys('none'))
    expect(summary.consistent).toBe(false)
    expect(summary.inconsistentRow).toBe(2)
    expect(frames[frames.length - 1].phase).toBe('echelon')
    expect(frames[frames.length - 1].m[2]).toEqual([0, 0, 0, 1])
  })
})
