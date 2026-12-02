import { describe, expect, it } from 'vitest'
import { F_PX, depthFromFlow, inducedFlow, median, rotation, rotationFlow, sampleFlow, type FlowParams } from './inducedFlow'

const I = rotation(0)
const base: FlowParams = { yaw: 0, tx: 0.05, tz: 0, zNear: 2, zFar: 4, yawErr: 0 }

describe('induced flow', () => {
  it('a sideways move of b gives flow of f b / Z to the left (the camera moves right, the scene slides left)', () => {
    const f = inducedFlow(320, 240, 2, I, [-0.02, 0, 0])
    expect(f[0]).toBeCloseTo(-(F_PX * 0.02) / 2, 9)
    expect(f[1]).toBeCloseTo(0, 9)
    const g = inducedFlow(100, 400, 5, I, [-0.2, 0, 0])
    expect(g[0]).toBeCloseTo(-(F_PX * 0.2) / 5, 9)
  })
  it('pure rotation does not depend on depth', () => {
    const R = rotation(2, 1)
    const a = inducedFlow(500, 100, 1, R, [0, 0, 0])
    const b = inducedFlow(500, 100, 50, R, [0, 0, 0])
    expect(a[0]).toBeCloseTo(b[0], 9)
    expect(a[1]).toBeCloseTo(b[1], 9)
    expect(rotationFlow(500, 100, R)[0]).toBeCloseTo(a[0], 9)
  })
  it('a small yaw of 1 degree moves the image centre by about f tan(1 deg)', () => {
    const f = rotationFlow(320, 240, rotation(1))
    expect(f[0]).toBeCloseTo(F_PX * Math.tan(Math.PI / 180), 6)
  })
  it('total flow is the rotation part plus the translation part', () => {
    const s = sampleFlow({ ...base, yaw: 3, tz: 0.1 })
    for (const x of s) {
      expect(x.rot[0] + x.trans[0]).toBeCloseTo(x.total[0], 9)
      expect(x.rot[1] + x.trans[1]).toBeCloseTo(x.total[1], 9)
    }
  })
  it('recovers depth when the rotation is right and fails when it is wrong by a degree', () => {
    const ok = sampleFlow(base)
    expect(Math.max(...ok.map((x) => Math.abs(x.relDepthErr)))).toBeLessThan(0.01)
    const bad = sampleFlow({ ...base, yawErr: 1 })
    expect(median(bad.map((x) => Math.abs(x.relDepthErr)))).toBeGreaterThan(0.3)
  })
  it('depthFromFlow inverts the model', () => {
    const t: [number, number, number] = [-0.05, 0, 0]
    const obs = inducedFlow(200, 300, 3.3, I, t)
    expect(depthFromFlow(200, 300, obs, I, t)).toBeCloseTo(3.3, 1)
  })
})
