import { describe, expect, it } from 'vitest'
import { opScene, scaleFactor, U, V } from './vectorOpsMath'
import { A1, B1, B2, TARGET2, a2Of, b3Of, coeffs2, det3, rank3, reachable2, spanKind2, project3 } from './spanMath'
import { coordsIn, rebuild, scaled, PRESETS } from './twoGridsMath'

describe('vector ops', () => {
  it('u + v = (3, 3) whichever arrow is walked first', () => {
    expect(opScene('add', 1, false).result).toEqual([3, 3])
    expect(opScene('add', 1, true).result).toEqual([3, 3])
  })
  it('u - v = (1, -1) and c u flips for negative c', () => {
    expect(opScene('subtract', 0, false).result).toEqual([1, -1])
    expect(scaleFactor(0)).toBe(-2)
    expect(opScene('scale', 0, false).result).toEqual([-4, -2])
    expect(U).toEqual([2, 1])
    expect(V).toEqual([1, 2])
  })
})

describe('span', () => {
  it('a2 is parallel to a1 only at w = 0', () => {
    expect(spanKind2(0)).toBe('line')
    expect(spanKind2(0.6)).toBe('plane')
    expect(a2Of(0)).toEqual([3, 1.5])
  })
  it('b = (3, -1) is reachable in the plane case and not on the line', () => {
    const c = coeffs2(0.6, TARGET2)!
    const a2 = a2Of(0.6)
    expect(c[0] * A1[0] + c[1] * a2[0]).toBeCloseTo(3)
    expect(c[0] * A1[1] + c[1] * a2[1]).toBeCloseTo(-1)
    expect(reachable2(0, TARGET2)).toBe(false)
    expect(coeffs2(0, TARGET2)).toBeNull()
  })
  it('3D: a3 lies in the plane at w = 0 and det = 6 w otherwise', () => {
    expect(rank3(0)).toBe(2)
    expect(rank3(0.5)).toBe(3)
    expect(det3(B1, B2, b3Of(0.5))).toBeCloseTo(3)
  })
  it('projection keeps the origin at the origin', () => {
    expect(project3([0, 0, 0], 1, 0.5)).toEqual([0, 0])
  })
})

describe('two grids', () => {
  it('v = (3, 2) has coordinates (1, 2) in the skewed basis and rebuilds exactly', () => {
    const b = PRESETS[0].basis
    const c = coordsIn(b, [3, 2])!
    expect(c[0]).toBeCloseTo(1)
    expect(c[1]).toBeCloseTo(2)
    const r = rebuild(b, c)
    expect(r[0]).toBeCloseTo(3)
    expect(r[1]).toBeCloseTo(2)
  })
  it('stretching the basis by 2 halves the coordinates', () => {
    const b = PRESETS[0].basis
    const c1 = coordsIn(b, [3, 2])!
    const c2 = coordsIn(scaled(b, 2), [3, 2])!
    expect(c2[0]).toBeCloseTo(c1[0] / 2)
    expect(c2[1]).toBeCloseTo(c1[1] / 2)
  })
  it('parallel arrows are not a basis', () => {
    expect(coordsIn({ b1: [1, 1], b2: [2, 2] }, [1, 0])).toBeNull()
  })
})
