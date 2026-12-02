// Pure math for the A2 widgets: Rayleigh quotient, SVD from A^T A, and low-rank competitors.
import { gaussian, rng, mul, transpose, type Mat2, type Vec2 } from '../../../../components'

export type Mat = number[][]
export type V3 = [number, number, number]

// ---------- symmetric eigenproblem (Jacobi), any small n ----------
/** Eigenvalues (descending) and unit eigenvectors (columns of V, so V[i][j] is entry i of eigenvector j). */
export function jacobiEig(S: Mat): { values: number[]; V: Mat } {
  const n = S.length
  const A = S.map((r) => r.slice())
  const V: Mat = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q]
    if (off < 1e-26) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q])
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1))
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
  return { values: order.map((i) => A[i][i]), V: V.map((row) => order.map((j) => row[j])) }
}

// ---------- dense helpers ----------
export const mm = (A: Mat, B: Mat): Mat => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)))
export const tr = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]))
export const sub = (A: Mat, B: Mat): Mat => A.map((r, i) => r.map((x, j) => x - B[i][j]))
export const fro = (A: Mat): number => Math.sqrt(A.reduce((s, r) => s + r.reduce((t, x) => t + x * x, 0), 0))
/** Spectral norm: square root of the largest eigenvalue of A^T A. */
export const spec = (A: Mat): number => Math.sqrt(Math.max(0, jacobiEig(mm(tr(A), A)).values[0]))

// ---------- Rayleigh quotient, 2x2 ----------
/** R(x) for S = [[a, b], [b, c]] and the unit vector at angle theta. */
export const rayleigh2 = (a: number, b: number, c: number, theta: number): number => {
  const x = Math.cos(theta)
  const y = Math.sin(theta)
  return a * x * x + 2 * b * x * y + c * y * y
}

/** Eigenvalues (largest first) and the angle of the top eigenvector. */
export function eigSym2(a: number, b: number, c: number): { l1: number; l2: number; th1: number } {
  const m = (a + c) / 2
  const r = Math.hypot((a - c) / 2, b)
  return { l1: m + r, l2: m - r, th1: 0.5 * Math.atan2(2 * b, a - c) }
}

/** The part of S x that is not along x, for a unit x: the sideways pull. Zero exactly at eigenvectors. */
export function sidePull2(a: number, b: number, c: number, theta: number): Vec2 {
  const x = Math.cos(theta)
  const y = Math.sin(theta)
  const sx = a * x + b * y
  const sy = b * x + c * y
  const r = sx * x + sy * y
  return [sx - r * x, sy - r * y]
}

// ---------- Rayleigh quotient, 3x3 ----------
export const SYM3: { id: string; label: string; S: Mat }[] = [
  { id: 'distinct', label: 'Three different eigenvalues', S: [[3, 1, 0.5], [1, 2, 0.3], [0.5, 0.3, 1]] },
  { id: 'low-tie', label: 'Two equal small eigenvalues', S: [[1 + 2 / 9, 4 / 9, 4 / 9], [4 / 9, 1 + 8 / 9, 8 / 9], [4 / 9, 8 / 9, 1 + 8 / 9]] },
  { id: 'top-tie', label: 'Two equal top eigenvalues', S: [[3 - 2 / 9, -4 / 9, -4 / 9], [-4 / 9, 3 - 8 / 9, -8 / 9], [-4 / 9, -8 / 9, 3 - 8 / 9]] },
]

