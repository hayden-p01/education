import { cameraCenter, distortNormalized, makeK, project, projectCam, toCamera, rotYPR, matVec, transpose, type Distortion, type Mat3, type Vec3 } from '../../../components/geom'

/** Camera playground parameters. Angles in degrees, positions in meters, f and c in pixels. */
export type CamParams = { fx: number; cx: number; cy: number; yawDeg: number; pitchDeg: number; X: number; Y: number; Z: number }

export const IMG_W = 640
export const IMG_H = 480
export const DEFAULT_CAM: CamParams = { fx: 500, cx: 320, cy: 240, yawDeg: 0, pitchDeg: 0, X: 0, Y: 0, Z: 0 }

const rad = (d: number) => (d * Math.PI) / 180

/** Unit cube side 1, centered at (0.3, 0, 4) in the world, turned 30 degrees about the world Y axis. World axes follow the OpenCV camera axes (x right, y down, z forward) so a camera with R = I looks along +Z. */
export function cubeVertices(center: Vec3 = [0.3, 0, 4], size = 1, turnDeg = 30): Vec3[] {
  const a = rad(turnDeg)
  const c = Math.cos(a)
  const s = Math.sin(a)
  const out: Vec3[] = []
  for (let i = 0; i < 8; i++) {
    const x = ((i & 1 ? 1 : -1) * size) / 2
    const y = ((i & 2 ? 1 : -1) * size) / 2
    const z = ((i & 4 ? 1 : -1) * size) / 2
    out.push([center[0] + c * x + s * z, center[1] + y, center[2] - s * x + c * z])
  }
  return out
}
export const CUBE_EDGES: [number, number][] = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
]
/** Index of the highlighted vertex. */
export const HILITE = 7

export function camFromParams(p: CamParams) {
  const K = makeK(p.fx, p.fx, p.cx, p.cy)
  const R = rotYPR(rad(p.yawDeg), rad(p.pitchDeg), 0)
  const C: Vec3 = [p.X, p.Y, p.Z]
  const t = matVec(R, C.map((x) => -x)) as Vec3 // t = -R C
  return { K, R, t, C }
}

export type Projected = { u: number; v: number; z: number; visible: boolean }

/** Project every vertex. `visible` is false behind the camera (z <= 0). */
export function projectVertices(p: CamParams, verts: Vec3[]): Projected[] {
  const { K, R, t } = camFromParams(p)
  return verts.map((X) => {
    const r = project(K, R, t, X)
    return { ...r, visible: r.z > 1e-6 }
  })
}

export const inImage = (q: Projected, W = IMG_W, H = IMG_H) => q.visible && q.u >= 0 && q.u <= W && q.v >= 0 && q.v <= H

/** Horizontal field of view in degrees: 2 atan(W / (2 fx)). */
export const fovDeg = (fx: number, W = IMG_W) => (2 * Math.atan(W / (2 * fx)) * 180) / Math.PI

/** Camera forward and right axes in world coordinates (rows of R). */
export function cameraAxes(R: Mat3) {
  return { right: R[0] as Vec3, down: R[1] as Vec3, forward: R[2] as Vec3 }
}

/** World direction of the pixel column u (in the camera x-z plane), unit length is not guaranteed. */
export function rayWorld(p: CamParams, u: number): Vec3 {
  const { K, R } = camFromParams(p)
  const d = [(u - K[0][2]) / K[0][0], 0, 1]
  return matVec(transpose(R), d) as Vec3
}

/** Dolly-zoom camera Z: keep the cube's apparent size constant while fx changes (reference fx0 at distance D0). */
export function dollyZ(fx: number, fx0 = 500, cubeZ = 4, D0 = 4) {
  return cubeZ - (D0 * fx) / fx0
}

// ---------- distortion grid ----------

export type GridLine = { pts: [number, number][]; kind: 'h' | 'v'; axis: boolean }
export const DIST_K = makeK(500, 500, 320, 240)

/** Polylines of a regular grid in normalized coordinates, mapped to pixels. `distort` toggles the lens model. */
export function gridLines(d: Distortion, distort: boolean, nx = 17, ny = 13, half: [number, number] = [0.8, 0.6], samples = 40): GridLine[] {
  const lines: GridLine[] = []
  const toPx = (x: number, y: number): [number, number] => {
    const [xd, yd] = distort ? distortNormalized(x, y, d) : [x, y]
    return [500 * xd + 320, 500 * yd + 240]
  }
  for (let i = 0; i < nx; i++) {
    const x = -half[0] + (2 * half[0] * i) / (nx - 1)
    const pts: [number, number][] = []
    for (let k = 0; k <= samples; k++) pts.push(toPx(x, -half[1] + (2 * half[1] * k) / samples))
    lines.push({ pts, kind: 'v', axis: Math.abs(x) < 1e-9 })
  }
  for (let j = 0; j < ny; j++) {
    const y = -half[1] + (2 * half[1] * j) / (ny - 1)
    const pts: [number, number][] = []
    for (let k = 0; k <= samples; k++) pts.push(toPx(-half[0] + (2 * half[0] * k) / samples, y))
    lines.push({ pts, kind: 'h', axis: Math.abs(y) < 1e-9 })
  }
  return lines
}

export function distortionName(k1: number, k2 = 0): string {
  if (Math.abs(k1) < 0.005 && Math.abs(k2) < 0.005) return 'none'
  if (Math.abs(k1) < 0.005) return k2 < 0 ? 'barrel (from k2)' : 'pincushion (from k2)'
  return k1 < 0 ? 'barrel' : 'pincushion'
}

/** Pixel displacement of a normalized point (x, y) caused by distortion. */
export function displacementPx(x: number, y: number, d: Distortion): number {
  const [xd, yd] = distortNormalized(x, y, d)
  return 500 * Math.hypot(xd - x, yd - y)
}


/** Pixel segment of the edge A-B, clipped to the plane z = near in camera coordinates. Returns null when both ends are behind the camera. */
export function edgeSegment(p: CamParams, A: Vec3, B: Vec3, near = 0.05): [number, number, number, number] | null {
  const { K, R, t } = camFromParams(p)
  let a = toCamera(R, t, A)
  let b = toCamera(R, t, B)
  if (a[2] < near && b[2] < near) return null
  if (a[2] < near || b[2] < near) {
    const s = (near - a[2]) / (b[2] - a[2])
    const m: Vec3 = [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1]), near]
    if (a[2] < near) a = m
    else b = m
  }
  const qa = projectCam(K, a)
  const qb = projectCam(K, b)
  return [qa.u, qa.v, qb.u, qb.v]
}
export { cameraCenter }
