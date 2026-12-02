// Pure math for the lesson 11 widgets. Conventions: docs/CONVENTIONS.md (column vectors, Mat2 row-major).
import { apply, eig2, rotation, type Mat2, type Vec2 } from '../../../../components/linalg'
import { gaussian, rng } from '../../../../components/random'

export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))
const rad = (d: number): number => (d * Math.PI) / 180

// ---------------------------------------------------------------- symmetric 2x2

export type SymEig = { l: [number, number]; q: [Vec2, Vec2] }

/** Eigenvalues (largest first) and perpendicular unit eigenvectors of [[a, b], [b, c]]. */
export function symEig(a: number, b: number, c: number): SymEig {
  const e = eig2([a, b, b, c])
  if (e.kind !== 'real') throw new Error('a symmetric matrix always has real eigenvalues')
  const [l1, l2] = e.values
  if (e.vectors) return { l: [l1, l2], q: e.vectors }
  return { l: [l1, l2], q: [[1, 0], [0, 1]] }
}

export type Definiteness =
  | 'positive definite'
  | 'positive semidefinite'
  | 'negative definite'
  | 'negative semidefinite'
  | 'indefinite'

export function classify(l1: number, l2: number, tol = 1e-9): Definiteness {
  const hi = Math.max(l1, l2)
  const lo = Math.min(l1, l2)
  if (lo > tol) return 'positive definite'
  if (hi < -tol) return 'negative definite'
  if (lo >= -tol && hi > tol) return 'positive semidefinite'
  if (hi <= tol && lo < -tol) return 'negative semidefinite'
  if (lo < -tol && hi > tol) return 'indefinite'
  return 'positive semidefinite' // the zero matrix
}

export const quad = (a: number, b: number, c: number, x: number, y: number): number => a * x * x + 2 * b * x * y + c * y * y

/** Polylines of the contour x^T A x = 1 (an ellipse, a hyperbola, two lines, or nothing). */
export function contourOne(a: number, b: number, c: number, n = 90, tol = 1e-9): Vec2[][] {
  const { l, q } = symEig(a, b, c)
  const [l1, l2] = l
  const at = (u: number, v: number): Vec2 => [u * q[0][0] + v * q[1][0], u * q[0][1] + v * q[1][1]]
  if (l1 <= tol) return [] // no positive eigenvalue: the level 1 is never reached
  if (l2 > tol) {
    return [Array.from({ length: n + 1 }, (_, i) => {
      const t = (2 * Math.PI * i) / n
      return at(Math.cos(t) / Math.sqrt(l1), Math.sin(t) / Math.sqrt(l2))
    })]
  }
  const s1 = 1 / Math.sqrt(l1)
  if (l2 >= -tol) {
    const line = (sgn: number): Vec2[] => [at(sgn * s1, -50), at(sgn * s1, 50)]
    return [line(1), line(-1)]
  }
  const s2 = 1 / Math.sqrt(-l2)
  const branch = (sgn: number): Vec2[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const s = -2.2 + (4.4 * i) / n
      return at((sgn * Math.cosh(s)) * s1, Math.sinh(s) * s2)
    })
  return [branch(1), branch(-1)]
}

/** Screen position of a 3D point after turning by yaw degrees and tilting the view (elevation 50 degrees). */
export function project(x: number, y: number, z: number, yawDeg: number): Vec2 {
  const cy = Math.cos(rad(yawDeg))
  const sy = Math.sin(rad(yawDeg))
  const xr = x * cy - y * sy
  const yr = x * sy + y * cy
  const el = rad(50)
  return [xr, yr * Math.sin(el) + z * Math.cos(el)]
}

// ---------------------------------------------------------------- covariance

/** n standard normal 2D samples, deterministic. */
export function standardCloud(seed: number, n: number): Vec2[] {
  const r = rng(seed)
  return Array.from({ length: n }, () => [gaussian(r), gaussian(r)] as Vec2)
}

/** Points R(theta) diag(s1, s2) z for each standard sample z. */
export function shapeCloud(z: readonly Vec2[], s1: number, s2: number, thetaDeg: number): Vec2[] {
  const R = rotation(rad(thetaDeg))
  return z.map((p) => apply(R, [s1 * p[0], s2 * p[1]]))
}

export type Cov = { mean: Vec2; c11: number; c12: number; c22: number }

/** Sample mean and covariance C = X^T X / (n - 1) of the centered points. */
export function covariance(pts: readonly Vec2[]): Cov {
  const n = pts.length
  const mx = pts.reduce((s, p) => s + p[0], 0) / n
  const my = pts.reduce((s, p) => s + p[1], 0) / n
  let c11 = 0
  let c12 = 0
  let c22 = 0
  for (const p of pts) {
    const dx = p[0] - mx
    const dy = p[1] - my
    c11 += dx * dx
    c12 += dx * dy
    c22 += dy * dy
  }
  return { mean: [mx, my], c11: c11 / (n - 1), c12: c12 / (n - 1), c22: c22 / (n - 1) }
}

/** Q f(Lambda) Q^T for a symmetric positive definite 2x2 C, for example f = sqrt or 1/sqrt. */
export function symFunc(C: Cov, f: (lambda: number) => number): Mat2 {
  const { l, q } = symEig(C.c11, C.c12, C.c22)
  const f1 = f(l[0])
  const f2 = f(l[1])
  const [u, v] = q
  return [
    f1 * u[0] * u[0] + f2 * v[0] * v[0],
    f1 * u[0] * u[1] + f2 * v[0] * v[1],
    f1 * u[1] * u[0] + f2 * v[1] * v[0],
    f1 * u[1] * u[1] + f2 * v[1] * v[1],
  ]
}

/** Lower-triangular L with L L^T = C, or null when C is not positive definite. */
export function cholesky2(C: Cov): Mat2 | null {
  if (C.c11 <= 0) return null
  const l11 = Math.sqrt(C.c11)
  const l21 = C.c12 / l11
  const d = C.c22 - l21 * l21
  if (d <= 0) return null
  return [l11, 0, l21, Math.sqrt(d)]
}

// ---------------------------------------------------------------- gradient descent on a quadratic

export const HESS = { l1: 100, l2: 1, thetaDeg: 25, y0: [0.15, 1] as Vec2 }

/** Step size eta for a given share r of the stability limit 2 / lambda_max. */
export const etaFromShare = (r: number): number => (2 * r) / HESS.l1

/** Eigen-components y_k = (1 - eta lambda)^k y_0 for k = 0..n, and the positions x_k = Q y_k. */
export function descent(r: number, n: number): { y: Vec2[]; x: Vec2[]; f: number[]; g1: number; g2: number } {
  const eta = etaFromShare(r)
  const g1 = 1 - eta * HESS.l1
  const g2 = 1 - eta * HESS.l2
  const Q = rotation(rad(HESS.thetaDeg))
  const y: Vec2[] = []
  for (let k = 0; k <= n; k++) y.push([HESS.y0[0] * g1 ** k, HESS.y0[1] * g2 ** k])
  const x = y.map((p) => apply(Q, p))
  const f = y.map((p) => 0.5 * (HESS.l1 * p[0] * p[0] + HESS.l2 * p[1] * p[1]))
  return { y, x, f, g1, g2 }
}
