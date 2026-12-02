import { describe, expect, it } from 'vitest'
import { FORMATS, conditioning, dltRow, epsilonOf, hartley, linePoints, maxFinite, minNormal, neighbours, roundTo, spacing } from './m17Math'

describe('conditioning', () => {
  it('kappa = cot(theta/2) and the worst nudge attains the bound', () => {
    const c = conditioning(10, 0.01, 'worst')
    expect(c.kappa).toBeCloseTo(1 / Math.tan((5 * Math.PI) / 180), 6)
    expect(c.ratio).toBeCloseTo(c.kappa, 6)
  })
  it('the harmless nudge moves x by about as much as b', () => {
    const c = conditioning(10, 0.01, 'harmless')
    expect(c.ratio).toBeCloseTo(1, 6)
  })
  it('perpendicular lines have kappa 1', () => {
    expect(conditioning(90, 0.05, 'worst').kappa).toBeCloseTo(1, 9)
  })
  it('line points satisfy the line equation', () => {
    const [p, q] = linePoints([0.6, 0.8], 2)
    expect(0.6 * p[0] + 0.8 * p[1]).toBeCloseTo(2, 9)
    expect(0.6 * q[0] + 0.8 * q[1]).toBeCloseTo(2, 9)
  })
})

describe('float formats', () => {
  it('epsilon, max and min normal match the documented values', () => {
    expect(epsilonOf(FORMATS.float32)).toBe(2 ** -23)
    expect(epsilonOf(FORMATS.float16)).toBeCloseTo(9.765625e-4, 12)
    expect(epsilonOf(FORMATS.bfloat16)).toBe(0.0078125)
    expect(maxFinite(FORMATS.float16)).toBe(65504)
    expect(maxFinite(FORMATS.float32)).toBeCloseTo(3.4028234663852886e38, -25)
    expect(maxFinite(FORMATS.bfloat16)).toBeCloseTo(3.3895313892515355e38, -25)
    expect(minNormal(FORMATS.float16)).toBe(2 ** -14)
  })
  it('float32 cannot tell 1 + 1e-8 from 1, and rounds 16777217', () => {
    expect(roundTo(1 + 1e-8, FORMATS.float32)).toBe(1)
    expect(roundTo(16777217, FORMATS.float32)).toBe(16777216)
    expect(roundTo(1 + 1e-7, FORMATS.float32)).toBe(1 + 2 ** -23)
  })
  it('spacing near a million in float32 is 0.0625', () => {
    expect(spacing(1e6, FORMATS.float32)).toBe(0.0625)
  })
  it('float16 overflows past 65504 and rounds 0.1', () => {
    expect(roundTo(70000, FORMATS.float16)).toBe(Infinity)
    expect(roundTo(65504, FORMATS.float16)).toBe(65504)
    expect(roundTo(0.1, FORMATS.float16)).toBeCloseTo(0.0999755859375, 15)
  })
  it('bfloat16 keeps float32 range but only 7 mantissa bits', () => {
    expect(roundTo(1e38, FORMATS.bfloat16)).toBeLessThan(Infinity)
    expect(roundTo(1.01, FORMATS.bfloat16)).toBe(1.0078125)
  })
  it('neighbours step across a power of two correctly', () => {
    const n = neighbours(1, FORMATS.float16, 2, 2)
    expect(n).toEqual([1 - 2 * 2 ** -11, 1 - 2 ** -11, 1, 1 + 2 ** -10, 1 + 2 * 2 ** -10])
  })
})

describe('Hartley normalization', () => {
  it('centroid goes to zero and mean distance to sqrt 2', () => {
    const pts: [number, number][] = [[900, 700], [1100, 600], [1000, 800], [1000, 500]]
    const h = hartley(pts)
    const q = pts.map((p) => h.apply(p))
    expect(q.reduce((s, p) => s + p[0], 0)).toBeCloseTo(0, 9)
    expect(q.reduce((s, p) => s + Math.hypot(p[0], p[1]), 0) / 4).toBeCloseTo(Math.SQRT2, 9)
  })
  it('a raw DLT row spans about six orders of magnitude', () => {
    const r = dltRow(900, 700, 920).filter((v) => v !== 0).map(Math.abs)
    expect(Math.max(...r) / Math.min(...r)).toBeGreaterThan(5e5)
  })
})
