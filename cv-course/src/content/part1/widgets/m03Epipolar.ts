import {
  cameraCenter, dehomog, epiline, epipoles, essential, fundamental, makeK, matMul, matVec, project, rng, rotY, transpose,
  type Mat3, type Vec2, type Vec3,
} from '../../../components/geom'

export const VIEW_W = 320
export const VIEW_H = 240
/** Both cameras share K. fx = fy = 300 px gives a 56 degree horizontal field of view on a 320 px wide view. */
export const K_EPI: Mat3 = makeK(300, 300, 160, 120)

/** A small 3D point set in camera-1 coordinates (x right, y down, z forward), seeded. */
export function makeScene(seed = 4, n = 22): Vec3[] {
  const r = rng(seed)
  const pts: Vec3[] = []
  for (let i = 0; i < n; i++) pts.push([(r() - 0.5) * 2.2, (r() - 0.5) * 1.5, 2.2 + r() * 3])
  return pts
}

export type Cam2 = { tx: number; tz: number; yawDeg: number }
export const DEFAULT_CAM2: Cam2 = { tx: -0.4, tz: -0.8, yawDeg: 0 }

export type Pose = { R: Mat3; t: Vec3 }
/** Camera 2 pose: X2 = R X1 + t with R = Ry(yaw) and t = (tx, 0, tz). Its centre in camera-1 coordinates is C2 = -R^T t. */
export const poseOf = (c: Cam2): Pose => ({ R: rotY((c.yawDeg * Math.PI) / 180), t: [c.tx, 0, c.tz] })

export type TwoView = {
  R: Mat3; t: Vec3; E: Mat3; F: Mat3
  /** F scaled to unit Frobenius norm. */
  Fn: Mat3
  x1: ({ u: number; v: number; z: number })[]
  x2: ({ u: number; v: number; z: number })[]
  e1: Vec2 | null
  e2: Vec2 | null
  C2: Vec3
}

export function twoView(points: Vec3[], cam: Cam2): TwoView {
  const { R, t } = poseOf(cam)
  const I: Mat3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  const E = essential(R, t)
  const F = fundamental(K_EPI, K_EPI, R, t)
  const fro = Math.sqrt(F.flat().reduce((s, x) => s + x * x, 0)) || 1
  const Fn = F.map((r) => r.map((x) => x / fro))
  const ep = epipoles(F)
  return {
    R, t, E, F, Fn,
    x1: points.map((X) => project(K_EPI, I, [0, 0, 0], X)),
    x2: points.map((X) => project(K_EPI, R, t, X)),
    e1: dehomog(ep.e1),
    e2: dehomog(ep.e2),
    C2: cameraCenter(R, t),
  }
}

/** Residual x2^T F x1 of a pixel pair. */
export function residual(F: Mat3, x1: Vec2, x2: Vec2): number {
  const l = matVec(F, [x1[0], x1[1], 1])
  return l[0] * x2[0] + l[1] * x2[1] + l[2]
}
/** Distance in pixels from x to the line (a, b, c) with a^2 + b^2 = 1. */
export const distToLine = (l: Vec3, x: Vec2): number => Math.abs(l[0] * x[0] + l[1] * x[1] + l[2])

/** Clip the line a u + b v + c = 0 to the box [0, w] x [0, h]; returns the two end points or null. */
export function clipLine(l: Vec3, w: number, h: number): [Vec2, Vec2] | null {
  const pts: Vec2[] = []
  const [a, b, c] = l
  if (Math.abs(b) > 1e-9)
    for (const u of [0, w]) {
      const v = -(a * u + c) / b
      if (v >= -1e-6 && v <= h + 1e-6) pts.push([u, v])
    }
  if (Math.abs(a) > 1e-9)
    for (const v of [0, h]) {
      const u = -(b * v + c) / a
      if (u >= -1e-6 && u <= w + 1e-6) pts.push([u, v])
    }
  if (pts.length < 2) return null
  let best: [Vec2, Vec2] = [pts[0], pts[1]]
  let d = -1
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const dd = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
    if (dd > d) { d = dd; best = [pts[i], pts[j]] }
  }
  return best
}

/** Epipolar line in image 1 of the pixel x2: l1 = F^T x2, normalized. */
export function epilineFrom2(F: Mat3, x2: Vec2): Vec3 {
  const l = matVec(transpose(F), [x2[0], x2[1], 1])
  const n = Math.hypot(l[0], l[1]) || 1
  return [l[0] / n, l[1] / n, l[2] / n]
}

export { epiline, matMul }
