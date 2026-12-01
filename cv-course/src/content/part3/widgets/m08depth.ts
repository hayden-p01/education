import { backproject, cameraCenter, lookAt, makeK, matVec, project, transpose, type Mat3, type Vec3 } from '../../../components/geom'

export const W = 64
export const H = 48
export const TRUE_FX = 56
export const CX = (W - 1) / 2
export const CY = (H - 1) / 2
/** The relative model output is d = (Z - T0) / S0, so the true alignment is s = S0, t = T0. */
export const S0 = 2
export const T0 = 0.5
export const MAX_RANGE = 7
export const BOX_EDGE = 0.6
export const BOX_CENTER: [number, number] = [-0.55, 1.2]
export const SPHERE = { c: [0.9, 1.9, 0.45] as Vec3, r: 0.45 }

/** Scene objects: 0 invalid, 1 floor, 2 box, 3 sphere. Camera: world z up, camera 1.6 m up, pitched down. */
export const CAM_C: Vec3 = [0, -3, 1.6]
export const CAM_TARGET: Vec3 = [0, 1, 0.2]

export type Scene = { Z: Float64Array; id: Uint8Array; boxFront: Uint8Array }

export function trueK(): Mat3 {
  return makeK(TRUE_FX, TRUE_FX, CX, CY)
}

export function cameraPose() {
  return lookAt(CAM_C, CAM_TARGET)
}

/** Ray-cast the scene. Depth is Z along the optical axis (ray direction has camera z = 1). */
export function buildScene(): Scene {
  const { R } = cameraPose()
  const Rt = transpose(R)
  const Z = new Float64Array(W * H)
  const id = new Uint8Array(W * H)
  const boxFront = new Uint8Array(W * H)
  const h = BOX_EDGE / 2
  const lo = [BOX_CENTER[0] - h, BOX_CENTER[1] - h, 0]
  const hi = [BOX_CENTER[0] + h, BOX_CENTER[1] + h, BOX_EDGE]
  for (let v = 0; v < H; v++)
    for (let u = 0; u < W; u++) {
      const r = [(u - CX) / TRUE_FX, (v - CY) / TRUE_FX, 1]
      const d = matVec(Rt, r)
      let best = Infinity
      let which = 0
      let front = 0
      if (d[2] < -1e-9) {
        const t = -CAM_C[2] / d[2]
        if (t > 0) { best = t; which = 1 }
      }
      // box (slab method)
      let t0 = -Infinity
      let t1 = Infinity
      let axisIn = -1
      for (let a = 0; a < 3; a++) {
        if (Math.abs(d[a]) < 1e-12) {
          if (CAM_C[a] < lo[a] || CAM_C[a] > hi[a]) { t0 = Infinity; break }
          continue
        }
        const ta = (lo[a] - CAM_C[a]) / d[a]
        const tb = (hi[a] - CAM_C[a]) / d[a]
        const tn = Math.min(ta, tb)
        const tf = Math.max(ta, tb)
        if (tn > t0) { t0 = tn; axisIn = a }
        t1 = Math.min(t1, tf)
      }
      if (t0 <= t1 && t0 > 0 && t0 < best) { best = t0; which = 2; front = axisIn === 1 ? 1 : 0 }
      // sphere
      const oc = CAM_C.map((c, i) => c - SPHERE.c[i])
      const b = oc[0] * d[0] + oc[1] * d[1] + oc[2] * d[2]
      const dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]
      const cc = oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - SPHERE.r ** 2
      const disc = b * b - dd * cc
      if (disc >= 0) {
        const t = (-b - Math.sqrt(disc)) / dd
        if (t > 0 && t < best) { best = t; which = 3; front = 0 }
      }
      const i = v * W + u
      if (which && best <= MAX_RANGE) { Z[i] = best; id[i] = which; boxFront[i] = which === 2 ? front : 0 }
    }
  return { Z, id, boxFront }
}

/** What a relative (affine-invariant) model would output: d = (Z - T0) / S0. */
export function relativeDepth(scene: Scene): Float64Array {
  return scene.Z.map((z, i) => (scene.id[i] ? (z - T0) / S0 : 0))
}

