import { gaussian, rng, type Vec2 } from '../../../../components'

export type Pt = readonly [number, number]

const rad = (deg: number) => (deg * Math.PI) / 180

/** A tilted Gaussian cloud: standard normals scaled by (s1, s2) and rotated by tilt degrees. Deterministic for a seed. */
export function makeCloud(n: number, s1: number, s2: number, tiltDeg: number, seed = 7): Pt[] {
  const r = rng(seed)
  const c = Math.cos(rad(tiltDeg))
  const s = Math.sin(rad(tiltDeg))
  const out: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = gaussian(r) * s1
    const b = gaussian(r) * s2
    out.push([a * c - b * s, a * s + b * c])
  }
  return out
}

export const meanOf = (pts: readonly Pt[]): Vec2 => {
  const n = pts.length || 1
  return [pts.reduce((a, p) => a + p[0], 0) / n, pts.reduce((a, p) => a + p[1], 0) / n]
}

export const center = (pts: readonly Pt[]): Pt[] => {
  const m = meanOf(pts)
  return pts.map((p) => [p[0] - m[0], p[1] - m[1]] as const)
}

export type Pca2 = { mean: Vec2; l1: number; l2: number; angleDeg: number; u1: Vec2; u2: Vec2; total: number }

/** PCA of a 2D cloud by the closed form for a symmetric 2x2 matrix. Variances use n - 1. */
export function pca2(pts: readonly Pt[]): Pca2 {
  const mean = meanOf(pts)
  const n = Math.max(1, pts.length - 1)
  let a = 0
  let b = 0
  let d = 0
  for (const p of pts) {
    const x = p[0] - mean[0]
    const y = p[1] - mean[1]
    a += x * x
    b += x * y
    d += y * y
  }
  a /= n
  b /= n
  d /= n
  const half = (a + d) / 2
  const rad2 = Math.hypot((a - d) / 2, b)
  const l1 = half + rad2
  const l2 = Math.max(0, half - rad2)
  let th = 0.5 * Math.atan2(2 * b, a - d)
  let angleDeg = (th * 180) / Math.PI
  angleDeg = ((angleDeg % 180) + 180) % 180
  th = rad(angleDeg)
  const u1: Vec2 = [Math.cos(th), Math.sin(th)]
  const u2: Vec2 = [-Math.sin(th), Math.cos(th)]
  return { mean, l1, l2, angleDeg, u1, u2, total: a + d }
}

/** Sample variance (n - 1) of the shadows of the points on the unit direction at angle thetaDeg. */
export function varianceAlong(pts: readonly Pt[], thetaDeg: number): number {
  const m = meanOf(pts)
  const c = Math.cos(rad(thetaDeg))
  const s = Math.sin(rad(thetaDeg))
  let acc = 0
  for (const p of pts) {
    const t = (p[0] - m[0]) * c + (p[1] - m[1]) * s
    acc += t * t
  }
  return acc / Math.max(1, pts.length - 1)
}

/** Mean squared distance from the points to the line through their mean at angle thetaDeg, summed (n - 1 scale). */
export function leftoverAlong(pts: readonly Pt[], thetaDeg: number): number {
  const m = meanOf(pts)
  const c = Math.cos(rad(thetaDeg))
  const s = Math.sin(rad(thetaDeg))
  let acc = 0
  for (const p of pts) {
    const x = p[0] - m[0]
    const y = p[1] - m[1]
    const perp = -x * s + y * c
    acc += perp * perp
  }
  return acc / Math.max(1, pts.length - 1)
}

/** Variance curve over 0..179 degrees, for the small plot. */
export const varianceCurve = (pts: readonly Pt[], step = 5): number[] => {
  const out: number[] = []
  for (let a = 0; a < 180; a += step) out.push(varianceAlong(pts, a))
  return out
}

// ---------- symmetric eigen solver (Jacobi) and SVD of a small image ----------

/** Eigenvalues (descending) and eigenvectors (columns of V, as V[row][col]) of a symmetric matrix by cyclic Jacobi rotations. */
export function jacobiEigen(S: readonly (readonly number[])[]): { w: number[]; V: number[][] } {
  const n = S.length
  const A = S.map((r) => r.slice())
  const V: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j): number => (i === j ? 1 : 0)))
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j]
    if (off < 1e-22) break
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-30) continue
        const theta = (A[q][q] - A[p][p]) / (2 * A[p][q])
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const akp = A[k][p]
          const akq = A[k][q]
          A[k][p] = c * akp - s * akq
          A[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k]
          const aqk = A[q][k]
          A[p][k] = c * apk - s * aqk
          A[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k][p]
          const vkq = V[k][q]
          V[k][p] = c * vkp - s * vkq
          V[k][q] = s * vkp + c * vkq
        }
      }
    }
  }
  const order = A.map((_, i) => i).sort((i, j) => A[j][j] - A[i][i])
  return { w: order.map((i) => A[i][i]), V: V.map((row) => order.map((j) => row[j])) }
}

export type SmallSvd = { s: number[]; U: number[][]; V: number[][]; rows: number; cols: number }

