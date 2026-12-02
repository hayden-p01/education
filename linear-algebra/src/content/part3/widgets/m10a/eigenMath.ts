import { I2, apply, cross, det, eig2, inverse, lerpMat, mul, norm, type Mat2, type Vec2 } from '../../../../components/linalg'

const RAD = Math.PI / 180

/** The unit vector at an angle given in degrees. */
export const unitAt = (deg: number): Vec2 => [Math.cos(deg * RAD), Math.sin(deg * RAD)]

/** Signed 2D cross product v x Av for the unit vector at `deg`: zero exactly on an eigen direction. */
export const crossAv = (A: Mat2, deg: number): number => {
  const v = unitAt(deg)
  return cross(v, apply(A, v))
}

/** Signed angle in degrees from v to Av, in (-180, 180]. NaN when Av = 0. */
export function turnDeg(A: Mat2, deg: number): number {
  const v = unitAt(deg)
  const w = apply(A, v)
  if (norm(w) < 1e-12) return NaN
  return Math.atan2(cross(v, w), v[0] * w[0] + v[1] * w[1]) / RAD
}

/** Angles in [0, 360) where v x Av changes sign, found on a grid of n steps and refined by bisection. */
export function zeroCrossings(A: Mat2, n = 720): number[] {
  const out: number[] = []
  let prev = crossAv(A, 0)
  for (let i = 1; i <= n; i++) {
    const a = ((i - 1) * 360) / n
    const b = (i * 360) / n
    const cur = crossAv(A, b)
    if (prev === 0 || prev * cur < 0) {
      let lo = a
      let hi = b
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2
        if (crossAv(A, lo) * crossAv(A, mid) <= 0) hi = mid
        else lo = mid
      }
      out.push((lo + hi) / 2)
    }
    prev = cur
  }
  return out
}

/** Direction of a vector in degrees, folded into [0, 180). */
export const lineAngle = (v: Vec2): number => {
  const a = Math.atan2(v[1], v[0]) / RAD
  const f = ((a % 180) + 180) % 180
  return f > 179.9999999 ? 0 : f
}

/** Matrix A - lambda I. */
export const shift = (A: Mat2, lam: number): Mat2 => [A[0] - lam, A[1], A[2], A[3] - lam]

/** det(A - lambda I), which is lambda^2 - tr(A) lambda + det(A). */
export const charPoly = (A: Mat2, lam: number): number => det(shift(A, lam))

export const trace = (A: Mat2): number => A[0] + A[3]

/** Scale an eigenvector so its smallest nonzero entry has size 1 and its first nonzero entry is positive. */
export function niceVec(v: Vec2): Vec2 {
  const m = Math.min(...v.map(Math.abs).filter((x) => x > 1e-9))
  const s = v.map((x) => x / m)
  const sign = (Math.abs(s[0]) > 1e-9 ? s[0] : s[1]) < 0 ? -1 : 1
  return [Math.round(sign * s[0] * 1e6) / 1e6, Math.round(sign * s[1] * 1e6) / 1e6]
}

export type EigenBasis = { values: [number, number]; P: Mat2; Pinv: Mat2; D: Mat2 }

/** P (eigenvectors as columns), P^-1 and D for a diagonalizable 2x2 with real eigenvalues, else null. P has det > 0. */
export function eigenBasis(A: Mat2): EigenBasis | null {
  const e = eig2(A)
  if (e.kind !== 'real' || !e.vectors) return null
  const v1 = niceVec(e.vectors[0])
  let v2 = niceVec(e.vectors[1])
  if (v1[0] * v2[1] - v1[1] * v2[0] < 0) v2 = [-v2[0], -v2[1]]
  const P: Mat2 = [v1[0], v2[0], v1[1], v2[1]]
  const Pinv = inverse(P)
  if (!Pinv) return null
  return { values: e.values, P, Pinv, D: [e.values[0], 0, 0, e.values[1]] }
}

/**
 * The matrix that shows the plane at stage s in [0, 3]:
 * 0 to 1 converts to eigen coordinates (P^-1), 1 to 2 stretches each axis (D), 2 to 3 converts back (P).
 * At s = 3 it equals A = P D P^-1.
 */
export function stageMatrix(s: number, b: EigenBasis | null, A: Mat2): Mat2 {
  if (!b) return lerpMat(I2, A, s / 3)
  if (s <= 1) return lerpMat(I2, b.Pinv, s)
  if (s <= 2) return mul(lerpMat(I2, b.D, s - 1), b.Pinv)
  return mul(lerpMat(I2, b.P, s - 2), mul(b.D, b.Pinv))
}

export const PRESETS: { value: string; label: string; m: Mat2 }[] = [
  { value: 'example', label: 'Example A (eigenvalues 5 and 2)', m: [4, 1, 2, 3] },
  { value: 'diag', label: 'Diagonal diag(3, 1)', m: [3, 0, 0, 1] },
  { value: 'sym', label: 'Symmetric [2 1; 1 2]', m: [2, 1, 1, 2] },
  { value: 'shear', label: 'Shear [1 1; 0 1]', m: [1, 1, 0, 1] },
  { value: 'reflect', label: 'Reflection across y = x', m: [0, 1, 1, 0] },
  { value: 'proj', label: 'Projection onto y = x', m: [0.5, 0.5, 0.5, 0.5] },
  { value: 'rot', label: 'Rotation by 90°', m: [0, -1, 1, 0] },
]

export const clampEntry = (v: number): number => Math.max(-5, Math.min(5, v))
