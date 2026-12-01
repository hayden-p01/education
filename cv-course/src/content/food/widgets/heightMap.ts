import { backproject, cross, toCamera, dot, gaussian, lookAt, makeK, matVec, norm, normalize, ransac, rng, symEig, transpose, type Mat3, type Vec3 } from '../../../components/geom'

export const W = 64
export const H = 48
export const F = 100
export const K = makeK(F, F, (W - 1) / 2, (H - 1) / 2)
export const DIST = 380

export type Plane = { n: Vec3; c: number }
export type Scene = { a: number; h: number }

/** Analytic volume of a spherical cap with base radius a and height h (mm^3). */
export const capVolume = (a: number, h: number) => (Math.PI * h * (3 * a * a + h * h)) / 6

/** Camera at distance DIST from (0, 0, h/2), pitch degrees above the table (90 = overhead). World: table is z = 0, z up. */
export function camera(pitchDeg: number, h: number) {
  const p = (Math.min(pitchDeg, 89.9) * Math.PI) / 180 // lookAt needs a non-vertical view direction
  const tgt: Vec3 = [0, 0, h / 2]
  const C: Vec3 = [tgt[0], tgt[1] - DIST * Math.cos(p), tgt[2] + DIST * Math.sin(p)]
  return { C, ...lookAt(C, tgt, [0, 0, 1]) }
}

/** Ray-cast a depth map Z (camera-frame depth, mm) of a spherical cap on the table. mask[i] = pixel sees the cap. */
export function render(s: Scene, pitchDeg: number) {
  const cam = camera(pitchDeg, s.h)
  const Rt = transpose(cam.R)
  const Rs = (s.a * s.a + s.h * s.h) / (2 * s.h)
  const cs: Vec3 = [0, 0, s.h - Rs]
  const Z = new Float64Array(W * H)
  const mask = new Uint8Array(W * H)
  for (let v = 0; v < H; v++)
    for (let u = 0; u < W; u++) {
      const dc = [(u - K[0][2]) / F, (v - K[1][2]) / F, 1]
      const dw = matVec(Rt, dc)
      const oc = [cam.C[0] - cs[0], cam.C[1] - cs[1], cam.C[2] - cs[2]]
      const A = dot(dw, dw)
      const B = dot(dw, oc)
      const Cc = dot(oc, oc) - Rs * Rs
      const disc = B * B - A * Cc
      let sHit = -cam.C[2] / dw[2]
      if (disc > 0) {
        const s1 = (-B - Math.sqrt(disc)) / A
        if (s1 > 0 && cam.C[2] + s1 * dw[2] >= 0) {
          sHit = s1
          mask[v * W + u] = 1
        }
      }
      Z[v * W + u] = sHit // dc has z = 1, so the ray parameter is the camera-frame depth
    }
  return { Z, mask, cam }
}

/** Plane in the camera frame from a world plane n_w . X + c = 0: n_c = R n_w, c_c = c - n_c . t. */
export function planeToCamera(R: Mat3, t: number[], nw: Vec3, cw: number): Plane {
  const n = matVec(R, nw) as Vec3
  return { n, c: cw - dot(n, t) }
}

/** Rotate unit vector n about axis (unit) by angle (rad), Rodrigues. */
function rotAbout(n: Vec3, axis: Vec3, ang: number): Vec3 {
  const k = cross(axis, n)
  const d = dot(axis, n)
  return normalize(n.map((x, i) => x * Math.cos(ang) + k[i] * Math.sin(ang) + axis[i] * d * (1 - Math.cos(ang))) as Vec3)
}

/** Perturb the plane normal by tiltDeg about the camera x axis, keeping the plane through the point where the optical axis meets the table. */
export function tiltPlane(pl: Plane, tiltDeg: number, pivot: Vec3): Plane {
  const n = rotAbout(pl.n, [1, 0, 0], (tiltDeg * Math.PI) / 180)
  return { n, c: -dot(n, pivot) }
}

/** Least-squares plane through points (smallest eigenvector of the covariance), normal oriented to the +side of `toward`. */
export function fitPlaneLS(pts: Vec3[], toward: Vec3): Plane {
  const m = pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((x) => x / pts.length) as Vec3
  const C = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (const p of pts) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += (p[i] - m[i]) * (p[j] - m[j])
  const { vectors } = symEig(C) // ascending eigenvalues: vectors[0] is the plane normal
  let n = normalize(vectors[0] as Vec3)
  if (dot(n, toward) < 0) n = n.map((x) => -x) as Vec3
  return { n, c: -dot(n, m) }
}

