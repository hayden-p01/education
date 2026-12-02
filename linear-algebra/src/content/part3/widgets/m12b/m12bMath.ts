import { gaussian, rng } from '../../../../components'

/** Dense matrix as rows. */
export type Mtx = number[][]

export type Svd = { U: Mtx; S: number[]; V: Mtx }

/** Thin SVD of an m x n matrix (m >= n) by one-sided Jacobi. Columns of U and V are returned as columns (U[i][j]). */
export function svdJacobi(A: Mtx): Svd {
  const m = A.length
  const n = A[0].length
  const W = A.map((r) => r.slice())
  const V: Mtx = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  for (let sweep = 0; sweep < 40; sweep++) {
    let rotated = false
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        let alpha = 0
        let beta = 0
        let gamma = 0
        for (let i = 0; i < m; i++) {
          alpha += W[i][p] * W[i][p]
          beta += W[i][q] * W[i][q]
          gamma += W[i][p] * W[i][q]
        }
        if (Math.abs(gamma) <= 1e-14 * Math.sqrt(alpha * beta) || gamma === 0) continue
        rotated = true
        const zeta = (beta - alpha) / (2 * gamma)
        const t = Math.sign(zeta || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = c * t
        for (let i = 0; i < m; i++) {
          const a = W[i][p]
          const b = W[i][q]
          W[i][p] = c * a - s * b
          W[i][q] = s * a + c * b
        }
        for (let i = 0; i < n; i++) {
          const a = V[i][p]
          const b = V[i][q]
          V[i][p] = c * a - s * b
          V[i][q] = s * a + c * b
        }
      }
    }
    if (!rotated) break
  }
  const norms = Array.from({ length: n }, (_, j) => Math.sqrt(W.reduce((acc, r) => acc + r[j] * r[j], 0)))
  const order = norms.map((_, j) => j).sort((a, b) => norms[b] - norms[a])
  const S = order.map((j) => norms[j])
  const U = W.map((r) => order.map((j, k) => (S[k] > 1e-300 ? r[j] / norms[j] : 0)))
  const Vs = V.map((r) => order.map((j) => r[j]))
  return { U, S, V: Vs }
}

/** Sum of the first k rank-1 pieces sigma_i u_i v_i^T. */
export function lowRank(svd: Svd, k: number): Mtx {
  const m = svd.U.length
  const n = svd.V.length
  const out: Mtx = Array.from({ length: m }, () => new Array<number>(n).fill(0))
  const kk = Math.min(k, svd.S.length)
  for (let r = 0; r < kk; r++) {
    const s = svd.S[r]
    for (let i = 0; i < m; i++) {
      const ui = svd.U[i][r] * s
      if (ui === 0) continue
      const row = out[i]
      for (let j = 0; j < n; j++) row[j] += ui * svd.V[j][r]
    }
  }
  return out
}

/** Numbers stored by a rank-k copy of an m x n matrix: k (m + n + 1). */
export const storedNumbers = (m: number, n: number, k: number) => k * (m + n + 1)

export type LowRankStats = { spectral: number; frobenius: number; relFrobenius: number; energyKept: number; stored: number; full: number }

/** Eckart-Young numbers from the singular values alone: spectral error s[k] (0-based), Frobenius error sqrt(tail sum of squares). */
export function lowRankStats(S: readonly number[], m: number, n: number, k: number): LowRankStats {
  const total = S.reduce((a, s) => a + s * s, 0)
  const tail = S.slice(k).reduce((a, s) => a + s * s, 0)
  return {
    spectral: k < S.length ? S[k] : 0,
    frobenius: Math.sqrt(tail),
    relFrobenius: Math.sqrt(tail / total),
    energyKept: 1 - tail / total,
    stored: storedNumbers(m, n, k),
    full: m * n,
  }
}

export type ImageKind = 'scene' | 'stripes' | 'noise'
export const IMAGE_SIZE = 32

