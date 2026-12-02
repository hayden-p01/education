/** Pure matrix helpers for the A5 widgets. A matrix is an array of rows. */
import { gaussian, rng } from '../../../../components'

export type Mat = number[][]

export const rows = (X: Mat) => X.length
export const cols = (X: Mat) => (X.length ? X[0].length : 0)

export function matmul(A: Mat, B: Mat): Mat {
  const n = cols(A)
  return Array.from({ length: rows(A) }, (_, i) =>
    Array.from({ length: cols(B) }, (_, j) => {
      let s = 0
      for (let k = 0; k < n; k++) s += A[i][k] * B[k][j]
      return s
    }),
  )
}

export const transpose = (X: Mat): Mat => Array.from({ length: cols(X) }, (_, j) => X.map((r) => r[j]))

/** Column-major vec: stack the columns. NumPy: X.reshape(-1, order="F") or X.T.reshape(-1). */
export function vecCol(X: Mat): number[] {
  const out: number[] = []
  for (let j = 0; j < cols(X); j++) for (let i = 0; i < rows(X); i++) out.push(X[i][j])
  return out
}

/** Row-major flatten, the NumPy default X.reshape(-1). It equals vec(X^T). */
export function vecRow(X: Mat): number[] {
  return X.flat()
}

/** Order in which the cells of an m x n matrix land in the flat vector. */
export function flatOrder(m: number, n: number, mode: 'col' | 'row'): [number, number][] {
  const out: [number, number][] = []
  if (mode === 'col') for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) out.push([i, j])
  else for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) out.push([i, j])
  return out
}

/** Kronecker product: block (i, j) is A[i][j] * B. */
export function kron(A: Mat, B: Mat): Mat {
  const p = rows(B)
  const q = cols(B)
  const out: Mat = Array.from({ length: rows(A) * p }, () => new Array<number>(cols(A) * q).fill(0))
  for (let i = 0; i < rows(A); i++)
    for (let j = 0; j < cols(A); j++)
      for (let k = 0; k < p; k++) for (let l = 0; l < q; l++) out[i * p + k][j * q + l] = A[i][j] * B[k][l]
  return out
}

export function matvec(K: Mat, v: number[]): number[] {
  return K.map((r) => r.reduce((s, x, j) => s + x * v[j], 0))
}

export const maxAbsDiff = (a: number[], b: number[]) => a.reduce((m, x, i) => Math.max(m, Math.abs(x - b[i])), 0)

/** Small integer matrix in {-2..2}, deterministic in the seed. */
export function randMat(r: number, c: number, seed: number): Mat {
  const g = rng(seed)
  return Array.from({ length: r }, () => Array.from({ length: c }, () => Math.round(g() * 4) - 2))
}

export const frob = (K: Mat) => Math.sqrt(K.reduce((s, r) => s + r.reduce((t, x) => t + x * x, 0), 0))

/** Solve K x = b by Gaussian elimination with partial pivoting (small systems only). */
export function solve(K: Mat, b: number[]): number[] {
  const n = b.length
  const M = K.map((r, i) => [...r, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c]
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let r = n - 1; r >= 0; r--) x[r] = (M[r][n] - M[r].slice(r + 1, n).reduce((s, v, k) => s + v * x[r + 1 + k], 0)) / M[r][r]
  return x
}

export const angleDeg = (a: number[], b: number[]) => {
  const d = a.reduce((s, x, i) => s + x * b[i], 0)
  const na = Math.sqrt(a.reduce((s, x) => s + x * x, 0))
  const nb = Math.sqrt(b.reduce((s, x) => s + x * x, 0))
  return (Math.acos(Math.max(-1, Math.min(1, d / (na * nb)))) * 180) / Math.PI
}

/* ---------- Kronecker-factored curvature on a tiny layer (m = 2 outputs, n = 3 inputs) ---------- */
export const LM = 2
export const LN = 3
const SA: Mat = [
  [1, 0.5, 0.2],
  [0.5, 1, 0.3],
  [0.2, 0.3, 1],
]
const SZ: Mat = [
  [1, 0.4],
  [0.4, 1],
]
const chol = (S: Mat): Mat => {
  const n = S.length
  const L: Mat = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= i; j++) {
      const s = S[i][j] - L[i].slice(0, j).reduce((t, x, k) => t + x * L[j][k], 0)
      L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]
    }
  return L
}
export const NSAMP = 1500
const base = (() => {
  const g = rng(7)
  const La = chol(SA)
  const Lz = chol(SZ)
  const A: number[][] = []
  const Z: number[][] = []
  for (let k = 0; k < NSAMP; k++) {
    const ea = [gaussian(g), gaussian(g), gaussian(g)]
    const ez = [gaussian(g), gaussian(g)]
    A.push(La.map((r) => r.reduce((s, x, j) => s + x * ea[j], 0)))
    Z.push(Lz.map((r) => r.reduce((s, x, j) => s + x * ez[j], 0)))
  }
  return { A, Z }
})()

export type Curv = { F: Mat; Fk: Mat; relErr: number; stepAngle: number; Sa: Mat; Sg: Mat }

/**
 * Per-example gradient G = g a^T, so vec(G) = a (x) g. The output gradient g is z scaled by exp(rho * a_1),
 * so rho = 0 makes g independent of a and rho > 0 couples them.
 */
export function curvature(rho: number, damping = 0.05): Curv {
  const mn = LM * LN
  const F: Mat = Array.from({ length: mn }, () => new Array<number>(mn).fill(0))
  const Sa: Mat = Array.from({ length: LN }, () => new Array<number>(LN).fill(0))
  const Sg: Mat = Array.from({ length: LM }, () => new Array<number>(LM).fill(0))
  for (let k = 0; k < NSAMP; k++) {
    const a = base.A[k]
    const s = Math.exp(rho * a[0])
    const g = base.Z[k].map((z) => z * s)
    const v = a.flatMap((aj) => g.map((gi) => aj * gi)) // a (x) g, length mn
    for (let r = 0; r < mn; r++) for (let c = 0; c < mn; c++) F[r][c] += (v[r] * v[c]) / NSAMP
    for (let r = 0; r < LN; r++) for (let c = 0; c < LN; c++) Sa[r][c] += (a[r] * a[c]) / NSAMP
    for (let r = 0; r < LM; r++) for (let c = 0; c < LM; c++) Sg[r][c] += (g[r] * g[c]) / NSAMP
  }
  const Fk = kron(Sa, Sg)
  const diff = F.map((r, i) => r.map((x, j) => x - Fk[i][j]))
  const relErr = frob(diff) / frob(F)
  const damp = (K: Mat) => K.map((r, i) => r.map((x, j) => x + (i === j ? damping : 0)))
  const v0 = [1, -0.5, 0.8, 0.3, -1, 0.6] // a fixed test gradient, vec of a 2 x 3 matrix
  const stepAngle = angleDeg(solve(damp(F), v0), solve(damp(Fk), v0))
  return { F, Fk, relErr, stepAngle, Sa, Sg }
}
