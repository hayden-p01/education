import { gaussian, rng } from '../../../../components'

export type Vec = number[]
export type Mat = number[][]

export const dot = (a: Vec, b: Vec): number => a.reduce((s, x, i) => s + x * b[i], 0)
export const norm = (a: Vec): number => Math.sqrt(dot(a, a))
export const matvec = (A: Mat, x: Vec): Vec => A.map((row) => dot(row, x))
const axpy = (a: number, x: Vec, y: Vec): Vec => y.map((v, i) => v + a * x[i])
const scaleV = (a: number, x: Vec): Vec => x.map((v) => a * v)

/** Eigenvalues of a symmetric matrix by cyclic Jacobi rotations, ascending. */
export function eigvalsSym(A0: Mat): number[] {
  const n = A0.length
  const A = A0.map((r) => r.slice())
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j]
    if (off < 1e-24) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q])
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const kp = A[k][p]
          const kq = A[k][q]
          A[k][p] = c * kp - s * kq
          A[k][q] = s * kp + c * kq
        }
        for (let k = 0; k < n; k++) {
          const pk = A[p][k]
          const qk = A[q][k]
          A[p][k] = c * pk - s * qk
          A[q][k] = s * pk + c * qk
        }
      }
    }
  }
  return A.map((r, i) => r[i]).sort((a, b) => a - b)
}

/* ---------- Section 1: the black box (2D) ---------- */

export const BOX_A: Mat = [
  [3, 1],
  [1, 2],
]
export const BOX_B: Vec = [1, 0.5]

/** Eigenvalues (descending) and top unit eigenvector of a 2x2 symmetric matrix. */
export function eig2sym(A: Mat): { lam: [number, number]; top: Vec } {
  const [a, b, d] = [A[0][0], A[0][1], A[1][1]]
  const m = (a + d) / 2
  const r = Math.hypot((a - d) / 2, b)
  const l1 = m + r
  const l2 = m - r
  const v = Math.abs(b) > 1e-14 ? [l1 - d, b] : a >= d ? [1, 0] : [0, 1]
  const n = norm(v)
  return { lam: [l1, l2], top: [v[0] / n, v[1] / n] }
}

export const rayleigh = (A: Mat, v: Vec): number => dot(v, matvec(A, v)) / dot(v, v)
export const eigResidual = (A: Mat, v: Vec): number => {
  const Av = matvec(A, v)
  return norm(axpy(-rayleigh(A, v), v, Av)) / norm(v)
}

/** Krylov vectors b, Ab, A^2 b, ... (k+1 vectors). */
export function krylovVectors(A: Mat, b: Vec, k: number): Vec[] {
  const out: Vec[] = [b]
  for (let i = 0; i < k; i++) out.push(matvec(A, out[i]))
  return out
}

/**
 * With b, Ab, A^2 b (two multiplies) in 2D, write A^2 b = c1 Ab + c2 b and recover A^{-1} b = (Ab - c1 b) / c2.
 * Returns null if b and Ab are parallel.
 */
export function krylovSolve2(b: Vec, Ab: Vec, A2b: Vec): { c1: number; c2: number; x: Vec } | null {
  const d = Ab[0] * b[1] - Ab[1] * b[0]
  if (Math.abs(d) < 1e-12) return null
  const c1 = (A2b[0] * b[1] - A2b[1] * b[0]) / d
  const c2 = (Ab[0] * A2b[1] - Ab[1] * A2b[0]) / d
  return { c1, c2, x: [(Ab[0] - c1 * b[0]) / c2, (Ab[1] - c1 * b[1]) / c2] }
}

/* ---------- Section 2: power iteration race, in the eigenbasis ---------- */

export type SpectrumId = 'separated' | 'clustered' | 'opposite'
export const SPECTRA: { value: SpectrumId; label: string }[] = [
  { value: 'separated', label: 'Separated: 1, 0.5, ...' },
  { value: 'clustered', label: 'Clustered: 1, 0.97, ...' },
  { value: 'opposite', label: 'Opposite signs: 1, -0.98, ...' },
]
export const N_SPEC = 40

