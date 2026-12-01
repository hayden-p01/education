/**
 * Geometry and numerics helpers shared by every widget. Pure TypeScript, no dependencies.
 * Conventions: docs/CONVENTIONS.md (OpenCV camera axes x right, y down, z forward; X_c = R X_w + t; C = -R^T t;
 * pixels (u, v) with v down; matrices act on column vectors; angles in radians).
 */

export type Vec2 = [number, number]
export type Vec3 = [number, number, number]
/** 3x3 matrix, row-major: m[row][col]. */
export type Mat3 = number[][]
/** 3x4 projection matrix P = K [R | t]. */
export type Mat34 = number[][]
export type Box = [number, number, number, number]
export type Distortion = { k1?: number; k2?: number; p1?: number; p2?: number; k3?: number }

// ---------- linear algebra ----------

/** Identity matrix. */
export const identity3 = (): Mat3 => [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
/** Matrix product A B for any compatible sizes. */
export const matMul = (A: number[][], B: number[][]): number[][] =>
  A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)))
/** Matrix-vector product A v. */
export const matVec = (A: number[][], v: number[]): number[] => A.map((row) => row.reduce((s, a, k) => s + a * v[k], 0))
/** Transpose. */
export const transpose = (A: number[][]): number[][] => A[0].map((_, j) => A.map((row) => row[j]))
/** Dot product. */
export const dot = (a: number[], b: number[]): number => a.reduce((s, x, i) => s + x * b[i], 0)
/** Euclidean norm. */
export const norm = (a: number[]): number => Math.hypot(...a)
/** Unit vector in the direction of a (returns a copy of a if it is zero). */
export const normalize = <T extends number[]>(a: T): T => {
  const n = norm(a)
  return (n > 0 ? a.map((x) => x / n) : [...a]) as T
}
/** Cross product a x b. */
export const cross = (a: number[], b: number[]): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Skew-symmetric matrix [t]x so that [t]x v = t x v. */
export const skew = (t: number[]): Mat3 => [
  [0, -t[2], t[1]],
  [t[2], 0, -t[0]],
  [-t[1], t[0], 0],
]
/** Determinant of a 3x3 matrix. */
export const det3 = (m: Mat3): number =>
  m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
/** Inverse of a 3x3 matrix (throws if singular). */
export function inv3(m: Mat3): Mat3 {
  const d = det3(m)
  if (Math.abs(d) < 1e-300) throw new Error('inv3: singular matrix')
  const c = (r1: number, c1: number, r2: number, c2: number) => m[r1][c1] * m[r2][c2] - m[r1][c2] * m[r2][c1]
  return [
    [c(1, 1, 2, 2) / d, -c(0, 1, 2, 2) / d, c(0, 1, 1, 2) / d],
    [-c(1, 0, 2, 2) / d, c(0, 0, 2, 2) / d, -c(0, 0, 1, 2) / d],
    [c(1, 0, 2, 1) / d, -c(0, 0, 2, 1) / d, c(0, 0, 1, 1) / d],
  ]
}
/** Scale a matrix by a number. */
export const scaleMat = (A: number[][], s: number): number[][] => A.map((r) => r.map((x) => x * s))
/** Divide a homogeneous 3-vector by its last entry; null when it is at infinity. */
export const dehomog = (p: number[]): Vec2 | null => (Math.abs(p[2]) < 1e-12 ? null : [p[0] / p[2], p[1] / p[2]])

/**
 * Eigen-decomposition of a symmetric n x n matrix by cyclic Jacobi rotations (fine for n <= 9).
 * Returns eigenvalues ascending and `vectors[k]` = unit eigenvector for `values[k]`.
 */
