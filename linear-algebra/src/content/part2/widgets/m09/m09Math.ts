import { apply, det, eig2, fromColumns, inverse, mul, rotation, type Mat2, type Vec2 } from '../../../../components/linalg'

/** ---------- Bases and coordinates ---------- */

export type BasisName = 'standard' | 'skew' | 'rotated' | 'diagonal' | 'parallel'

export const BASIS_OPTIONS: { value: BasisName; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'skew', label: 'Skew (2,0), (1,1)' },
  { value: 'rotated', label: 'Rotated 30 deg' },
  { value: 'diagonal', label: 'Diagonal (1,1), (-1,1)' },
  { value: 'parallel', label: 'Nearly parallel' },
]

/** Columns are the basis vectors written in standard coordinates. */
export function basisMatrix(name: BasisName): Mat2 {
  switch (name) {
    case 'standard':
      return [1, 0, 0, 1]
    case 'skew':
      return fromColumns([2, 0], [1, 1])
    case 'rotated':
      return rotation(Math.PI / 6)
    case 'diagonal':
      return fromColumns([1, 1], [-1, 1])
    case 'parallel':
      return fromColumns([2, 0], [2, 0.3])
  }
}

/** Coordinates of the standard vector x in basis B: c = B^-1 x. */
export function coordsIn(B: Mat2, x: Vec2): Vec2 | null {
  const inv = inverse(B)
  return inv ? apply(inv, x) : null
}

/** Matrix taking B-coordinates to C-coordinates: C^-1 B. */
export function changeMatrix(B: Mat2, C: Mat2): Mat2 | null {
  const inv = inverse(C)
  return inv ? mul(inv, B) : null
}

/** ---------- Same map, different matrix ---------- */

export type MapName = 'stretch' | 'asym' | 'shear' | 'rotation'

export const MAP_OPTIONS: { value: MapName; label: string }[] = [
  { value: 'stretch', label: 'Stretch along a tilted line' },
  { value: 'asym', label: 'Non-symmetric stretch' },
  { value: 'shear', label: 'Shear' },
  { value: 'rotation', label: 'Rotation by 40 deg' },
]

export function mapMatrix(name: MapName): Mat2 {
  switch (name) {
    case 'stretch':
      return [2, 1, 1, 2]
    case 'asym':
      return [4, 1, 2, 3]
    case 'shear':
      return [1, 1, 0, 1]
    case 'rotation':
      return rotation((40 * Math.PI) / 180)
  }
}

const deg = (r: number) => (r * 180) / Math.PI

/** Target angles (degrees) of the eigenbasis, or null if no real eigenbasis exists. */
export function eigenAngles(A: Mat2): [number, number] | null {
  const e = eig2(A)
  if (e.kind !== 'real' || !e.vectors) return null
  const norm180 = (a: number) => {
    let r = a % 180
    if (r < 0) r += 180
    return r
  }
  const a1 = norm180(deg(Math.atan2(e.vectors[0][1], e.vectors[0][0])))
  const a2 = norm180(deg(Math.atan2(e.vectors[1][1], e.vectors[1][0])))
  // b1 starts at 0 degrees, b2 at 90: pick representatives closest to those
  const near = (a: number, ref: number) => {
    let best = a
    for (const c of [a - 180, a, a + 180]) if (Math.abs(c - ref) < Math.abs(best - ref)) best = c
    return best
  }
  return [near(a1, 0), near(a2, 90)]
}

/** Unit basis whose vectors sit at angles a1, a2 (degrees). */
export function basisFromAngles(a1: number, a2: number): Mat2 {
  const r = (a: number): Vec2 => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]
  return fromColumns(r(a1), r(a2))
}

/** Basis blended from the standard one (s = 0) to the eigenbasis (s = 1), then tilted by `tilt` degrees. */
export function blendedBasis(A: Mat2, s: number, tilt: number): Mat2 {
  const target = eigenAngles(A) ?? [0, 90]
  const a1 = target[0] * s + tilt
  const a2 = 90 + (target[1] - 90) * s + tilt
  return basisFromAngles(a1, a2)
}

/** M = B^-1 A B, or null when B is singular. */
export function similar(A: Mat2, B: Mat2): Mat2 | null {
  const inv = inverse(B)
  return inv ? mul(inv, mul(A, B)) : null
}

export const trace = (m: Mat2) => m[0] + m[3]
export { det }

/** ---------- Frames (2D rigid poses, 3x3 homogeneous) ---------- */

export type Mat3 = [number, number, number, number, number, number, number, number, number]
export type Pose = { origin: Vec2; theta: number } // frame axes in world = columns of rotation(theta)

export const mul3 = (a: Mat3, b: Mat3): Mat3 => {
  const o = new Array(9).fill(0) as number[]
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) o[3 * i + j] += a[3 * i + k] * b[3 * k + j]
  return o as Mat3
}

export const apply3 = (m: Mat3, p: Vec2): Vec2 => [m[0] * p[0] + m[1] * p[1] + m[2], m[3] * p[0] + m[4] * p[1] + m[5]]

/** T_frame<-world: coordinates in the world to coordinates in the frame, x_f = R x_w + t. */
export function frameFromWorld(p: Pose): Mat3 {
  const [r00, r01, r10, r11] = rotation(-p.theta)
  const t: Vec2 = [-(r00 * p.origin[0] + r01 * p.origin[1]), -(r10 * p.origin[0] + r11 * p.origin[1])]
  return [r00, r01, t[0], r10, r11, t[1], 0, 0, 1]
}

/** T_world<-frame: the inverse of the above, built directly as [R^T | O]. */
export function worldFromFrame(p: Pose): Mat3 {
  const [r00, r01, r10, r11] = rotation(p.theta)
  return [r00, r01, p.origin[0], r10, r11, p.origin[1], 0, 0, 1]
}

/** Rigid part of T: R (2x2) and t. */
export const splitT = (T: Mat3): { R: Mat2; t: Vec2 } => ({ R: [T[0], T[1], T[3], T[4]], t: [T[2], T[5]] })

/** Camera center C = -R^T t of a world-to-camera transform. */
export function cameraCenter(T: Mat3): Vec2 {
  const { R, t } = splitT(T)
  const Rt: Mat2 = [R[0], R[2], R[1], R[3]]
  const v = apply(Rt, t)
  return [-v[0], -v[1]]
}
