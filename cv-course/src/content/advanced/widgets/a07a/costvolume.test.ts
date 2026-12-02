import { describe, expect, it } from 'vitest'
import { R, estimate, ncc, pyramid, shifted, texture } from './costvolume'

const img1 = texture()
const run = (dx: number, dy: number, levels: number, x = 32, y = 32) => {
  const img2 = shifted(img1, dx, dy)
  return estimate(pyramid(img1), pyramid(img2), x, y, levels)
}

describe('cost volume and coarse-to-fine', () => {
  it('NCC of a patch with itself is 1', () => {
    expect(ncc(img1, 20, 20, img1, 20, 20)).toBeCloseTo(1, 10)
  })
  it('a single level finds a small shift', () => {
    expect(run(3, -2, 1).flow).toEqual([3, -2])
  })
  it('a single level with radius R cannot find a shift larger than R', () => {
    const f = run(12, -9, 1).flow
    expect(Math.hypot(f[0] - 12, f[1] + 9)).toBeGreaterThan(R)
  })
  it('three levels reach about R * 2^2 = 16 pixels', () => {
    for (const [dx, dy] of [[12, -9], [16, 6], [-14, 13]]) expect(run(dx, dy, 3).flow).toEqual([dx, dy])
  })
  it('soft argmax is within a pixel of the truth on a clean match', () => {
    const e = run(3, -2, 1)
    expect(Math.hypot(e.soft[0] - 3, e.soft[1] + 2)).toBeLessThan(0.5)
  })
  it('beyond that reach the pyramid also fails', () => {
    const f = run(-26, -21, 3).flow
    expect(f).not.toEqual([-26, -21])
  })
  it('the slice has (2R+1)^2 entries', () => {
    expect(run(3, -2, 1).slice.length).toBe((2 * R + 1) ** 2)
  })
})
