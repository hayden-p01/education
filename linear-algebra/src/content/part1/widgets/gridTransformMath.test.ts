import { describe, expect, it } from 'vitest'
import { F_SHAPE, MORPH_STEPS, PRESETS, detNote, fromSvg, gridLines, mapPoly, morphMatrix, placeLabels, presetOf, setColumn, snap, toSvg, VIEW_H, VIEW_W } from './gridTransformMath'

describe('gridTransform math', () => {
  it('snaps to 0.1 without -0', () => {
    expect(snap(0.04)).toBe(0)
    expect(Object.is(snap(-0.04), -0)).toBe(false)
    expect(snap(1.26)).toBe(1.3)
    expect(snap(2.449, 0.5)).toBe(2.5)
  })
  it('round-trips svg coordinates', () => {
    const p = fromSvg(toSvg([1.5, -2]))
    expect(p[0]).toBeCloseTo(1.5)
    expect(p[1]).toBeCloseTo(-2)
  })
  it('morph runs from identity to A', () => {
    const a = [2, 1, -1, 3] as const
    expect(morphMatrix(a, 0, MORPH_STEPS)).toEqual([1, 0, 0, 1])
    expect(morphMatrix(a, MORPH_STEPS, MORPH_STEPS)).toEqual([2, 1, -1, 3])
    expect(morphMatrix(a, MORPH_STEPS / 2, MORPH_STEPS)).toEqual([1.5, 0.5, -0.5, 2])
  })
  it('replaces columns', () => {
    expect(setColumn([1, 2, 3, 4], 0, [9, 8])).toEqual([9, 2, 8, 4])
    expect(setColumn([1, 2, 3, 4], 1, [9, 8])).toEqual([1, 9, 3, 8])
  })
  it('grid lines map through the matrix', () => {
    const lines = gridLines([0, -1, 1, 0], 2)
    expect(lines).toHaveLength(10)
    const v1 = lines.find((l) => l.kind === 'v' && !l.axis && l.x1 === 2 && l.y1 === 1)
    expect(v1).toBeDefined()
  })
  it('maps the F and flips it under a reflection', () => {
    const area = (p: readonly (readonly [number, number])[]) => p.reduce((s, q, i) => s + (q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1]), 0) / 2
    expect(area(F_SHAPE)).toBeGreaterThan(0)
    expect(area(mapPoly([0, 1, 1, 0], F_SHAPE))).toBeLessThan(0)
  })
  it('detects presets and describes det', () => {
    expect(presetOf(PRESETS[3].m)).toBe('shear')
    expect(presetOf([1, 2, 3, 4])).toBe('custom')
    expect(detNote([0, 1, 1, 0])).toContain('flipped')
    expect(detNote([0.5, 0.5, 0.5, 0.5])).toContain('not invertible')
    expect(detNote([2, 0, 0, 0.5])).toBe('area × 1.00')
  })
})

describe('placeLabels', () => {
  const o = toSvg([0, 0])
  const boxes = (ls: ReturnType<typeof placeLabels>) =>
    ls.map((p) => {
      const l = p.anchor === 'start' ? p.x : p.anchor === 'end' ? p.x - 38 : p.x - 19
      return { l, r: l + 38, t: p.y - 14, b: p.y }
    })
  it('puts each label past its tip, along the arrow', () => {
    const [a, b] = placeLabels(o, toSvg([1, 0]), toSvg([0, 1]))
    expect(a.x).toBeGreaterThan(toSvg([1, 0])[0])
    expect(a.anchor).toBe('start')
    expect(b.y).toBeLessThan(toSvg([0, 1])[1])
    expect(b.anchor).toBe('middle')
  })
  it('separates the labels when the two tips nearly coincide', () => {
    const [A, B] = boxes(placeLabels(o, toSvg([1, 1]), toSvg([1.05, 1.02])))
    expect(A.l < B.r && B.l < A.r && A.t < B.b && B.t < A.b).toBe(false)
  })
  it('keeps labels inside the view near the edges', () => {
    for (const tip of [toSvg([4, 3]), toSvg([-4, -3]), toSvg([4, -3]), toSvg([-4, 3])]) {
      for (const p of boxes(placeLabels(o, tip, toSvg([0, 1])))) {
        expect(p.l).toBeGreaterThanOrEqual(0)
        expect(p.r).toBeLessThanOrEqual(VIEW_W)
        expect(p.t).toBeGreaterThanOrEqual(0)
        expect(p.b).toBeLessThanOrEqual(VIEW_H)
      }
    }
  })
})
