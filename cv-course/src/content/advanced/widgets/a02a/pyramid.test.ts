import { describe, expect, it } from 'vitest'
import { N, priceTag } from './fourier'
import { down, gaussianPyramid, laplacianPyramid, reconstruct, std, up } from './pyramid'

const maxDiff = (a: Float64Array, b: Float64Array) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))

describe('pyramids', () => {
  const g = gaussianPyramid(priceTag(), N, 3)
  const lap = laplacianPyramid(g)
  it('level sizes halve', () => expect(g.map((l) => l.n)).toEqual([32, 16, 8, 4]))
  it('flat images stay flat through down and up (interior)', () => {
    const flat = { n: 16, v: new Float64Array(256).fill(0.7) }
    expect(down(flat).v.every((v) => Math.abs(v - 0.7) < 1e-12)).toBe(true)
    const u = up({ n: 8, v: new Float64Array(64).fill(0.7) })
    expect(Math.abs(u.v[8 * 16 + 8] - 0.7)).toBeLessThan(1e-12)
  })
  it('Laplacian bands plus the coarsest Gaussian level reconstruct exactly', () => {
    expect(maxDiff(reconstruct(lap).v, priceTag())).toBeLessThan(1e-12)
  })
  it('changing a band changes the image, restoring gain 1 does not', () => {
    expect(maxDiff(reconstruct(lap, [0, 1, 1, 1]).v, priceTag())).toBeGreaterThan(0.05)
    expect(maxDiff(reconstruct(lap, [1, 1, 1, 1]).v, priceTag())).toBeLessThan(1e-12)
  })
  it('the finest band holds the barcode detail', () => expect(std(lap[0].v)).toBeGreaterThan(0.05))
})