export function symEig(A: number[][]): { values: number[]; vectors: number[][] } {
  const n = A.length
  const a = A.map((r) => [...r])
  const v: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] * a[i][j]
    if (off < 1e-30) break
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-300) continue
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q])
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const akp = a[k][p]
          const akq = a[k][q]
          a[k][p] = c * akp - s * akq
          a[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p][k]
          const aqk = a[q][k]
          a[p][k] = c * apk - s * aqk
          a[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k][p]
          const vkq = v[k][q]
          v[k][p] = c * vkp - s * vkq
          v[k][q] = s * vkp + c * vkq
        }
      }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i][i] - a[j][j])
  return { values: order.map((i) => a[i][i]), vectors: order.map((i) => v.map((row) => row[i])) }
}

// ---------- rotations ----------

/** Rotation about x by `a` radians. */
export const rotX = (a: number): Mat3 => [
  [1, 0, 0],
  [0, Math.cos(a), -Math.sin(a)],
  [0, Math.sin(a), Math.cos(a)],
]
/** Rotation about y by `a` radians. */
export const rotY = (a: number): Mat3 => [
  [Math.cos(a), 0, Math.sin(a)],
  [0, 1, 0],
  [-Math.sin(a), 0, Math.cos(a)],
]
/** Rotation about z by `a` radians. */
export const rotZ = (a: number): Mat3 => [
  [Math.cos(a), -Math.sin(a), 0],
  [Math.sin(a), Math.cos(a), 0],
  [0, 0, 1],
]
/** R = Rz(roll) Rx(pitch) Ry(yaw), the widget Euler convention. */
export const rotYPR = (yaw: number, pitch: number, roll: number): Mat3 => matMul(rotZ(roll), matMul(rotX(pitch), rotY(yaw)))
/** Axis-angle vector omega (angle = |omega|) to rotation matrix, same as cv2.Rodrigues. */
export function rodrigues(omega: number[]): Mat3 {
  const th = norm(omega)
  if (th < 1e-12) return identity3()
  const K = skew(omega.map((x) => x / th))
  const K2 = matMul(K, K)
  const s = Math.sin(th)
  const c = 1 - Math.cos(th)
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) + s * K[i][j] + c * K2[i][j]))
}
/**
 * World-to-camera pose for a camera at `C` looking at `target` (OpenCV axes: x right, y down, z forward).
 * `upHint` is the world "up" direction (default +Z). Returns { R, t } with t = -R C.
 */
export function lookAt(C: Vec3, target: Vec3, upHint: Vec3 = [0, 0, 1]): { R: Mat3; t: Vec3 } {
  const z = normalize(target.map((x, i) => x - C[i]) as Vec3)
  let x = cross([-upHint[0], -upHint[1], -upHint[2]], z) // down x forward = right
  if (norm(x) < 1e-9) x = cross(Math.abs(z[0]) < 0.9 ? [-1, 0, 0] : [0, -1, 0], z)
  x = normalize(x)
  const y = cross(z, x)
  const R = [x, y, z]
  return { R, t: matVec(R, C.map((c) => -c)) as Vec3 }
}

// ---------- camera ----------

