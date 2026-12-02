import { apply, det, lerpMat, mul, type Mat2, type Vec2 } from '../../../../components/linalg'

/** Row-major 3x3 matrix [a b c; d e f; g h i] stored as nine numbers. */
export type Mat3 = readonly [number, number, number, number, number, number, number, number, number]
export type Vec3 = readonly [number, number, number]

export const I3: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1]

export const det3 = (m: Mat3): number =>
  m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6])

export const apply3 = (m: Mat3, v: Vec3): Vec3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
]

export const lerp3 = (a: Mat3, b: Mat3, t: number): Mat3 => a.map((x, i) => x + (b[i] - x) * t) as unknown as Mat3

/** Signed area of a polygon by the shoelace formula (positive when the vertices run counter-clockwise). */
export function shoelace(pts: readonly Vec2[]): number {
  let s = 0
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]
    const q = pts[(i + 1) % pts.length]
    s += p[0] * q[1] - q[0] * p[1]
  }
  return s / 2
}

/** Signed area of the image of a polygon divided by the signed area of the polygon. Equals det(m) for any polygon. */
export const areaRatio = (m: Mat2, pts: readonly Vec2[]): number => shoelace(pts.map((p) => apply(m, p))) / shoelace(pts)

export type Handedness = 'counter-clockwise' | 'clockwise' | 'flat'
export const handedness = (d: number, eps = 1e-9): Handedness => (Math.abs(d) < eps ? 'flat' : d > 0 ? 'counter-clockwise' : 'clockwise')

/** Entry-wise morph from the identity to `a`, frame t of `steps`. */
export const morph2 = (a: Mat2, t: number, steps: number): Mat2 => lerpMat([1, 0, 0, 1], a, Math.min(1, Math.max(0, t / steps)))
export const morph3 = (a: Mat3, t: number, steps: number): Mat3 => lerp3(I3, a, Math.min(1, Math.max(0, t / steps)))

/**
 * The map applied after a fraction s (0 to 2) of a chain: `first` is applied during s in [0, 1],
 * then `second` during s in [1, 2]. At s = 2 the result is second * first.
 */
export function chainAt(first: Mat2, second: Mat2, s: number): Mat2 {
  const c = Math.min(2, Math.max(0, s))
  if (c <= 1) return lerpMat([1, 0, 0, 1], first, c)
  return mul(lerpMat([1, 0, 0, 1], second, c - 1), first)
}

/** Unit cube vertices, indexed by bits (x = bit 0, y = bit 1, z = bit 2). */
export const CUBE: Vec3[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1] as Vec3)
export const CUBE_EDGES: [number, number][] = [
  [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
]
/** Faces as vertex index loops. */
export const CUBE_FACES: number[][] = [
  [0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5],
]

/** Oblique projection: e1 to the right, e2 up, e3 toward the viewer (down and to the left). Right-handed. */
export const project = (p: Vec3): Vec2 => [p[0] - 0.45 * p[2], p[1] - 0.35 * p[2]]

export const PRESETS2: { value: string; label: string; m: Mat2 }[] = [
  { value: 'custom', label: 'Custom', m: [1, 0, 0, 1] },
  { value: 'scale', label: 'Scale x2, x3', m: [2, 0, 0, 3] },
  { value: 'shear', label: 'Shear', m: [1, 1, 0, 1] },
  { value: 'rot', label: 'Rotate 30°', m: [0.866, -0.5, 0.5, 0.866] },
  { value: 'mirror', label: 'Mirror across y = x', m: [0, 1, 1, 0] },
  { value: 'general', label: 'Columns (3, 1) and (1, 2)', m: [3, 1, 1, 2] },
  { value: 'flat', label: 'Flat: second column = 2 x first', m: [1, 2, 0.5, 1] },
]

export const PRESETS3: { value: string; label: string; m: Mat3 }[] = [
  { value: 'custom', label: 'Custom', m: I3 },
  { value: 'stretch', label: 'Stretch 1.5, 1, 0.8', m: [1.5, 0, 0, 0, 1, 0, 0, 0, 0.8] },
  { value: 'shear', label: 'Shear in x by z', m: [1, 0, 1, 0, 1, 0, 0, 0, 1] },
  { value: 'mirror', label: 'Mirror z', m: [1, 0, 0, 0, 1, 0, 0, 0, -1] },
  { value: 'general', label: 'Mixed columns', m: [1, 0.5, 0, 0, 1, 0.5, 0.5, 0, 1.2] },
  { value: 'flat', label: 'Flat: third = first + second', m: [1, 0, 1, 0, 1, 1, 0, 0, 0] },
]

export const matches2 = (a: Mat2, b: Mat2): boolean => a.every((x, i) => Math.abs(x - b[i]) < 1e-9)
export const matches3 = (a: Mat3, b: Mat3): boolean => a.every((x, i) => Math.abs(x - b[i]) < 1e-9)

export { det }