/** Deterministic test images with values in [0, 1]. */
export function makeImage(kind: ImageKind, n = IMAGE_SIZE): Mtx {
  const r = rng(12)
  const img: Mtx = []
  for (let i = 0; i < n; i++) {
    const row: number[] = []
    for (let j = 0; j < n; j++) {
      const y = (i + 0.5) / n
      const x = (j + 0.5) / n
      let v: number
      if (kind === 'scene') {
        v = 0.18 + 0.3 * x + 0.1 * y
        if ((x - 0.32) ** 2 + (y - 0.4) ** 2 < 0.2 ** 2) v += 0.45
        if (x > 0.58 && x < 0.86 && y > 0.55 && y < 0.82) v -= 0.12
        if (y > 0.12 && y < 0.2 && x > 0.5 && x < 0.9) v += 0.3
      } else if (kind === 'stripes') {
        v = 0.5 + 0.28 * Math.sin(2 * Math.PI * 3 * x) + 0.18 * Math.cos(2 * Math.PI * 2 * y + 1) * Math.sin(2 * Math.PI * x)
      } else {
        v = 0.5 + 0.3 * gaussian(r)
      }
      row.push(Math.min(1, Math.max(0, v)))
    }
    img.push(row)
  }
  return img
}

/* ---------- pseudo-inverse noise widget ---------- */

export const PINV_SIGMA = [3, 1, 0.1, 0.003] as const
const rotXY = (n: number, a: number, b: number, t: number): Mtx => {
  const R: Mtx = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  R[a][a] = Math.cos(t)
  R[a][b] = -Math.sin(t)
  R[b][a] = Math.sin(t)
  R[b][b] = Math.cos(t)
  return R
}
const matMul = (A: Mtx, B: Mtx): Mtx => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)))
/** Fixed orthogonal 4 x 4 matrices (products of plane rotations). */
export const PINV_U: Mtx = matMul(matMul(rotXY(4, 0, 1, 0.5), rotXY(4, 1, 2, 0.9)), rotXY(4, 2, 3, 0.7))
export const PINV_V: Mtx = matMul(matMul(rotXY(4, 0, 2, 0.4), rotXY(4, 1, 3, 1.1)), rotXY(4, 0, 3, 0.6))
/** Coefficients of the true solution in the right singular basis. */
export const PINV_C = [1, 1, 1, 1] as const
/** Fixed noise direction (unit vector in the data space). */
export const PINV_NOISE: readonly number[] = (() => {
  const r = rng(5)
  const v = [0, 0, 0, 0].map(() => gaussian(r))
  const len = Math.hypot(...v)
  return v.map((x) => x / len)
})()

export type PinvResult = {
  /** (u_i^T b) / sigma_i, before the cutoff */
  contrib: number[]
  /** kept after the cutoff (sigma_i >= cutoff) */
  kept: boolean[]
  /** coefficients of the solution in the V basis, with cut directions at 0 */
  coef: number[]
  /** distance between the solution and the true solution */
  error: number
  /** length of the solution */
  norm: number
  /** length of the residual |A x - b| */
  residual: number
}

const colDot = (M: Mtx, j: number, v: readonly number[]) => M.reduce((s, r, i) => s + r[j] * v[i], 0)

/** Pseudo-inverse solve with noise level `noise` on b and singular values below `cutoff` dropped. */
export function pinvSolve(noise: number, cutoff: number): PinvResult {
  const b0 = PINV_U.map((_, i) => PINV_SIGMA.reduce((s, sg, j) => s + PINV_U[i][j] * sg * PINV_C[j], 0))
  const b = b0.map((v, i) => v + noise * PINV_NOISE[i])
  const contrib = PINV_SIGMA.map((sg, j) => colDot(PINV_U, j, b) / sg)
  const kept = PINV_SIGMA.map((sg) => sg >= cutoff)
  const coef = contrib.map((c, j) => (kept[j] ? c : 0))
  const error = Math.hypot(...coef.map((c, j) => c - PINV_C[j]))
  const norm = Math.hypot(...coef)
  const Ax = PINV_U.map((_, i) => PINV_SIGMA.reduce((s, sg, j) => s + PINV_U[i][j] * sg * coef[j], 0))
  const residual = Math.hypot(...Ax.map((v, i) => v - b[i]))
  return { contrib, kept, coef, error, norm, residual }
}

/* ---------- Ah = 0 widget (2D) ---------- */

export type NullFit = {
  points: [number, number][]
  /** eigenvalues of A^T A, largest first */
  lam: [number, number]
  /** singular values */
  sigma: [number, number]
  /** angle (radians, in [0, pi)) of v1 and of v2 = the best h */
  angV1: number
  angV2: number
}