/** Intrinsics matrix K. */
export const makeK = (fx: number, fy: number, cx: number, cy: number, s = 0): Mat3 => [
  [fx, s, cx],
  [0, fy, cy],
  [0, 0, 1],
]
/** World point to camera frame: X_c = R X_w + t. */
export const toCamera = (R: Mat3, t: number[], Xw: number[]): Vec3 => {
  const r = matVec(R, Xw)
  return [r[0] + t[0], r[1] + t[1], r[2] + t[2]]
}
/** Project a camera-frame point. Returns pixel (u, v) and depth z; callers cull z <= 0. */
export const projectCam = (K: Mat3, Xc: number[]): { u: number; v: number; z: number } => {
  const z = Xc[2]
  return { u: (K[0][0] * Xc[0] + K[0][1] * Xc[1]) / z + K[0][2], v: (K[1][1] * Xc[1]) / z + K[1][2], z }
}
/** Project a world point with K, R, t. */
export const project = (K: Mat3, R: Mat3, t: number[], Xw: number[]) => projectCam(K, toCamera(R, t, Xw))
/** Back-project pixel (u, v) at camera-frame depth Z to a camera-frame point. */
export const backproject = (K: Mat3, u: number, v: number, Z: number): Vec3 => {
  const y = (v - K[1][2]) / K[1][1]
  const x = (u - K[0][2] - K[0][1] * y) / K[0][0]
  return [x * Z, y * Z, Z]
}
/** Camera center in world coordinates: C = -R^T t. */
export const cameraCenter = (R: Mat3, t: number[]): Vec3 => matVec(transpose(R), t.map((x) => -x)) as Vec3
/** 3x4 projection matrix P = K [R | t]. */
export const projectionMatrix = (K: Mat3, R: Mat3, t: number[]): Mat34 => matMul(K, R.map((row, i) => [...row, t[i]]))
/** Apply OpenCV lens distortion to normalized coordinates (x, y) = (X/Z, Y/Z). */
export function distortNormalized(x: number, y: number, d: Distortion = {}): Vec2 {
  const { k1 = 0, k2 = 0, p1 = 0, p2 = 0, k3 = 0 } = d
  const r2 = x * x + y * y
  const rad = 1 + k1 * r2 + k2 * r2 * r2 + k3 * r2 * r2 * r2
  return [x * rad + 2 * p1 * x * y + p2 * (r2 + 2 * x * x), y * rad + p1 * (r2 + 2 * y * y) + 2 * p2 * x * y]
}
/** Invert distortNormalized by 20 fixed-point iterations (like cv2.undistortPoints with default criteria). */
export function undistortNormalized(xd: number, yd: number, d: Distortion = {}): Vec2 {
  const { k1 = 0, k2 = 0, p1 = 0, p2 = 0, k3 = 0 } = d
  let x = xd
  let y = yd
  for (let i = 0; i < 20; i++) {
    const r2 = x * x + y * y
    const rad = 1 + k1 * r2 + k2 * r2 * r2 + k3 * r2 * r2 * r2
    const dx = 2 * p1 * x * y + p2 * (r2 + 2 * x * x)
    const dy = p1 * (r2 + 2 * y * y) + 2 * p2 * x * y
    x = (xd - dx) / rad
    y = (yd - dy) / rad
  }
  return [x, y]
}

// ---------- two views ----------

/** Essential matrix E = [t]x R (X2 = R X1 + t). */
export const essential = (R: Mat3, t: number[]): Mat3 => matMul(skew(t), R)
/** Fundamental matrix F = K2^-T E K1^-1, so x2^T F x1 = 0 for pixels. */
export const fundamental = (K1: Mat3, K2: Mat3, R: Mat3, t: number[]): Mat3 =>
  matMul(transpose(inv3(K2)), matMul(essential(R, t), inv3(K1)))
/** Epipolar line (a, b, c) in image 2 for pixel x1 in image 1, normalized so a^2 + b^2 = 1: a u + b v + c = 0. Use F^T for the other direction. */
export function epiline(F: Mat3, x1: Vec2): Vec3 {
  const l = matVec(F, [x1[0], x1[1], 1])
  const n = Math.hypot(l[0], l[1]) || 1
  return [l[0] / n, l[1] / n, l[2] / n]
}
/** Epipoles as homogeneous 3-vectors: F e1 = 0 (in image 1) and F^T e2 = 0 (in image 2). Use dehomog for pixels. */
export function epipoles(F: Mat3): { e1: Vec3; e2: Vec3 } {
  const null0 = (M: number[][]) => symEig(matMul(transpose(M), M)).vectors[0] as Vec3
  return { e1: null0(F), e2: null0(transpose(F)) }
}
/** Linear (DLT) triangulation of one point from two 3x4 projection matrices and two pixels. Returns the 3D point. */
export function triangulateDLT(P1: Mat34, P2: Mat34, x1: Vec2, x2: Vec2): Vec3 {
  const rows = [
    P1[2].map((p, j) => x1[0] * p - P1[0][j]),
    P1[2].map((p, j) => x1[1] * p - P1[1][j]),
    P2[2].map((p, j) => x2[0] * p - P2[0][j]),
    P2[2].map((p, j) => x2[1] * p - P2[1][j]),
  ].map((r) => normalize(r))
  const X = symEig(matMul(transpose(rows), rows)).vectors[0]
  return [X[0] / X[3], X[1] / X[3], X[2] / X[3]]
}