/** Least squares for min over s, t of sum (s d_i + t - z_i)^2, via the 2x2 normal equations. */
export function alignScaleShift(d: ArrayLike<number>, z: ArrayLike<number>): { s: number; t: number } {
  const n = d.length
  let sd = 0, sz = 0, sdd = 0, sdz = 0
  for (let i = 0; i < n; i++) { sd += d[i]; sz += z[i]; sdd += d[i] * d[i]; sdz += d[i] * z[i] }
  const det = n * sdd - sd * sd
  if (Math.abs(det) < 1e-12) return { s: 1, t: (sz - sd) / Math.max(1, n) }
  return { s: (n * sdz - sd * sz) / det, t: (sdd * sz - sd * sdz) / det }
}

/** Deterministic anchor pixels (sparse "LiDAR" samples) spread over valid pixels. */
export function anchorPixels(scene: Scene, count = 24): number[] {
  const valid: number[] = []
  scene.id.forEach((k, i) => { if (k) valid.push(i) })
  const out: number[] = []
  for (let k = 0; k < count; k++) out.push(valid[Math.floor(((k + 0.5) * valid.length) / count)])
  return out
}

export type Pt = { X: number; Y: number; Z: number; id: number }

/** Back-project every valid pixel with metric depth s d + t and focal length fx, into the WORLD frame. */
export function cloudWorld(scene: Scene, rel: Float64Array, s: number, t: number, fx: number): Pt[] {
  const K = makeK(fx, fx, CX, CY)
  const { R, t: tv } = cameraPose()
  const Rt = transpose(R)
  const pts: Pt[] = []
  for (let v = 0; v < H; v++)
    for (let u = 0; u < W; u++) {
      const i = v * W + u
      if (!scene.id[i]) continue
      const Zm = s * rel[i] + t
      if (Zm <= 0.05) continue
      const Xc = backproject(K, u, v, Zm)
      const p = matVec(Rt, [Xc[0] - tv[0], Xc[1] - tv[1], Xc[2] - tv[2]])
      pts.push({ X: p[0], Y: p[1], Z: p[2], id: scene.id[i] })
    }
  return pts
}

/** Box front-face width: back-project the left and right pixel edges of the box front face on its middle row. */
export function boxEdgeEstimate(scene: Scene, rel: Float64Array, s: number, t: number, fx: number): number | null {
  const K = makeK(fx, fx, CX, CY)
  const rows = new Map<number, number[]>()
  for (let i = 0; i < W * H; i++) if (scene.boxFront[i]) { const v = Math.floor(i / W); (rows.get(v) ?? rows.set(v, []).get(v)!).push(i % W) }
  let bestV = -1, bestLen = 0
  rows.forEach((us, v) => { if (us.length > bestLen) { bestLen = us.length; bestV = v } })
  if (bestV < 0) return null
  const us = rows.get(bestV)!
  const uL = Math.min(...us), uR = Math.max(...us)
  const zL = s * rel[bestV * W + uL] + t, zR = s * rel[bestV * W + uR] + t
  if (zL <= 0 || zR <= 0) return null
  const a = backproject(K, uL - 0.5, bestV, zL)
  const b = backproject(K, uR + 0.5, bestV, zR)
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

/** Orbit camera around a target. azimuth 0 sits behind the original camera. Returns pose for geom.project. */
export function orbitPose(azDeg: number, elDeg = 22, radius = 7.5, target: Vec3 = [0, 1.4, 0.4]) {
  const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180
  const C: Vec3 = [target[0] + radius * Math.sin(az) * Math.cos(el), target[1] - radius * Math.cos(az) * Math.cos(el), target[2] + radius * Math.sin(el)]
  const { R, t } = lookAt(C, target)
  return { R, t, C: cameraCenter(R, t) }
}

export function orbitProject(pts: { X: number; Y: number; Z: number }[], azDeg: number, f = 330, cx = 240, cy = 150) {
  const { R, t } = orbitPose(azDeg)
  const K = makeK(f, f, cx, cy)
  return pts
    .map((p, i) => ({ i, ...project(K, R, t, [p.X, p.Y, p.Z]) }))
    .filter((q) => q.z > 0.1)
    .sort((a, b) => b.z - a.z)
}

export function medianAbsDepthError(scene: Scene, rel: Float64Array, s: number, t: number): number {
  const e: number[] = []
  for (let i = 0; i < W * H; i++) if (scene.id[i]) e.push(Math.abs(s * rel[i] + t - scene.Z[i]))
  e.sort((a, b) => a - b)
  return e.length ? e[Math.floor(e.length / 2)] : 0
}