export function spectrum(id: SpectrumId, n = N_SPEC): number[] {
  const lin = (a: number, b: number, m: number) => Array.from({ length: m }, (_, i) => a + ((b - a) * i) / Math.max(1, m - 1))
  if (id === 'separated') return [1, 0.5, ...lin(0.45, 0, n - 2)]
  if (id === 'clustered') return [1, 0.97, ...lin(0.95, 0.8, n - 2)]
  return [1, -0.98, ...lin(0.5, -0.5, n - 2)]
}

/** Start coefficients in the eigenbasis (a fixed Gaussian vector). */
export function startVector(n: number, seed = 7): Vec {
  const r = rng(seed)
  return Array.from({ length: n }, () => gaussian(r))
}

/** Lanczos on diag(mu) with start c. Returns alpha (k), beta (k-1 off-diagonals) and the basis Q (rows). */
export function lanczosDiag(mu: number[], c: Vec, steps: number, reorth: boolean): { alpha: number[]; beta: number[]; Q: Vec[] } {
  const mv = (x: Vec) => x.map((v, i) => mu[i] * v)
  const Q: Vec[] = [scaleV(1 / norm(c), c)]
  const alpha: number[] = []
  const beta: number[] = []
  for (let j = 0; j < steps; j++) {
    let w = mv(Q[j])
    const a = dot(w, Q[j])
    alpha.push(a)
    w = axpy(-a, Q[j], w)
    if (j > 0) w = axpy(-beta[j - 1], Q[j - 1], w)
    if (reorth) {
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= j; i++) w = axpy(-dot(w, Q[i]), Q[i], w)
    }
    if (j === steps - 1) break
    const b = norm(w)
    if (reorth && b < 1e-10) break
    beta.push(b)
    Q.push(scaleV(1 / b, w))
  }
  return { alpha, beta, Q }
}

/** Number of eigenvalues of the tridiagonal (alpha, beta) strictly below x (Sturm sequence). */
function sturmCount(alpha: number[], beta: number[], x: number): number {
  let count = 0
  let q = 1
  for (let i = 0; i < alpha.length; i++) {
    const b2 = i > 0 ? beta[i - 1] * beta[i - 1] : 0
    q = alpha[i] - x - (i > 0 ? b2 / (q === 0 ? 1e-300 : q) : 0)
    if (q < 0) count++
  }
  return count
}

/** All eigenvalues of the leading k x k block of the tridiagonal T, ascending, by bisection. */
export function ritzValues(alpha: number[], beta: number[], k: number): number[] {
  const a = alpha.slice(0, k)
  const b = beta.slice(0, Math.max(0, k - 1))
  let lo = Infinity
  let hi = -Infinity
  for (let i = 0; i < k; i++) {
    const r = (i > 0 ? Math.abs(b[i - 1]) : 0) + (i < k - 1 ? Math.abs(b[i]) : 0)
    lo = Math.min(lo, a[i] - r)
    hi = Math.max(hi, a[i] + r)
  }
  const out: number[] = []
  for (let j = 0; j < k; j++) {
    let l = lo
    let h = hi
    for (let it = 0; it < 80; it++) {
      const m = (l + h) / 2
      if (sturmCount(a, b, m) > j) h = m
      else l = m
    }
    out.push((l + h) / 2)
  }
  return out
}

export type RaceData = { ratio: number; vec: number[]; ray: number[]; kry: number[]; dominant: number }
export const FLOOR = 1e-16