// ---------- homography ----------

/** Apply a homography to a 2D point. */
export const applyH = (H: Mat3, p: Vec2): Vec2 => {
  const w = H[2][0] * p[0] + H[2][1] * p[1] + H[2][2]
  return [(H[0][0] * p[0] + H[0][1] * p[1] + H[0][2]) / w, (H[1][0] * p[0] + H[1][1] * p[1] + H[1][2]) / w]
}
function hartley(pts: Vec2[]): { T: Mat3; q: Vec2[] } {
  const n = pts.length
  const mx = pts.reduce((s, p) => s + p[0], 0) / n
  const my = pts.reduce((s, p) => s + p[1], 0) / n
  const md = pts.reduce((s, p) => s + Math.hypot(p[0] - mx, p[1] - my), 0) / n || 1
  const s = Math.SQRT2 / md
  const T: Mat3 = [
    [s, 0, -s * mx],
    [0, s, -s * my],
    [0, 0, 1],
  ]
  return { T, q: pts.map((p) => [s * (p[0] - mx), s * (p[1] - my)] as Vec2) }
}
/** Homography with dst ~ H src from n >= 4 correspondences: Hartley-normalized DLT, smallest eigenvector of A^T A. Scaled so H[2][2] = 1 when possible. */
export function homographyDLT(src: Vec2[], dst: Vec2[]): Mat3 {
  if (src.length < 4 || src.length !== dst.length) throw new Error('homographyDLT: need >= 4 matching points')
  const a = hartley(src)
  const b = hartley(dst)
  const A: number[][] = []
  for (let i = 0; i < src.length; i++) {
    const [x, y] = a.q[i]
    const [u, v] = b.q[i]
    A.push([-x, -y, -1, 0, 0, 0, u * x, u * y, u])
    A.push([0, 0, 0, -x, -y, -1, v * x, v * y, v])
  }
  const h = symEig(matMul(transpose(A), A)).vectors[0]
  const Hn: Mat3 = [h.slice(0, 3), h.slice(3, 6), h.slice(6, 9)]
  const H = matMul(inv3(b.T), matMul(Hn, a.T))
  const s = Math.abs(H[2][2]) > 1e-12 ? H[2][2] : 1
  return scaleMat(H, 1 / s)
}
/** Homography induced by the plane n^T X1 = d between two cameras: K2 (R + t n^T / d) K1^-1 (maps image 1 to image 2). */
export const planeHomography = (K1: Mat3, K2: Mat3, R: Mat3, t: number[], n: number[], d: number): Mat3 => {
  const M = R.map((row, i) => row.map((r, j) => r + (t[i] * n[j]) / d))
  return matMul(K2, matMul(M, inv3(K1)))
}
/** Homography from a planar target (Z_w = 0) to the image: H = K [r1 r2 t]. */
export const homographyFromPlanarPose = (K: Mat3, R: Mat3, t: number[]): Mat3 =>
  matMul(K, [
    [R[0][0], R[0][1], t[0]],
    [R[1][0], R[1][1], t[1]],
    [R[2][0], R[2][1], t[2]],
  ])

// ---------- robust fitting ----------

/** Iterations needed to draw at least one all-inlier sample of size s with probability p, given inlier ratio w. */
export const ransacIterations = (p: number, w: number, s: number): number => Math.ceil(Math.log(1 - p) / Math.log(1 - w ** s))
/**
 * Generic RANSAC. `fit` builds a model from `sampleSize` items (null if degenerate), `error` is the residual of one item.
 * Returns the model with the most inliers (ties broken by lower summed error) and the inlier indices into `data`.
 */
