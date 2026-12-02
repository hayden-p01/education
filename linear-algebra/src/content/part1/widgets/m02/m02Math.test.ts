import { describe, expect, it } from 'vitest'
import { I2, apply, mul } from '../../../../components'
import { COMPOSE_PRESETS, chained, composePresetOf, stageMatrix, stageName } from './composeMath'
import {
  CUBE_CORNERS, CUBE_EDGES, apply23, apply32, cross3, dot3, fitLabel, project, rank23, rank32, sheetNormal, squashedDirection,
  type Mat23, type Mat32,
} from './liftMath'

describe('composition math', () => {
  const S = [1, 1, 0, 1] as const
  const R = [0, -1, 1, 0] as const
  it('R then S lands e1 at (1, 1); S then R lands it at (0, 1)', () => {
    expect(apply(chained(R, S), [1, 0])).toEqual([1, 1])
    expect(apply(chained(S, R), [1, 0])).toEqual([0, 1])
    expect(chained(R, S)).toEqual([1, -1, 1, 0])
    expect(chained(S, R)).toEqual([0, -1, 1, 1])
  })
  it('stage matrix runs identity, first, then the product', () => {
    expect(stageMatrix(R, S, 0)).toEqual(I2)
    expect(stageMatrix(R, S, 1)).toEqual(R)
    expect(stageMatrix(R, S, 2)).toEqual(mul(S, R))
    expect(stageMatrix(R, S, 5)).toEqual(mul(S, R))
  })
  it('names the stage', () => {
    expect(stageName(0, 'B', 'A')).toBe('start')
    expect(stageName(0.5, 'B', 'A')).toBe('applying B')
    expect(stageName(1.5, 'B', 'A')).toBe('then applying A')
  })
  it('finds presets', () => {
    expect(composePresetOf(COMPOSE_PRESETS[2].m)).toBe('shear')
    expect(composePresetOf([1, 2, 3, 4])).toBe('custom')
  })
  it('two rotations commute, a shear and a rotation do not', () => {
    const r30 = COMPOSE_PRESETS[1].m
    const r90 = COMPOSE_PRESETS[0].m
    const ab = mul(r30, r90)
    const ba = mul(r90, r30)
    ab.forEach((x, i) => expect(x).toBeCloseTo(ba[i], 12))
    expect(mul(S, R)).not.toEqual(mul(R, S))
  })
})

describe('lift and flatten math', () => {
  const tilted: Mat32 = [1, 0, 0, 1, 0.5, 0.5]
  const fold: Mat23 = [1, 0, 1, 0, 1, 1]
  it('maps (2, 4) to (2, 4, 3) and the sheet normal is perpendicular to every output', () => {
    expect(apply32(tilted, [2, 4])).toEqual([2, 4, 3])
    const n = sheetNormal(tilted)!
    for (const uv of [[1, 0], [0, 1], [3, -2], [-1.5, 0.7]] as const) expect(dot3(n, apply32(tilted, uv))).toBeCloseTo(0, 12)
    expect(n[2]).toBeGreaterThan(0)
  })
  it('the fold matrix squashes (1, 1, -1) and its squashed direction comes from the cross product of the rows', () => {
    expect(apply23(fold, [1, 1, -1])).toEqual([0, 0])
    const n = squashedDirection(fold)!
    const [x, y] = apply23(fold, n)
    expect(Math.hypot(x, y)).toBeLessThan(1e-12)
    expect(cross3([1, 0, 1], [0, 1, 1])).toEqual([-1, -1, 1])
  })
  it('ranks', () => {
    expect(rank32(tilted)).toBe(2)
    expect(rank32([1, 2, 0.5, 1, 0.5, 1])).toBe(1)
    expect(rank32([0, 0, 0, 0, 0, 0])).toBe(0)
    expect(rank23(fold)).toBe(2)
    expect(rank23([1, 0.5, 0, 2, 1, 0])).toBe(1)
    expect(sheetNormal([1, 2, 0.5, 1, 0.5, 1])).toBeNull()
    expect(squashedDirection([1, 0.5, 0, 2, 1, 0])).toBeNull()
  })
  it('cube has 8 corners and 12 edges, and the view keeps z up', () => {
    expect(CUBE_CORNERS).toHaveLength(8)
    expect(CUBE_EDGES).toHaveLength(12)
    const [, up] = project([0, 0, 1], 0.4)
    expect(up).toBeGreaterThan(0)
    expect(project([0, 0, 0], 1)).toEqual([0, 0])
  })
  it('labels stay inside the view', () => {
    const [x, y] = fitLabel(-50, 999, 480, 300)
    expect(x).toBeGreaterThanOrEqual(16)
    expect(y).toBeLessThanOrEqual(296)
    const [x2, y2] = fitLabel(900, -20, 480, 300)
    expect(x2).toBeLessThanOrEqual(464)
    expect(y2).toBeGreaterThanOrEqual(16)
  })
})
