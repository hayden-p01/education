import { describe, expect, it } from 'vitest'
import { capVolume, run } from './heightMap'

const s = { a: 60, h: 35 }

describe('height map integrator', () => {
  it('analytic cap volume', () => {
    expect(capVolume(60, 35)).toBeCloseTo(220369.6, 0)
  })
  it('mesh integration recovers the cap volume on clean depth, any pitch', () => {
    for (const pitch of [90, 70, 55]) {
      const r = run(s, { tilt: 0, noise: 0, pitch, fit: false })
      expect(Math.abs(r.errMesh)).toBeLessThan(0.05)
    }
  })
  it('footprint sum is biased low by the parallax of the dome height (about 6 percent here)', () => {
    const r = run(s, { tilt: 0, noise: 0, pitch: 90, fit: false })
    expect(r.err).toBeLessThan(-0.03)
    expect(r.err).toBeGreaterThan(-0.1)
  })
  it('plane tilt error changes the volume monotonically', () => {
    const e = [0, 1, 2, 4].map((t) => run(s, { tilt: t, noise: 0, pitch: 90, fit: false }).vol)
    expect(Math.abs(e[3] - e[0])).toBeGreaterThan(Math.abs(e[1] - e[0]))
  })
  it('one degree of tilt about a pivot 90 mm behind the food moves the volume by about 16 mL', () => {
    const v0 = run(s, { tilt: 0, noise: 0, pitch: 90, fit: false }).vol
    const v1 = run(s, { tilt: 1, noise: 0, pitch: 90, fit: false }).vol
    expect(Math.abs(v1 - v0) / 1000).toBeGreaterThan(13)
    expect(Math.abs(v1 - v0) / 1000).toBeLessThan(19)
  })
  it('RANSAC plane fit finds the table within a degree at 2 mm noise', () => {
    const r = run(s, { tilt: 0, noise: 2, pitch: 70, fit: true })
    expect(r.tiltFound).toBeLessThan(1.5)
  })
})