export function ransac<T, M>(o: {
  data: T[]
  sampleSize: number
  fit: (sample: T[]) => M | null
  error: (model: M, item: T) => number
  threshold: number
  iterations: number
  rng: () => number
}): { model: M | null; inliers: number[] } {
  const { data, sampleSize, fit, error, threshold, iterations, rng: r } = o
  let best: { model: M | null; inliers: number[]; cost: number } = { model: null, inliers: [], cost: Infinity }
  if (data.length < sampleSize) return { model: null, inliers: [] }
  for (let it = 0; it < iterations; it++) {
    const idx = new Set<number>()
    while (idx.size < sampleSize) idx.add(Math.floor(r() * data.length))
    const model = fit([...idx].map((i) => data[i]))
    if (model == null) continue
    const inliers: number[] = []
    let cost = 0
    data.forEach((d, i) => {
      const e = error(model, d)
      if (e < threshold) {
        inliers.push(i)
        cost += e
      }
    })
    if (inliers.length > best.inliers.length || (inliers.length === best.inliers.length && cost < best.cost)) best = { model, inliers, cost }
  }
  return { model: best.model, inliers: best.inliers }
}

// ---------- misc ----------

/** Seeded PRNG (mulberry32): returns a function giving numbers in [0, 1). */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Standard normal sample (Box-Muller) from a uniform generator. */
export function gaussian(r: () => number): number {
  const u = 1 - r()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())
}
/** Clamp x to [lo, hi]. */
export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))
/** Linear interpolation a + (b - a) t. */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
/** Intersection over union of boxes [x1, y1, x2, y2] in continuous coordinates. */
export function iou(a: Box, b: Box): number {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0])
  const h = Math.min(a[3], b[3]) - Math.max(a[1], b[1])
  if (w <= 0 || h <= 0) return 0
  const inter = w * h
  const union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
  return union > 0 ? inter / union : 0
}
/**
 * Minimum-cost assignment for a rectangular cost matrix (padded internally with zeros).
 * Returns, for each row, the assigned column, or -1 when the row got a padding column (more rows than columns).
 */
export function hungarian(cost: number[][]): number[] {
  const rows = cost.length
  const cols = rows ? cost[0].length : 0
  const n = Math.max(rows, cols)
  const c = (i: number, j: number) => (i <= rows && j <= cols ? cost[i - 1][j - 1] : 0)
  const u = new Array(n + 1).fill(0)
  const v = new Array(n + 1).fill(0)
  const p = new Array(n + 1).fill(0)
  const way = new Array(n + 1).fill(0)
  for (let i = 1; i <= n; i++) {
    p[0] = i
    let j0 = 0
    const minv = new Array(n + 1).fill(Infinity)
    const used = new Array(n + 1).fill(false)
    do {
      used[j0] = true
      const i0 = p[j0]
      let delta = Infinity
      let j1 = 0
      for (let j = 1; j <= n; j++)
        if (!used[j]) {
          const cur = c(i0, j) - u[i0] - v[j]
          if (cur < minv[j]) {
            minv[j] = cur
            way[j] = j0
          }
          if (minv[j] < delta) {
            delta = minv[j]
            j1 = j
          }
        }
      for (let j = 0; j <= n; j++)
        if (used[j]) {
          u[p[j]] += delta
          v[j] -= delta
        } else minv[j] -= delta
      j0 = j1
    } while (p[j0] !== 0)
    do {
      const j1 = way[j0]
      p[j0] = p[j1]
      j0 = j1
    } while (j0)
  }
  const out = new Array(rows).fill(-1)
  for (let j = 1; j <= n; j++) if (p[j] >= 1 && p[j] <= rows && j <= cols) out[p[j] - 1] = j - 1
  return out
}
