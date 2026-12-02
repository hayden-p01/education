import { describe, expect, it } from 'vitest'
import { det } from '../../../../components/linalg'
import { MODES, lineEnds, matrixAt, modeOf, rowLines, solve2 } from './solveMath'

describe('row and column picture math', () => {
  it('the unique case has det 5 and solution (2, 1)', () => {
    const A = matrixAt(0)
    expect(A).toEqual([2, -1, 1, 2])
    expect(det(A)).toBe(5)
    const out = solve2(A, MODES.unique.b)
    expect(out.kind).toBe('unique')
    if (out.kind === 'unique') {
      expect(out.x[0]).toBeCloseTo(2, 12)
      expect(out.x[1]).toBeCloseTo(1, 12)
    }
  })
  it('det falls linearly to zero as the columns become parallel', () => {
    for (const s of [0, 0.25, 0.5, 0.75]) expect(det(matrixAt(s))).toBeCloseTo(5 * (1 - s), 12)
    expect(det(matrixAt(1))).toBe(0)
  })
  it('parallel columns: b off the line gives none, b on the line gives infinitely many', () => {
    const A = matrixAt(1)
    expect(solve2(A, MODES.none.b).kind).toBe('none')
    const out = solve2(A, MODES.infinite.b)
    expect(out.kind).toBe('infinite')
    if (out.kind === 'infinite') {
      const [x1, x2] = out.xp
      expect(A[0] * x1 + A[1] * x2).toBeCloseTo(3, 12)
      expect(A[2] * x1 + A[3] * x2).toBeCloseTo(1.5, 12)
      expect(A[0] * out.v[0] + A[1] * out.v[1]).toBeCloseTo(0, 12)
      expect(A[2] * out.v[0] + A[3] * out.v[1]).toBeCloseTo(0, 12)
    }
  })
  it('the rows are lines and the presets are recognised', () => {
    const [l1, l2] = rowLines(matrixAt(1), MODES.infinite.b)
    expect(l1).toEqual({ a: 2, b: 1, c: 3 })
    expect(l2).toEqual({ a: 1, b: 0.5, c: 1.5 })
    expect(lineEnds({ a: 0, b: 0, c: 1 })).toBeNull()
    expect(modeOf(1, [3, 1.5])).toBe('infinite')
    expect(modeOf(0.5, [3, 4])).toBe('custom')
  })
})
