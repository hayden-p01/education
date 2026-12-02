import { apply, dot, mul, norm, svd2, transpose, type Mat2, type Vec2 } from '../../../../components/linalg'

export const PRESETS: { id: string; label: string; m: Mat2 }[] = [
  { id: 'a', label: 'A = [[3, 0], [4, 5]]', m: [3, 0, 4, 5] },
  { id: 'sym', label: 'symmetric [[2, 1], [1, 2]]', m: [2, 1, 1, 2] },
  { id: 'rank1', label: 'rank 1 [[1, 2], [0.5, 1]]', m: [1, 2, 0.5, 1] },
  { id: 'tall', label: 'flat [[3, 0], [0, 0.5]]', m: [3, 0, 0, 0.5] },
]

/** Unit input vector at an angle in degrees. */
export const unitAt = (deg: number): Vec2 => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]

/** Length of A v for the unit vector v at angle deg. */
export const stretchAt = (A: Mat2, deg: number): number => norm(apply(A, unitAt(deg)))

/** Right singular vectors (rows of Vt) and singular values. */
export function rightVectors(A: Mat2): { v1: Vec2; v2: Vec2; s1: number; s2: number } {
  const f = svd2(A)
  return { v1: [f.Vt[0], f.Vt[1]], v2: [f.Vt[2], f.Vt[3]], s1: f.s[0], s2: f.s[1] }
}

/** Direction of v1 in degrees, folded to [0, 180). */
export const foldDeg = (v: Vec2): number => {
  const d = (Math.atan2(v[1], v[0]) * 180) / Math.PI
  return ((d % 180) + 180) % 180
}

/** Angle in degrees between two vectors, 0 to 180. */
export const angleBetween = (u: Vec2, v: Vec2): number => {
  const n = norm(u) * norm(v)
  if (n < 1e-12) return 0
  return (Math.acos(Math.max(-1, Math.min(1, dot(u, v) / n))) * 180) / Math.PI
}

/** AtA for a 2x2. */
export const gram = (A: Mat2): Mat2 => mul(transpose(A), A)

/** Samples of ||A v|| for angles 0..360. */
export const stretchCurve = (A: Mat2, n = 120): number[] => Array.from({ length: n + 1 }, (_, i) => stretchAt(A, (360 * i) / n))