/** RANSAC plane fit (3-point samples, then least squares on the inliers). `toward` is a camera-side direction for the sign. */
export function fitPlaneRansac(pts: Vec3[], thresh: number, seed: number, toward: Vec3): { plane: Plane; inliers: number } {
  const res = ransac<Vec3, Plane>({
    data: pts,
    sampleSize: 3,
    fit: ([p, q, r]) => {
      const nn = cross(q.map((x, i) => x - p[i]), r.map((x, i) => x - p[i]))
      if (norm(nn) < 1e-9) return null
      const n = normalize(nn as Vec3)
      return { n, c: -dot(n, p) }
    },
    error: (pl, p) => Math.abs(dot(pl.n, p) + pl.c),
    threshold: thresh,
    iterations: 150,
    rng: rng(seed),
  })
  if (!res.model) return { plane: { n: [0, 0, 1], c: 0 }, inliers: 0 }
  return { plane: fitPlaneLS(res.inliers.map((i) => pts[i]), toward), inliers: res.inliers.length }
}

export type Integrated = {
  height: Float64Array
  /** footprint sum, V = sum h A with A = (Z/fx)(Z/fy) r_z / |n . r| */
  vol: number
  /** base-plane area element from neighbouring pixels (mesh integration) */
  volMesh: number
}

/** Height map h = n.X + c per pixel and the two volume sums over the mask. */
export function integrate(Z: ArrayLike<number>, mask: Uint8Array, pl: Plane): Integrated {
  const P = new Array<Vec3>(W * H)
  const height = new Float64Array(W * H)
  for (let v = 0; v < H; v++)
    for (let u = 0; u < W; u++) {
      const i = v * W + u
      const X = backproject(K, u, v, Z[i])
      const h = dot(pl.n, X) + pl.c
      height[i] = h
      P[i] = [X[0] - h * pl.n[0], X[1] - h * pl.n[1], X[2] - h * pl.n[2]]
    }
  let vol = 0
  let volMesh = 0
  for (let v = 0; v < H; v++)
    for (let u = 0; u < W; u++) {
      const i = v * W + u
      if (!mask[i]) continue
      const X = backproject(K, u, v, Z[i])
      const rn = norm(X)
      const nr = Math.abs(dot(pl.n, X)) / rn
      const A = ((Z[i] / F) * (Z[i] / F) * (X[2] / rn)) / Math.max(nr, 1e-6)
      vol += Math.max(height[i], 0) * A
      if (u > 0 && u < W - 1 && v > 0 && v < H - 1) {
        const du = P[i + 1].map((x, k) => (x - P[i - 1][k]) / 2)
        const dv = P[i + W].map((x, k) => (x - P[i - W][k]) / 2)
        volMesh += Math.max(height[i], 0) * norm(cross(du, dv))
      }
    }
  return { height, vol, volMesh }
}

export type RunIn = { tilt: number; noise: number; pitch: number; fit: boolean; seed?: number }
export type Run = { vol: number; volMesh: number; truth: number; err: number; errMesh: number; height: Float64Array; mask: Uint8Array; plane: Plane; tiltFound: number; maxH: number }

/** Full run: render, add depth noise, pick the plane, integrate. */
export function run(s: Scene, o: RunIn): Run {
  const { Z, mask, cam } = render(s, o.pitch)
  const r = rng(o.seed ?? 11)
  const Zn = Z.map((z) => z + o.noise * gaussian(r))
  const truePlane = planeToCamera(cam.R, cam.t, [0, 0, 1], 0)
  let plane: Plane
  if (o.fit) {
    // table pixels outside a dilated mask, back-projected from the noisy depth
    const near = new Uint8Array(W * H)
    for (let v = 0; v < H; v++)
      for (let u = 0; u < W; u++)
        if (mask[v * W + u]) for (let dv = -3; dv <= 3; dv++) for (let du = -3; du <= 3; du++) {
          const uu = u + du
          const vv = v + dv
          if (uu >= 0 && uu < W && vv >= 0 && vv < H) near[vv * W + uu] = 1
        }
    const pts: Vec3[] = []
    for (let v = 0; v < H; v += 1) for (let u = 0; u < W; u += 1) if (!near[v * W + u]) pts.push(backproject(K, u, v, Zn[v * W + u]))
    plane = fitPlaneRansac(pts, Math.max(1.5, 2.5 * o.noise), s.a * 31 + 5, truePlane.n).plane
  } else {
    // a fit anchored on table pixels behind the plate pivots there: tilt about the camera x axis through world point (0, 90, 0)
    plane = tiltPlane(truePlane, o.tilt, toCamera(cam.R, cam.t, [0, 90, 0]))
  }
  const r2 = integrate(Zn, mask, plane)
  const truth = capVolume(s.a, s.h)
  const tiltFound = (Math.acos(Math.min(1, Math.max(-1, dot(plane.n, truePlane.n)))) * 180) / Math.PI
  let maxH = 0
  for (let i = 0; i < W * H; i++) if (mask[i]) maxH = Math.max(maxH, r2.height[i])
  return { vol: r2.vol, volMesh: r2.volMesh, truth, err: r2.vol / truth - 1, errMesh: r2.volMesh / truth - 1, height: r2.height, mask, plane, tiltFound, maxH }
}
