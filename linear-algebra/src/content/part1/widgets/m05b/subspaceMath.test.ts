import { describe, expect, it } from 'vitest'
import { A3, COL1, COL2, LEFT_NULL3, NULL3, colSpace, combine, dot3, leftNullSpace, nullSpace, project3, rank2, rowSpace, splitB, splitInput, splitOutput, type V3 } from './subspaceMath'

describe('2x2 subspaces', () => {
  const A = [1, 2, 0.5, 1] as const
  it('has rank 1 with perpendicular row and null lines', () => {
    expect(rank2(A)).toBe(1)
    const r = rowSpace(A)
    const n = nullSpace(A)
    if (r.kind !== 'line' || n.kind !== 'line') throw new Error('lines expected')
    expect(r.dir[0] * n.dir[0] + r.dir[1] * n.dir[1]).toBeCloseTo(0, 12)
    expect(n.dir[0] / n.dir[1]).toBeCloseTo(-2, 9) // null direction is (2, -1)
    const c = colSpace(A)
    const l = leftNullSpace(A)
    if (c.kind !== 'line' || l.kind !== 'line') throw new Error('lines expected')
    expect(c.dir[0] * l.dir[0] + c.dir[1] * l.dir[1]).toBeCloseTo(0, 12)
  })
  it('splits an input and keeps A x', () => {
    const { row, nul } = splitInput(A, [3, 1])
    expect(row[0] + nul[0]).toBeCloseTo(3, 12)
    expect(row[1] + nul[1]).toBeCloseTo(1, 12)
    expect(A[0] * nul[0] + A[1] * nul[1]).toBeCloseTo(0, 12)
    expect(A[2] * nul[0] + A[3] * nul[1]).toBeCloseTo(0, 12)
  })
  it('splits an output', () => {
    const { col, left } = splitOutput(A, [1, 1])
    expect(col[0] + left[0]).toBeCloseTo(1, 12)
    expect(col[0] * left[0] + col[1] * left[1]).toBeCloseTo(0, 12)
  })
  it('handles full rank and zero', () => {
    expect(rank2([2, 1, 1, 3])).toBe(2)
    expect(splitInput([2, 1, 1, 3], [1, 2]).nul).toEqual([0, 0])
    expect(rank2([0, 0, 0, 0])).toBe(0)
    expect(splitInput([0, 0, 0, 0], [1, 2]).row).toEqual([0, 0])
  })
})

describe('3x3 example', () => {
  const row = (i: number): V3 => [A3[3 * i], A3[3 * i + 1], A3[3 * i + 2]]
  it('left null and null vectors are right', () => {
    expect(combine(LEFT_NULL3, [3, 2, 5])).toEqual({ c: [0, 0, 0], d: 0 })
    expect(combine(LEFT_NULL3, [3, 2, 6]).d).toBe(-1)
    for (let i = 0; i < 3; i++) expect(dot3(row(i), NULL3)).toBe(0)
    expect(dot3(COL1, LEFT_NULL3)).toBe(0)
    expect(dot3(COL2, LEFT_NULL3)).toBe(0)
  })
  it('splits b', () => {
    const { p, e } = splitB([3, 2, 6])
    expect(e[0]).toBeCloseTo(-1 / 3, 12)
    expect(Math.hypot(...e)).toBeCloseTo(1 / Math.sqrt(3), 12)
    expect(p[2]).toBeCloseTo(p[0] + p[1], 12)
    expect(Math.hypot(...splitB([3, 2, 5]).e)).toBeCloseTo(0, 12)
  })
  it('keeps everything inside the 480 by 320 drawing', () => {
    const corners: V3[] = []
    for (const s of [-2.5, 2.5]) for (const t of [-2.5, 2.5]) corners.push([s, t, s + t])
    for (const b1 of [-3, 3]) for (const b2 of [-3, 3]) for (const b3 of [-3, 3]) corners.push([b1, b2, b3], splitB([b1, b2, b3]).p, splitB([b1, b2, b3]).e)
    corners.push([2.5, 2.5, -2.5], [-2.5, -2.5, 2.5])
    for (const c of corners) {
      const [x, y] = project3(c)
      expect(x).toBeGreaterThan(30)
      expect(x).toBeLessThan(450)
      expect(y).toBeGreaterThan(20)
      expect(y).toBeLessThan(300)
    }
  })
})