/** Error histories for power iteration on diag(spectrum - shift) and the top Ritz value from Lanczos. */
export function powerRace(id: SpectrumId, shift: number, K: number): RaceData {
  const mu = spectrum(id).map((l) => l - shift)
  const n = mu.length
  const c = startVector(n)
  let d = 0
  for (let i = 1; i < n; i++) if (Math.abs(mu[i]) > Math.abs(mu[d])) d = i
  const mags = mu.map(Math.abs).sort((a, b) => b - a)
  const ratio = mags[1] / mags[0]
  const vec: number[] = []
  const ray: number[] = []
  for (let k = 0; k <= K; k++) {
    // components relative to the dominant one: c_i (mu_i / mu_d)^k
    const w = mu.map((m, i) => c[i] * Math.pow(m / mu[d], k))
    const tot = w.reduce((s, x) => s + x * x, 0)
    let off = 0
    let gap = 0
    for (let i = 0; i < n; i++) {
      if (i === d) continue
      off += w[i] * w[i]
      gap += (mu[d] - mu[i]) * w[i] * w[i]
    }
    vec.push(Math.max(FLOOR, Math.sqrt(off / tot)))
    ray.push(Math.max(FLOOR, Math.abs(gap / tot / mu[d])))
  }
  const { alpha, beta } = lanczosDiag(mu, c, Math.min(K + 1, n), true)
  const kry: number[] = []
  for (let k = 0; k <= K; k++) {
    const kk = Math.min(k + 1, alpha.length)
    const rv = ritzValues(alpha, beta, kk)
    const best = rv.reduce((p, x) => (Math.abs(x) > Math.abs(p) ? x : p), rv[0])
    kry.push(Math.max(FLOOR, Math.abs(best - mu[d]) / Math.abs(mu[d])))
  }
  return { ratio, vec, ray, kry, dominant: mu[d] }
}

/* ---------- Section 3: steepest descent versus CG ---------- */

export type Bowl = { A: Mat; theta: number; e0: Vec; x0: Vec }

/** A = R diag(kappa, 1) R^T with the solution at the origin, and a start on the long-axis side. */
export function bowl(kappa: number, theta = (25 * Math.PI) / 180): Bowl {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const u1 = [c, s]
  const u2 = [-s, c]
  const A: Mat = [
    [kappa * c * c + s * s, (kappa - 1) * c * s],
    [(kappa - 1) * c * s, kappa * s * s + c * c],
  ]
  const e1 = 1 / Math.sqrt(kappa)
  const x0 = [e1 * u1[0] + u2[0], e1 * u1[1] + u2[1]]
  return { A, theta, e0: [e1, 1], x0 }
}

export const energy = (A: Mat, x: Vec): number => Math.sqrt(Math.max(0, dot(x, matvec(A, x))))

export type Path = { pts: Vec[]; err: number[] }

/** Steepest descent on f = x^T A x / 2 (solution 0): exact line search. */
export function sdPath(A: Mat, x0: Vec, steps: number): Path {
  let x = x0
  const pts = [x]
  const err = [energy(A, x)]
  for (let k = 0; k < steps; k++) {
    const r = scaleV(-1, matvec(A, x))
    const rr = dot(r, r)
    if (rr < 1e-300) {
      pts.push(x)
      err.push(0)
      continue
    }
    const al = rr / dot(r, matvec(A, r))
    x = axpy(al, r, x)
    pts.push(x)
    err.push(energy(A, x))
  }
  return { pts, err }
}

/** Conjugate gradients for A x = 0 from x0 (so b = 0 and the residual is -A x). */
export function cgPath(A: Mat, x0: Vec, steps: number): Path {
  let x = x0
  let r = scaleV(-1, matvec(A, x))
  let p = r
  const pts = [x]
  const err = [energy(A, x)]
  for (let k = 0; k < steps; k++) {
    const rr = dot(r, r)
    if (rr < 1e-24) {
      pts.push(x)
      err.push(0)
      continue
    }
    const Ap = matvec(A, p)
    const al = rr / dot(p, Ap)
    x = axpy(al, p, x)
    const rn = axpy(-al, Ap, r)
    const be = dot(rn, rn) / rr
    p = axpy(be, p, rn)
    r = rn
    pts.push(x)
    err.push(energy(A, x))
  }
  return { pts, err }
}

/** Ellipse x^T A x / 2 = c as polyline points around the origin. */
export function contour(theta: number, kappa: number, level: number, m = 72): Vec[] {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const a1 = Math.sqrt((2 * level) / kappa)
  const a2 = Math.sqrt(2 * level)
  return Array.from({ length: m + 1 }, (_, i) => {
    const t = (2 * Math.PI * i) / m
    const p = a1 * Math.cos(t)
    const q = a2 * Math.sin(t)
    return [c * p - s * q, s * p + c * q]
  })
}

/** n x n matrix S T S with T = tridiag(-1, 2, -1) and S_i = spread^{u_i}: badly scaled but fixable by its diagonal. */
export function scaledLaplacian(n: number, spread: number, seed = 3): Mat {
  const r = rng(seed)
  const S = Array.from({ length: n }, () => Math.pow(spread, r()))
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 2 : Math.abs(i - j) === 1 ? -1 : 0) * S[i] * S[j]),
  )
}

