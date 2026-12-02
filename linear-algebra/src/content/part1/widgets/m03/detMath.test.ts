import { describe, expect, it } from 'vitest'
import { det, mul } from '../../../../components/linalg'
import { F_SHAPE } from '../gridTransformMath'
import { CUBE, apply3, areaRatio, chainAt, det3, handedness, morph2, project, shoelace } from './detMath'

describe('determinant math', () => {
  it('shoelace of the unit square and of the F', () => {
    expect(shoelace([[0, 0], [1, 0], [1, 1], [0, 1]])).toBe(1)
    expect(shoelace(F_SHAPE)).toBeGreaterThan(0)
  })
  it('area ratio equals det for any polygon, with sign', () => {
    for (const m of [[2, 0, 0, 3], [1, 1, 0, 1], [0, 1, 1, 0], [3, 1, 1, 2], [0.866, -0.5, 0.5, 0.866]] as const) {
      expect(areaRatio(m, F_SHAPE)).toBeCloseTo(det(m), 12)
    }
    expect(det([3, 1, 1, 2])).toBe(5)
    expect(det([0, 1, 1, 0])).toBe(-1)
  })
  it('det3 of the lesson matrices', () => {
    expect(det3([1.5, 0, 0, 0, 1, 0, 0, 0, 0.8])).toBeCloseTo(1.2)
    expect(det3([1, 0, 1, 0, 1, 0, 0, 0, 1])).toBe(1)
    expect(det3([1, 0, 0, 0, 1, 0, 0, 0, -1])).toBe(-1)
    expect(det3([1, 0, 1, 0, 1, 1, 0, 0, 0])).toBe(0)
  })
  it('apply3 sends e3 to the third column', () => {
    expect(apply3([1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 0, 1])).toEqual([3, 6, 9])
    expect(project(CUBE[1])).toEqual([1, 0])
  })
  it('handedness', () => {
    expect(handedness(5)).toBe('counter-clockwise')
    expect(handedness(-1)).toBe('clockwise')
    expect(handedness(0)).toBe('flat')
  })
  it('morph and chain end where they should', () => {
    expect(morph2([2, 1, -1, 3], 0, 24)).toEqual([1, 0, 0, 1])
    const A = [2, 0, 0, 1] as const
    const B = [1, 1, 0, 1] as const
    expect(chainAt(B, A, 0)).toEqual([1, 0, 0, 1])
    expect(chainAt(B, A, 1)).toEqual(B)
    expect(chainAt(B, A, 2)).toEqual(mul(A, B))
  })
  it('product rule and order', () => {
    const A = [2, 1, 0, 3] as const
    const B = [1, -1, 2, 1] as const
    expect(det(mul(A, B))).toBeCloseTo(det(A) * det(B), 12)
    expect(mul(A, B)).not.toEqual(mul(B, A))
    expect(det(mul(B, A))).toBeCloseTo(det(mul(A, B)), 12)
  })
})