/** Thin SVD of an m x n matrix (m >= n is not required) through the eigenvectors of the smaller Gram matrix. */
export function smallSvd(M: readonly (readonly number[])[]): SmallSvd {
  const m = M.length
  const n = M[0].length
  const G = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      let a = 0
      for (let k = 0; k < m; k++) a += M[k][i] * M[k][j]
      return a
    }),
  )
  const { w, V } = jacobiEigen(G)
  const s = w.map((x) => Math.sqrt(Math.max(0, x)))
  const U = Array.from({ length: m }, () => new Array<number>(n).fill(0))
  for (let j = 0; j < n; j++) {
    if (s[j] < 1e-9) continue
    for (let i = 0; i < m; i++) {
      let a = 0
      for (let k = 0; k < n; k++) a += M[i][k] * V[k][j]
      U[i][j] = a / s[j]
    }
  }
  return { s, U, V, rows: m, cols: n }
}

/** Rank-k reconstruction sum_{i<k} s_i u_i v_i^T. */
export function lowRank(svd: SmallSvd, k: number): number[][] {
  const out = Array.from({ length: svd.rows }, () => new Array<number>(svd.cols).fill(0))
  for (let t = 0; t < Math.min(k, svd.s.length); t++) {
    const st = svd.s[t]
    for (let i = 0; i < svd.rows; i++) {
      const ui = svd.U[i][t] * st
      if (ui === 0) continue
      for (let j = 0; j < svd.cols; j++) out[i][j] += ui * svd.V[j][t]
    }
  }
  return out
}

/** Share of the squared singular values kept by the first k (the explained variance when columns are centered). */
export const keptShare = (s: readonly number[], k: number): number => {
  const tot = s.reduce((a, x) => a + x * x, 0)
  if (tot === 0) return 1
  return s.slice(0, k).reduce((a, x) => a + x * x, 0) / tot
}

export type ImageKind = 'scene' | 'noisy' | 'noise'
export const IMG = 32

/** Synthetic 32 x 32 grayscale images with values in [0, 1]. */
export function makeImage(kind: ImageKind): number[][] {
  const r = rng(11)
  const img = Array.from({ length: IMG }, (_, y) =>
    Array.from({ length: IMG }, (_, x) => {
      const u = x / (IMG - 1)
      const v = y / (IMG - 1)
      const ramp = 0.25 + 0.35 * u + 0.15 * v
      const disc = Math.hypot(u - 0.65, v - 0.4) < 0.22 ? 0.35 : 0
      const stripe = 0.12 * Math.sin(2 * Math.PI * 3 * u)
      const bar = v > 0.75 && v < 0.88 ? -0.18 : 0
      return ramp + disc + stripe + bar
    }),
  )
  if (kind === 'scene') return img
  if (kind === 'noisy') return img.map((row) => row.map((p) => p + 0.09 * gaussian(r)))
  return img.map((row) => row.map(() => 0.5 + 0.2 * gaussian(r)))
}

/** Subtract each column's mean (PCA centering) from a matrix given as rows. */
export function centerColumns(M: readonly (readonly number[])[]): number[][] {
  const n = M[0].length
  const means = new Array<number>(n).fill(0)
  for (const row of M) for (let j = 0; j < n; j++) means[j] += row[j] / M.length
  return M.map((row) => row.map((x, j) => x - means[j]))
}

/** Relative squared Frobenius error between two matrices. */
export function relError(A: readonly (readonly number[])[], B: readonly (readonly number[])[]): number {
  let num = 0
  let den = 0
  for (let i = 0; i < A.length; i++)
    for (let j = 0; j < A[0].length; j++) {
      num += (A[i][j] - B[i][j]) ** 2
      den += A[i][j] ** 2
    }
  return den === 0 ? 0 : num / den
}

// ---------- two classes along the minor axis ----------

export type Labeled = { p: Pt; cls: 0 | 1 }

/** Two classes: wide nuisance spread along tilted axis 1 (s1), classes separated by +-gap along the perpendicular axis (s2 spread). */
export function makeClasses(n: number, s1: number, s2: number, gap: number, tiltDeg: number, seed = 5): Labeled[] {
  const r = rng(seed)
  const c = Math.cos(rad(tiltDeg))
  const s = Math.sin(rad(tiltDeg))
  const out: Labeled[] = []
  for (let i = 0; i < n; i++) {
    const cls = (i % 2) as 0 | 1
    const a = gaussian(r) * s1
    const b = gaussian(r) * s2 + (cls === 0 ? -gap : gap)
    out.push({ p: [a * c - b * s, a * s + b * c], cls })
  }
  return out
}

/** Best accuracy of a single threshold on the 1D scores (either sign). */
export function bestThresholdAccuracy(scores: readonly number[], labels: readonly number[]): number {
  const idx = scores.map((_, i) => i).sort((i, j) => scores[i] - scores[j])
  const n = scores.length
  const ones = labels.reduce((a, l) => a + l, 0)
  // threshold after the k smallest: predict class 1 above
  let best = 0
  let onesBelow = 0
  for (let k = 0; k <= n; k++) {
    if (k > 0) onesBelow += labels[idx[k - 1]]
    const zerosBelow = k - onesBelow
    const correct = zerosBelow + (ones - onesBelow)
    best = Math.max(best, correct, n - correct)
  }
  return best / n
}

/** Project labeled points on the unit direction at angle (deg) through the mean and return 1D scores. */
export function scoresAlong(pts: readonly Pt[], thetaDeg: number): number[] {
  const m = meanOf(pts)
  const c = Math.cos(rad(thetaDeg))
  const s = Math.sin(rad(thetaDeg))
  return pts.map((p) => (p[0] - m[0]) * c + (p[1] - m[1]) * s)
}
