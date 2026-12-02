import { describe, expect, it } from 'vitest'
import { clipLine, eig2, gradient, intensity, lucasKanade } from './flow'

describe('Lucas-Kanade on the soft square', () => {
  it('gradient matches finite differences', () => {
    const h = 1e-5
    for (const [x, y] of [[20.4, 30], [22, 21], [43, 44.5]]) {
      const [gx, gy] = gradient(x, y)
      expect(gx).toBeCloseTo((intensity(x + h, y) - intensity(x - h, y)) / (2 * h), 5)
      expect(gy).toBeCloseTo((intensity(x, y + h) - intensity(x, y - h)) / (2 * h), 5)
    }
  })
  it('flat window: no information, flow stays zero', () => {
    const r = lucasKanade(32, 32, 3, 1.5, -1)
    expect(r.kind).toBe('flat')
    expect(r.flow).toEqual([0, 0])
    expect(r.lines.length).toBe(0)
  })
  it('edge window: only the component along the normal is recovered (the aperture problem)', () => {
    const r = lucasKanade(32, 20, 3, 1.5, 1.0) // top edge, normal is vertical
    expect(r.kind).toBe('edge')
    expect(r.lambda2 / r.lambda1).toBeLessThan(0.05)
    expect(r.flow[1]).toBeCloseTo(1.0, 1) // v along the normal is right
    expect(Math.abs(r.flow[0])).toBeLessThan(0.05) // u along the edge is not determined: minimum norm gives 0
    expect(r.error).toBeGreaterThan(1.4)
  })
  it('corner window: both components recovered for small motion', () => {
    const r = lucasKanade(20, 20, 3, 1, 0.6)
    expect(r.kind).toBe('corner')
    expect(r.error).toBeLessThan(0.15)
  })
  it('first-order approximation breaks for large motion at a corner', () => {
    const small = lucasKanade(20, 20, 4, 1, 1).error
    const big = lucasKanade(20, 20, 4, 6, 6).error
    expect(big).toBeGreaterThan(3 * small)
  })
  it('eigenvalues of a diagonal tensor', () => {
    expect(eig2(3, 0, 1)).toEqual([3, 1])
  })
  it('clipLine keeps points on the line', () => {
    const seg = clipLine({ nx: 0, ny: 1, d: 1 }, 4)!
    expect(seg[1]).toBeCloseTo(1)
    expect(seg[3]).toBeCloseTo(1)
  })
})