export function solveSPD(A: Mat, b: Vec): Vec {
  const n = A.length
  const M = A.map((r, i) => [...r, b[i]])
  for (let i = 0; i < n; i++) {
    let p = i
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r
    ;[M[i], M[p]] = [M[p], M[i]]
    for (let r = i + 1; r < n; r++) {
      const f = M[r][i] / M[i][i]
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n]
    for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c]
    x[i] = s / M[i][i]
  }
  return x
}

export type CurveData = { kappa: number; sd: number[]; cg: number[]; boundCg: number[]; boundSd: number[] }

/** Relative A-norm error per iteration for SD and CG on the scaled Laplacian, optionally with the Jacobi preconditioner M = diag(A). */
export function errorCurves(spread: number, jacobi: boolean, K: number, n = 40): CurveData {
  const A = scaledLaplacian(n, spread)
  const rb = rng(11)
  const b = Array.from({ length: n }, () => gaussian(rb))
  const xs = solveSPD(A, b)
  const dg = A.map((r, i) => r[i])
  const Minv = (r: Vec): Vec => (jacobi ? r.map((v, i) => v / dg[i]) : r)
  const errA = (x: Vec): number => energy(A, x.map((v, i) => v - xs[i]))
  const e0 = errA(new Array<number>(n).fill(0))
  const Ah = A.map((r, i) => r.map((v, j) => (jacobi ? v / Math.sqrt(dg[i] * dg[j]) : v)))
  const ev = eigvalsSym(Ah)
  const kappa = ev[ev.length - 1] / ev[0]
  const floor = 1e-14
  const run = (cg: boolean): number[] => {
    let x = new Array<number>(n).fill(0)
    let r = b.slice()
    let z = Minv(r)
    let p = z
    let rz = dot(r, z)
    const out = [1]
    for (let k = 0; k < K; k++) {
      const Ap = matvec(A, cg ? p : z)
      const d = cg ? p : z
      const al = rz / dot(d, Ap)
      x = axpy(al, d, x)
      r = axpy(-al, Ap, r)
      z = Minv(r)
      const rzn = dot(r, z)
      if (cg) p = axpy(rzn / rz, p, z)
      rz = rzn
      out.push(Math.max(floor, errA(x) / e0))
    }
    return out
  }
  const q = (Math.sqrt(kappa) - 1) / (Math.sqrt(kappa) + 1)
  const qs = (kappa - 1) / (kappa + 1)
  return {
    kappa,
    sd: run(false),
    cg: run(true),
    boundCg: Array.from({ length: K + 1 }, (_, k) => Math.max(floor, Math.min(1, 2 * Math.pow(q, k)))),
    boundSd: Array.from({ length: K + 1 }, (_, k) => Math.max(floor, Math.pow(qs, k))),
  }
}

/* ---------- Section 4: Ritz values ---------- */

export const RITZ_N = 30
export function ritzSpectrum(): number[] {
  const base = Array.from({ length: 26 }, (_, i) => 1 + 5 * Math.pow(i / 25, 1.5))
  return [...base, 7.5, 9.5, 12, 14]
}

export type RitzRun = { alpha: number[]; beta: number[]; ortho: number[]; rows: number[][]; eig: number[] }

/** Lanczos on the ritzSpectrum matrix. With reorth the process ends after n steps (an invariant subspace is reached). */
export function ritzRun(reorth: boolean, K: number): RitzRun {
  const eig = ritzSpectrum()
  const c = startVector(eig.length, 5)
  const { alpha, beta, Q } = lanczosDiag(eig, c, K, reorth)
  const kmax = Math.min(alpha.length, K)
  const rows: number[][] = []
  const ortho: number[] = []
  for (let k = 1; k <= kmax; k++) {
    rows.push(ritzValues(alpha, beta, k))
    let m = 0
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) m = Math.max(m, Math.abs(dot(Q[i], Q[j]) - (i === j ? 1 : 0)))
    ortho.push(m)
  }
  return { alpha, beta, ortho, rows, eig }
}
