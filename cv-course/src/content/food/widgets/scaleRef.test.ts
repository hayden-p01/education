import { describe, expect, it } from 'vitest'
import { simulate, stats, volErr } from './scaleRef'

describe('scale from a reference card', () => {
  it('flat noise-free card recovers the plate scale exactly', () => {
    const s = simulate({ x: 90, y: 40, rot: 20, tilt: 0, noise: 0 }, 5)
    expect(s.hom[0] / s.truth).toBeCloseTo(1, 6)
    expect(s.truth).toBeGreaterThan(0.5)
    expect(s.truth).toBeLessThan(1)
  })
  it('noise gives a spread that grows with sigma', () => {
    const a = stats(simulate({ x: 90, y: 40, rot: 0, tilt: 0, noise: 0.5 }, 200).hom).sd
    const b = stats(simulate({ x: 90, y: 40, rot: 0, tilt: 0, noise: 2 }, 200).hom).sd
    expect(b).toBeGreaterThan(2 * a)
  })
  it('tilting the card off the table plane biases the scale', () => {
    const s = simulate({ x: 90, y: 40, rot: 0, tilt: 25, noise: 0 }, 3)
    expect(Math.abs(s.hom[0] / s.truth - 1)).toBeGreaterThan(0.01)
  })
  it('volume error is about three times the length error', () => {
    expect(volErr(0.01)).toBeCloseTo(0.0303, 4)
  })
})
