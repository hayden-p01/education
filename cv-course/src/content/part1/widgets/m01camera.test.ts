import { describe, expect, it } from 'vitest'
import { distortNormalized } from '../../../components/geom'
import { CUBE_EDGES, DEFAULT_CAM, HILITE, camFromParams, cameraAxes, cubeVertices, distortionName, dollyZ, fovDeg, gridLines, edgeSegment, inImage, projectVertices } from './m01camera'

describe('camera playground', () => {
  it('default camera has K, R = I and t = 0', () => {
    const { K, R, t } = camFromParams(DEFAULT_CAM)
    expect(K[0][0]).toBe(500)
    expect(K[1][1]).toBe(500)
    expect(R[0][0]).toBeCloseTo(1)
    expect(t.map((x) => Math.abs(x))).toEqual([0, 0, 0])
  })
  it('t is not the camera position: C = -R^T t', () => {
    const p = { ...DEFAULT_CAM, yawDeg: 20, pitchDeg: -10, X: 1, Y: 0.5, Z: -1 }
    const { R, t, C } = camFromParams(p)
    const back = [0, 1, 2].map((j) => -[0, 1, 2].reduce((s, i) => s + R[i][j] * t[i], 0))
    back.forEach((v, i) => expect(v).toBeCloseTo(C[i], 9))
    expect(Math.hypot(...t)).toBeCloseTo(Math.hypot(...C), 9) // same length, different vector
  })
  it('projects the cube center to a pixel right of the principal point', () => {
    const verts = cubeVertices()
    expect(verts).toHaveLength(8)
    expect(CUBE_EDGES).toHaveLength(12)
    const q = projectVertices(DEFAULT_CAM, [[0.3, 0, 4]])[0]
    expect(q.u).toBeCloseTo(500 * 0.3 / 4 + 320)
    expect(q.v).toBeCloseTo(240)
    expect(inImage(projectVertices(DEFAULT_CAM, verts)[HILITE])).toBe(true)
  })
  it('culls points behind the camera', () => {
    const q = projectVertices({ ...DEFAULT_CAM, Z: 6 }, cubeVertices())
    expect(q.every((x) => !x.visible)).toBe(true)
  })
  it('positive pitch looks down (toward +Y)', () => {
    const { R } = camFromParams({ ...DEFAULT_CAM, pitchDeg: 20 })
    expect(cameraAxes(R).forward[1]).toBeGreaterThan(0.3)
  })
  it('fov and dolly zoom', () => {
    expect(fovDeg(500)).toBeCloseTo(65.2, 1)
    const wide = projectVertices({ ...DEFAULT_CAM, fx: 500 }, [[0.5, 0, 4]])[0].u - 320
    const zoomed = projectVertices({ ...DEFAULT_CAM, fx: 1000, Z: dollyZ(1000) }, [[0.5, 0, 4]])[0].u - 320
    expect(zoomed).toBeCloseTo(wide, 6)
  })
})

describe('edge clipping', () => {
  it('keeps edges in front, drops edges behind, clips straddling edges', () => {
    expect(edgeSegment(DEFAULT_CAM, [0, 0, 3], [1, 0, 3])).not.toBeNull()
    expect(edgeSegment(DEFAULT_CAM, [0, 0, -3], [1, 0, -4])).toBeNull()
    const s = edgeSegment(DEFAULT_CAM, [0, 0, 3], [1, 0, -3])!
    expect(s.every(Number.isFinite)).toBe(true)
  })
})

describe('distortion grid', () => {
  it('k1 < 0 pulls points toward the center (barrel), k1 > 0 pushes outward', () => {
    expect(Math.hypot(...distortNormalized(0.5, 0.3, { k1: -0.3 }))).toBeLessThan(Math.hypot(0.5, 0.3))
    expect(Math.hypot(...distortNormalized(0.5, 0.3, { k1: 0.3 }))).toBeGreaterThan(Math.hypot(0.5, 0.3))
    expect(distortionName(-0.2)).toBe('barrel')
    expect(distortionName(0.2)).toBe('pincushion')
    expect(distortionName(0)).toBe('none')
  })
  it('the undistorted grid is straight and the center line is fixed', () => {
    const lines = gridLines({ k1: -0.3 }, false)
    expect(lines).toHaveLength(17 + 13)
    const ax = lines.find((l) => l.kind === 'v' && l.axis)!
    expect(ax.pts.every(([u]) => Math.abs(u - 320) < 1e-9)).toBe(true)
    const d = gridLines({ k1: -0.3 }, true).find((l) => l.kind === 'v' && l.axis)!
    expect(d.pts.every(([u]) => Math.abs(u - 320) < 1e-9)).toBe(true)
  })
})