export const unit3 = (az: number, el: number): V3 => [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)]
export const dot3 = (u: readonly number[], v: readonly number[]): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
export const matVec = (S: Mat, x: readonly number[]): V3 => [dot3(S[0], x), dot3(S[1], x), dot3(S[2], x)]
export const rayleigh3 = (S: Mat, x: V3): number => dot3(x, matVec(S, x)) / dot3(x, x)
export const toAzEl = (x: V3): [number, number] => {
  const n = Math.sqrt(dot3(x, x))
  return [((Math.atan2(x[1], x[0]) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), Math.asin(Math.max(-1, Math.min(1, x[2] / n)))]
}

/** Remove the component along v (a unit vector) and renormalize: the deflation step. */
export function deflate3(x: V3, v: V3): V3 {
  const d = dot3(x, v)
  const y: V3 = [x[0] - d * v[0], x[1] - d * v[1], x[2] - d * v[2]]
  const n = Math.sqrt(dot3(y, y))
  return n < 1e-12 ? [0, 0, 0] : [y[0] / n, y[1] / n, y[2] / n]
}

/** Gradient-free check used by the readout: size of S x - R x, the pull sideways. */
export function sidePull3(S: Mat, x: V3): number {
  const r = rayleigh3(S, x)
  const sx = matVec(S, x)
  return Math.hypot(sx[0] - r * x[0], sx[1] - r * x[1], sx[2] - r * x[2])
}

// ---------- SVD built from A^T A, 2x2 ----------
export type FromAtA = {
  AtA: Mat2
  lambda: [number, number]
  sigma: [number, number]
  v: [Vec2, Vec2]
  Av: [Vec2, Vec2]
  u: [Vec2, Vec2]
  /** max entry of |U^T U - I| */
  orthErr: number
  /** max entry of |U Sigma V^T - A| */
  reconErr: number
  rankDeficient: boolean
}

export function svdFromAtA(A: Mat2): FromAtA {
  const AtA = mul(transpose(A), A)
  const { l1, l2, th1 } = eigSym2(AtA[0], AtA[1], AtA[3])
  const v1: Vec2 = [Math.cos(th1), Math.sin(th1)]
  const v2: Vec2 = [-Math.sin(th1), Math.cos(th1)]
  const lam: [number, number] = [Math.max(0, l1), Math.max(0, l2)]
  const sigma: [number, number] = [Math.sqrt(lam[0]), Math.sqrt(lam[1])]
  const ap = (v: Vec2): Vec2 => [A[0] * v[0] + A[1] * v[1], A[2] * v[0] + A[3] * v[1]]
  const Av: [Vec2, Vec2] = [ap(v1), ap(v2)]
  const rankDeficient = sigma[1] < 1e-9 * Math.max(1, sigma[0])
  const u1: Vec2 = sigma[0] > 1e-12 ? [Av[0][0] / sigma[0], Av[0][1] / sigma[0]] : [1, 0]
  const u2: Vec2 = rankDeficient ? [-u1[1], u1[0]] : [Av[1][0] / sigma[1], Av[1][1] / sigma[1]]
  const U: Mat = [[u1[0], u2[0]], [u1[1], u2[1]]]
  const UtU = mm(tr(U), U)
  const orthErr = Math.max(Math.abs(UtU[0][0] - 1), Math.abs(UtU[1][1] - 1), Math.abs(UtU[0][1]), Math.abs(UtU[1][0]))
  const V: Mat = [[v1[0], v2[0]], [v1[1], v2[1]]]
  const R = mm(mm(U, [[sigma[0], 0], [0, sigma[1]]]), tr(V))
  const reconErr = Math.max(Math.abs(R[0][0] - A[0]), Math.abs(R[0][1] - A[1]), Math.abs(R[1][0] - A[2]), Math.abs(R[1][1] - A[3]))
  return { AtA, lambda: lam, sigma, v: [v1, v2], Av, u: [u1, u2], orthErr, reconErr, rankDeficient }
}

// ---------- low-rank competitors ----------
export const M_ROWS = 6
export const N_COLS = 5
export const SPECTRA: { id: string; label: string; sigma: number[] }[] = [
  { id: 'fast', label: 'Fast decay: 5, 2.5, 1.2, 0.6, 0.3', sigma: [5, 2.5, 1.2, 0.6, 0.3] },
  { id: 'slow', label: 'Slow decay: 3, 2.6, 2.2, 1.9, 1.6', sigma: [3, 2.6, 2.2, 1.9, 1.6] },
]

function orthonormalCols(m: number, n: number, r: () => number): Mat {
  const cols: number[][] = []
  while (cols.length < n) {
    const v = Array.from({ length: m }, () => gaussian(r))
    for (const c of cols) {
      const d = c.reduce((s, x, i) => s + x * v[i], 0)
      for (let i = 0; i < m; i++) v[i] -= d * c[i]
    }
    const nv = Math.sqrt(v.reduce((s, x) => s + x * x, 0))
    if (nv > 1e-6) cols.push(v.map((x) => x / nv))
  }
  return tr(cols)
}

/** A = U diag(sigma) V^T with known U (6x5) and V (5x5), so its SVD is known by construction. */
export function buildMatrix(sigma: number[], seed = 7): { A: Mat; U: Mat; V: Mat } {
  const r = rng(seed)
  const U = orthonormalCols(M_ROWS, N_COLS, r)
  const V = orthonormalCols(N_COLS, N_COLS, r)
  const A = mm(U.map((row) => row.map((x, j) => x * sigma[j])), tr(V))
  return { A, U, V }
}

export type Norm = 'fro' | 'spec'
export const errNorm = (norm: Norm, A: Mat, B: Mat): number => (norm === 'fro' ? fro(sub(A, B)) : spec(sub(A, B)))

/** Eckart-Young value: the best error any rank-k matrix can reach. */
export function bound(sigma: number[], k: number, norm: Norm): number {
  return norm === 'spec' ? sigma[k] ?? 0 : Math.sqrt(sigma.slice(k).reduce((s, x) => s + x * x, 0))
}

export type Trace = { trials: number[]; best: number[] }

/** Random search: perturb the factors of the best rank-k matrix so far, keep the change if it helps. */
export function randomSearch(A: Mat, k: number, norm: Norm, total: number, seed = 11): Trace {
  const r = rng(seed)
  const g = () => gaussian(r)
  let X: Mat = Array.from({ length: M_ROWS }, () => Array.from({ length: k }, g))
  let Y: Mat = Array.from({ length: N_COLS }, () => Array.from({ length: k }, g))
  let bestErr = errNorm(norm, A, mm(X, tr(Y)))
  const trials: number[] = []
  const best: number[] = []
  for (let i = 0; i < total; i++) {
    const s = 0.45 * Math.pow(0.9965, i)
    const X2 = X.map((row) => row.map((x) => x + s * g()))
    const Y2 = Y.map((row) => row.map((x) => x + s * g()))
    const e = errNorm(norm, A, mm(X2, tr(Y2)))
    trials.push(e)
    if (e < bestErr) {
      bestErr = e
      X = X2
      Y = Y2
    }
    best.push(bestErr)
  }
  return { trials, best }
}

/** Gradient descent on 1/2 ||A - X Y^T||_F^2 for rank-k factors; errors are reported in the chosen norm. */
export function gradientDescent(A: Mat, k: number, norm: Norm, total: number, seed = 5): Trace {
  const r = rng(seed)
  const g = () => 0.5 * gaussian(r)
  let X: Mat = Array.from({ length: M_ROWS }, () => Array.from({ length: k }, g))
  let Y: Mat = Array.from({ length: N_COLS }, () => Array.from({ length: k }, g))
  const s1 = spec(A)
  const lr = 0.12 / s1
  const trials: number[] = []
  const best: number[] = []
  let b = Infinity
  for (let i = 0; i < total; i++) {
    const E = sub(mm(X, tr(Y)), A)
    const gX = mm(E, Y)
    const gY = mm(tr(E), X)
    X = X.map((row, a) => row.map((x, j) => x - lr * gX[a][j]))
    Y = Y.map((row, a) => row.map((x, j) => x - lr * gY[a][j]))
    const e = errNorm(norm, A, mm(X, tr(Y)))
    trials.push(e)
    b = Math.min(b, e)
    best.push(b)
  }
  return { trials, best }
}
