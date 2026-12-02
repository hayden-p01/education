// Small 2x2 linear algebra for widgets. Conventions follow docs/CONVENTIONS.md:
// column vectors, matrices act on the left, a Mat2 is stored row-major as [a, b, c, d] = [[a, b], [c, d]].

export type Vec2 = readonly [number, number]
/** Row-major 2x2 matrix [[a, b], [c, d]] stored as [a, b, c, d]. */
export type Mat2 = readonly [number, number, number, number]

export const I2: Mat2 = [1, 0, 0, 1]

export const mat2 = (a: number, b: number, c: number, d: number): Mat2 => [a, b, c, d]

/** Matrix whose columns are c1 and c2 (where e1 and e2 land). */
export const fromColumns = (c1: Vec2, c2: Vec2): Mat2 => [c1[0], c2[0], c1[1], c2[1]]

/** [first column, second column]. */
export const columns = (m: Mat2): [Vec2, Vec2] => [
  [m[0], m[2]],
  [m[1], m[3]],
]

export const apply = (m: Mat2, v: Vec2): Vec2 => [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]]

/** Product A B: apply B first, then A. */
export const mul = (a: Mat2, b: Mat2): Mat2 => [
  a[0] * b[0] + a[1] * b[2],
  a[0] * b[1] + a[1] * b[3],
  a[2] * b[0] + a[3] * b[2],
  a[2] * b[1] + a[3] * b[3],
]

export const det = (m: Mat2): number => m[0] * m[3] - m[1] * m[2]

export const transpose = (m: Mat2): Mat2 => [m[0], m[2], m[1], m[3]]

/** Inverse, or null when |det| is below eps. */
export function inverse(m: Mat2, eps = 1e-12): Mat2 | null {
  const d = det(m)
  if (Math.abs(d) < eps) return null
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d]
}

/** Counter-clockwise rotation by theta radians. */
export const rotation = (theta: number): Mat2 => {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  return [c, -s, s, c]
}

export const scaling = (sx: number, sy: number): Mat2 => [sx, 0, 0, sy]

export const diag = scaling

/** Linear interpolation between two matrices, entry by entry. */
export const lerpMat = (a: Mat2, b: Mat2, t: number): Mat2 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
  a[3] + (b[3] - a[3]) * t,
]

export const dot = (u: Vec2, v: Vec2): number => u[0] * v[0] + u[1] * v[1]
export const norm = (v: Vec2): number => Math.hypot(v[0], v[1])
/** 2D cross product u x v (signed area of the parallelogram they span). */
export const cross = (u: Vec2, v: Vec2): number => u[0] * v[1] - u[1] * v[0]

export type Eig2 =
  | { kind: 'real'; values: [number, number]; vectors: [Vec2, Vec2] | null }
  | { kind: 'complex'; re: number; im: number }

/**
 * Eigenvalues of a 2x2 matrix, largest first when real. Unit eigenvectors when the matrix
 * has two independent directions; `vectors` is null for a defective matrix (a shear) and for
 * a multiple of the identity, where every direction is an eigenvector.
 */
export function eig2(m: Mat2, eps = 1e-10): Eig2 {
  const [a, b, c, d] = m
  const tr = a + d
  const dt = det(m)
  const disc = (tr * tr) / 4 - dt
  if (disc < -eps) return { kind: 'complex', re: tr / 2, im: Math.sqrt(-disc) }
  const r = Math.sqrt(Math.max(disc, 0))
  const l1 = tr / 2 + r
  const l2 = tr / 2 - r
  const vec = (l: number): Vec2 | null => {
    // Null vector of (M - l I): take the longer of the two row-derived candidates.
    const u: Vec2 = [b, l - a]
    const w: Vec2 = [l - d, c]
    const v = norm(u) >= norm(w) ? u : w
    const n = norm(v)
    return n < eps ? null : [v[0] / n, v[1] / n]
  }
  const v1 = vec(l1)
  const v2 = vec(l2)
  const independent = v1 && v2 && Math.abs(cross(v1, v2)) > 1e-6
  return { kind: 'real', values: [l1, l2], vectors: independent ? [v1, v2] : null }
}

export type Svd2 = {
  /** Left singular vectors as columns (orthogonal, det may be -1). */
  U: Mat2
  /** Singular values, s[0] >= s[1] >= 0. */
  s: [number, number]
  /** Transposed right singular vectors (orthogonal, a rotation). */
  Vt: Mat2
  /**
   * Signed form for animation: M = rotation(phi) * diag(s1, s2signed) * rotation(theta).
   * Vt is rotation(theta). s2signed < 0 means the map flips orientation (det < 0).
   */
  theta: number
  phi: number
  s2signed: number
}

/** Closed-form SVD of a 2x2 matrix: M = U diag(s) Vt. */
export function svd2(m: Mat2): Svd2 {
  const [a, b, c, d] = m
  const E = (a + d) / 2
  const F = (a - d) / 2
  const G = (c + b) / 2
  const H = (c - b) / 2
  const Q = Math.hypot(E, H)
  const R = Math.hypot(F, G)
  const s1 = Q + R
  const s2signed = Q - R
  const a1 = Math.atan2(G, F)
  const a2 = Math.atan2(H, E)
  const theta = (a2 - a1) / 2
  const phi = (a2 + a1) / 2
  const Vt = rotation(theta)
  const Ur = rotation(phi)
  // Move the sign of s2 into U's second column so both singular values are non-negative.
  const U: Mat2 = s2signed < 0 ? [Ur[0], -Ur[1], Ur[2], -Ur[3]] : Ur
  return { U, s: [s1, Math.abs(s2signed)], Vt, theta, phi, s2signed }
}

/** Points on the unit circle, n samples, closed (first point repeated at the end). */
export function unitCircle(n = 96): Vec2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (2 * Math.PI * i) / n
    return [Math.cos(t), Math.sin(t)] as Vec2
  })
}

/** Format a number for readouts: fixed digits, no "-0.00". */
export function fmt(x: number, digits = 2): string {
  const s = x.toFixed(digits)
  return /^-0\.?0*$/.test(s) ? s.slice(1) : s
}

/** Format a matrix as two rows of text, e.g. ["[ 1.00  0.50 ]", "[ 0.00  1.00 ]"]. */
export function fmtMat(m: Mat2, digits = 2): [string, string] {
  const cells = m.map((x) => fmt(x, digits))
  const w = Math.max(...cells.map((s) => s.length))
  const p = (s: string) => s.padStart(w, ' ')
  return [`[ ${p(cells[0])}  ${p(cells[1])} ]`, `[ ${p(cells[2])}  ${p(cells[3])} ]`]
}
