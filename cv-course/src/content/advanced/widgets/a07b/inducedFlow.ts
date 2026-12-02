export type Mat3 = [number, number, number, number, number, number, number, number, number]
export type Vec3 = [number, number, number]

export const F_PX = 500
export const IMG_W = 640
export const IMG_H = 480
const cx = IMG_W / 2
const cy = IMG_H / 2

const mul = (A: Mat3, v: Vec3): Vec3 => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]]

/** Rotation about the camera y axis (yaw), degrees, then about x (pitch). X2 = R X1. */
export function rotation(yawDeg: number, pitchDeg = 0): Mat3 {
  const a = (yawDeg * Math.PI) / 180
  const b = (pitchDeg * Math.PI) / 180
  const Ry: Mat3 = [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)]
  const Rx: Mat3 = [1, 0, 0, 0, Math.cos(b), -Math.sin(b), 0, Math.sin(b), Math.cos(b)]
  const c = (A: Mat3, B: Mat3): Mat3 => {
    const o = new Array(9).fill(0) as number[]
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) o[3 * i + j] += A[3 * i + k] * B[3 * k + j]
    return o as Mat3
  }
  return c(Rx, Ry)
}

/** Depth ramp: far at the top of the image (v = 0), near at the bottom, like a table seen from above at an angle. */
export const rampDepth = (v: number, zNear: number, zFar: number): number => zFar + ((zNear - zFar) * v) / IMG_H

/** Back-project (u, v) with depth Z: the ray direction scaled so that the z component is Z. */
export const backproject = (u: number, v: number, Z: number): Vec3 => [((u - cx) * Z) / F_PX, ((v - cy) * Z) / F_PX, Z]
const project = (X: Vec3): [number, number] => [(F_PX * X[0]) / X[2] + cx, (F_PX * X[1]) / X[2] + cy]

/** Flow of a pixel (u, v) at depth Z when the camera moves by X2 = R X1 + t: back-project, move, reproject, subtract. */
export function inducedFlow(u: number, v: number, Z: number, R: Mat3, t: Vec3): [number, number] {
  const X1 = backproject(u, v, Z)
  const X2 = mul(R, X1)
  const p = project([X2[0] + t[0], X2[1] + t[1], X2[2] + t[2]])
  return [p[0] - u, p[1] - v]
}

/** The rotation-only part: reproject with depth 1 and no translation. It does not depend on Z. */
export function rotationFlow(u: number, v: number, R: Mat3): [number, number] {
  return inducedFlow(u, v, 1, R, [0, 0, 0])
}

/**
 * Depth from flow when the translation t is known and the rotation estimate is Rhat (maybe wrong).
 * Search the depth whose predicted flow is closest to the observed flow, coarse log grid then a local refinement.
 */
export function depthFromFlow(u: number, v: number, observed: [number, number], Rhat: Mat3, t: Vec3): number {
  const cost = (Z: number): number => {
    const f = inducedFlow(u, v, Z, Rhat, t)
    return (f[0] - observed[0]) ** 2 + (f[1] - observed[1]) ** 2
  }
  let best = 0.3
  let bc = Infinity
  for (let i = 0; i <= 120; i++) {
    const Z = 0.3 * Math.pow(100, i / 120)
    const c = cost(Z)
    if (c < bc) {
      bc = c
      best = Z
    }
  }
  const lo = best * 0.96
  for (let i = 0; i <= 48; i++) {
    const Z = lo + (best * 0.08 * i) / 48
    const c = cost(Z)
    if (c < bc) {
      bc = c
      best = Z
    }
  }
  return best
}

export type FlowParams = { yaw: number; tx: number; tz: number; zNear: number; zFar: number; yawErr: number }
export type FlowSample = { u: number; v: number; Z: number; total: [number, number]; rot: [number, number]; trans: [number, number]; relDepthErr: number }

export const GRID_U = 10
export const GRID_V = 7

/** Sample the flow on a grid. tx and tz are the camera motion in metres (camera moves right by tx, forward by tz). */
export function sampleFlow(p: FlowParams): FlowSample[] {
  const R = rotation(p.yaw)
  const Rhat = rotation(p.yaw + p.yawErr)
  // The camera moves by (tx, 0, tz) in its own frame, so a world point shifts by the opposite: X2 = R X1 + t with R = I would give t = -(tx, 0, tz).
  const t: Vec3 = [-p.tx, 0, -p.tz]
  const out: FlowSample[] = []
  for (let j = 0; j < GRID_V; j++) {
    for (let i = 0; i < GRID_U; i++) {
      const u = ((i + 0.5) * IMG_W) / GRID_U
      const v = ((j + 0.5) * IMG_H) / GRID_V
      const Z = rampDepth(v, p.zNear, p.zFar)
      const total = inducedFlow(u, v, Z, R, t)
      const rot = rotationFlow(u, v, R)
      const trans: [number, number] = [total[0] - rot[0], total[1] - rot[1]]
      const tn = Math.hypot(t[0], t[2])
      const Zest = tn < 1e-9 ? Z : depthFromFlow(u, v, total, Rhat, t)
      out.push({ u, v, Z, total, rot, trans, relDepthErr: tn < 1e-9 ? 0 : Zest / Z - 1 })
    }
  }
  return out
}

export const maxFlow = (s: FlowSample[], pick: (x: FlowSample) => [number, number]): number => Math.max(0, ...s.map((x) => Math.hypot(...pick(x))))
export const median = (a: number[]): number => {
  const b = [...a].sort((x, y) => x - y)
  return b.length ? b[Math.floor(b.length / 2)] : 0
}