/** n points near a line through the origin (direction `lineDeg`), with Gaussian noise `noise` perpendicular to the line. */
export function nullPoints(noise: number, n = 14, lineDeg = 35): [number, number][] {
  const r = rng(21)
  const t = (lineDeg * Math.PI) / 180
  return Array.from({ length: n }, (_, i) => {
    const s = -1.9 + (3.8 * i) / (n - 1) + 0.15 * (r() - 0.5)
    const e = noise * gaussian(r)
    return [s * Math.cos(t) - e * Math.sin(t), s * Math.sin(t) + e * Math.cos(t)] as [number, number]
  })
}

export function fitNull(points: readonly (readonly [number, number])[]): NullFit {
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (const [x, y] of points) {
    sxx += x * x
    sxy += x * y
    syy += y * y
  }
  const mid = (sxx + syy) / 2
  const rad = Math.hypot((sxx - syy) / 2, sxy)
  const lam: [number, number] = [mid + rad, Math.max(0, mid - rad)]
  const a1 = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  const norm = (a: number) => ((a % Math.PI) + Math.PI) % Math.PI
  return { points: points.map((p) => [p[0], p[1]]), lam, sigma: [Math.sqrt(lam[0]), Math.sqrt(lam[1])], angV1: norm(a1), angV2: norm(a1 + Math.PI / 2) }
}

/** |A h| for h = (cos t, sin t). */
export function normAh(points: readonly (readonly [number, number])[], t: number): number {
  return Math.sqrt(points.reduce((s, [x, y]) => s + (x * Math.cos(t) + y * Math.sin(t)) ** 2, 0))
}

/* ---------- Kabsch ---------- */

/** Best rotation R (3 x 3 or d x d) with R p_i close to q_i for centered rows p, q: R = V diag(1,..,1,det) U^T for H = P^T Q = U S V^T. Uses the Jacobi SVD. */
export function kabsch2(P: readonly (readonly [number, number])[], Q: readonly (readonly [number, number])[]) {
  const H = [
    [0, 0],
    [0, 0],
  ]
  P.forEach((p, i) => {
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) H[a][b] += p[a] * Q[i][b]
  })
  const { U, V } = svdJacobi(H)
  const dUV = U[0][0] * U[1][1] - U[0][1] * U[1][0]
  const dV = V[0][0] * V[1][1] - V[0][1] * V[1][0]
  const d = Math.sign(dUV * dV) || 1
  // R = V diag(1, d) U^T
  const R = [
    [V[0][0] * U[0][0] + d * V[0][1] * U[0][1], V[0][0] * U[1][0] + d * V[0][1] * U[1][1]],
    [V[1][0] * U[0][0] + d * V[1][1] * U[0][1], V[1][0] * U[1][0] + d * V[1][1] * U[1][1]],
  ]
  return { R, angleDeg: (Math.atan2(R[1][0], R[0][0]) * 180) / Math.PI, d }
}

const SHAPE: [number, number][] = [
  [-1.0, -0.4],
  [-0.3, -0.9],
  [0.7, -0.6],
  [1.1, 0.2],
  [0.4, 0.9],
  [-0.4, 0.6],
]
export const TRUE_DEG = 40
const TRUE_T: [number, number] = [0.3, 0.2]

export function kabschScene() {
  const r = rng(8)
  const th = (TRUE_DEG * Math.PI) / 180
  const rot = ([x, y]: [number, number]): [number, number] => [Math.cos(th) * x - Math.sin(th) * y, Math.sin(th) * x + Math.cos(th) * y]
  const Q = SHAPE.map((p) => {
    const q = rot(p)
    return [q[0] + TRUE_T[0] + 0.05 * gaussian(r), q[1] + TRUE_T[1] + 0.05 * gaussian(r)] as [number, number]
  })
  const cp = [SHAPE.reduce((s, p) => s + p[0], 0) / SHAPE.length, SHAPE.reduce((s, p) => s + p[1], 0) / SHAPE.length]
  const cq = [Q.reduce((s, p) => s + p[0], 0) / Q.length, Q.reduce((s, p) => s + p[1], 0) / Q.length]
  const Pc = SHAPE.map((p) => [p[0] - cp[0], p[1] - cp[1]] as [number, number])
  const Qc = Q.map((p) => [p[0] - cq[0], p[1] - cq[1]] as [number, number])
  const k = kabsch2(Pc, Qc)
  const fitted = Pc.map(([x, y]) => [k.R[0][0] * x + k.R[0][1] * y + cq[0], k.R[1][0] * x + k.R[1][1] * y + cq[1]] as [number, number])
  return { P: SHAPE, Q, fitted, angleDeg: k.angleDeg }
}

