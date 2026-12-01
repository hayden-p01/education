import { describe, expect, it } from 'vitest'
import { dot, epiline, matVec, norm, transpose } from '../../../components/geom'
import { DEFAULT_CAM2, clipLine, distToLine, epilineFrom2, makeScene, residual, twoView } from './m03Epipolar'

describe('epipolar explorer', () => {
  const pts = makeScene()
  for (const cam of [DEFAULT_CAM2, { tx: -0.7, tz: 0.3, yawDeg: 12 }, { tx: 0.5, tz: -0.2, yawDeg: -15 }]) {
    const tv = twoView(pts, cam)
    it(`x2^T F x1 = 0 and the line passes through the match ${JSON.stringify(cam)}`, () => {
      pts.forEach((_, i) => {
        const a = tv.x1[i]
        const b = tv.x2[i]
        if (a.z <= 0 || b.z <= 0) return
        expect(Math.abs(residual(tv.Fn, [a.u, a.v], [b.u, b.v]))).toBeLessThan(1e-9)
        expect(distToLine(epiline(tv.F, [a.u, a.v]), [b.u, b.v])).toBeLessThan(1e-6)
        expect(distToLine(epilineFrom2(tv.F, [b.u, b.v]), [a.u, a.v])).toBeLessThan(1e-6)
      })
    })
    it(`epipoles satisfy F e1 = 0 and F^T e2 = 0 ${JSON.stringify(cam)}`, () => {
      if (tv.e1) expect(norm(matVec(tv.F, [tv.e1[0], tv.e1[1], 1])) / norm(tv.F.flat())).toBeLessThan(1e-6)
      if (tv.e2) expect(norm(matVec(transpose(tv.F), [tv.e2[0], tv.e2[1], 1])) / norm(tv.F.flat())).toBeLessThan(1e-6)
    })
  }
  it('e2 is the image of camera 1 centre, K t', () => {
    const tv = twoView(pts, DEFAULT_CAM2)
    const p = matVec([[300, 0, 160], [0, 300, 120], [0, 0, 1]], tv.t)
    expect(tv.e2![0]).toBeCloseTo(p[0] / p[2], 4)
    expect(tv.e2![1]).toBeCloseTo(p[1] / p[2], 4)
    expect(dot(tv.C2, [1, 0, 0])).toBeCloseTo(0.4, 9)
  })
  it('clips a line to the view', () => {
    const seg = clipLine([0, 1, -100], 320, 240)!
    expect(seg[0][1]).toBeCloseTo(100, 9)
  })
})
