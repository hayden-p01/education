import { describe, expect, it } from 'vitest'
import { PRESETS_2, PRESETS_3, REACH_PRESETS, coefficients, dims, matVec, nearestInSpan, view3, type V3 } from './spaceMath'

describe('spaceMath', () => {
  it('b = (2,3,5) is in the plane z = x + y, b = (2,3,4) is not', () => {
    const { a1, a2 } = REACH_PRESETS[0]
    expect(nearestInSpan([a1, a2], [2, 3, 5]).dist).toBeLessThan(1e-9)
    const n = nearestInSpan([a1, a2], [2, 3, 4])
    expect(n.rank).toBe(2)
    expect(n.dist).toBeCloseTo(1 / Math.sqrt(3), 9)
  })
  it('dependent columns have rank 1', () => {
    const { a1, a2 } = REACH_PRESETS[1]
    expect(nearestInSpan([a1, a2], [1, 2, 1]).rank).toBe(1)
  })
  it('coefficients reproduce a reachable b', () => {
    const { a1, a2 } = REACH_PRESETS[0]
    const [x1, x2] = coefficients(a1, a2, [2, 3, 5])
    expect(x1).toBeCloseTo(2, 9)
    expect(x2).toBeCloseTo(3, 9)
  })
  it('every preset null vector is sent to zero', () => {
    for (const p of [...PRESETS_2, ...PRESETS_3]) for (const v of matVec(p.A, p.null)) expect(Math.abs(v)).toBeLessThan(1e-12)
  })
  it('rank-nullity counts', () => {
    expect(dims(5, 8, 3)).toMatchObject({ r: 3, nullity: 5, leftNullity: 2, everyB: false, unique: false })
    expect(dims(3, 3, 3)).toMatchObject({ everyB: true, unique: true })
    expect(dims(3, 4, 9).r).toBe(3)
  })
  it('view3 puts the z axis straight up', () => {
    const [x, y] = view3([0, 0, 1 as number] as V3, 30)
    expect(x).toBeCloseTo(0, 12)
    expect(y).toBeGreaterThan(0.9)
  })
})
