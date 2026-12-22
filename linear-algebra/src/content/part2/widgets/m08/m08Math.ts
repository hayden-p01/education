// Pure math for the lesson 08 widgets. Conventions: docs/CONVENTIONS.md (column vectors, matrices act on the left).
import { mul, rotation, transpose, type Mat2, type Vec2 } from '../../../../components/linalg'

export type Vec3 = readonly [number, number, number]
/** A 3x3 matrix stored as three rows. */
export type Mat3 = readonly [Vec3, Vec3, Vec3]

export const I3: Mat3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
export const rad = (deg: number): number => (deg * Math.PI) / 180
export const deg = (r: number): number => (r * 180) / Math.PI
export const wrap180 = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180
export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

export const dot3 = (u: Vec3, v: Vec3): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
export const sub3 = (u: Vec3, v: Vec3): Vec3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]]
export const add3 = (u: Vec3, v: Vec3): Vec3 => [u[0] + v[0], u[1] + v[1], u[2] + v[2]]
export const scale3 = (u: Vec3, k: number): Vec3 => [u[0] * k, u[1] * k, u[2] * k]
export const norm3 = (u: Vec3): number => Math.sqrt(dot3(u, u))
export const cross3 = (u: Vec3, v: Vec3): Vec3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]

export const apply3 = (m: Mat3, v: Vec3): Vec3 => [dot3(m[0], v), dot3(m[1], v), dot3(m[2], v)]
export const transpose3 = (m: Mat3): Mat3 => [
  [m[0][0], m[1][0], m[2][0]],
  [m[0][1], m[1][1], m[2][1]],
  [m[0][2], m[1][2], m[2][2]],
]
export const mul3 = (a: Mat3, b: Mat3): Mat3 => {
  const bt = transpose3(b)
  const row = (r: Vec3): Vec3 => [dot3(r, bt[0]), dot3(r, bt[1]), dot3(r, bt[2])]
  return [row(a[0]), row(a[1]), row(a[2])]
}
export const det3 = (m: Mat3): number => dot3(m[0], cross3(m[1], m[2]))
/** Frobenius norm of RᵀR - I: how far a matrix is from orthogonal. */
export function defect3(m: Mat3): number {
  const p = mul3(transpose3(m), m)
  let s = 0
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += (p[i][j] - (i === j ? 1 : 0)) ** 2
  return Math.sqrt(s)
}

/** Rotation about the x axis by an angle in degrees. */
export function rotX(d: number): Mat3 {
  const c = Math.cos(rad(d))
  const s = Math.sin(rad(d))
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ]
}
export function rotY(d: number): Mat3 {
  const c = Math.cos(rad(d))
  const s = Math.sin(rad(d))
  return [
    [c, 0, s],
    [0, 1, 0],
    [-s, 0, c],
  ]
}
export function rotZ(d: number): Mat3 {
  const c = Math.cos(rad(d))
  const s = Math.sin(rad(d))
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ]
}

/** Euler angles in degrees: R = Rz(yaw) Ry(pitch) Rx(roll). */
export type Euler = { yaw: number; pitch: number; roll: number }
export const fromEuler = (e: Euler): Mat3 => mul3(rotZ(e.yaw), mul3(rotY(e.pitch), rotX(e.roll)))

/** Read yaw, pitch, roll back from a rotation matrix. At pitch ±90 only yaw ∓ roll is defined, so roll is set to 0. */
export function toEuler(r: Mat3): Euler {
  const s = clamp(-r[2][0], -1, 1)
  const pitch = Math.asin(s)
  if (Math.abs(s) > 1 - 1e-12) return { yaw: deg(Math.atan2(-r[0][1], r[1][1])), pitch: deg(pitch), roll: 0 }
  return { yaw: deg(Math.atan2(r[1][0], r[0][0])), pitch: deg(pitch), roll: deg(Math.atan2(r[2][1], r[2][2])) }
}

/** Unit quaternion (x, y, z, w) of a rotation matrix, with w >= 0. */
export function toQuat(r: Mat3): [number, number, number, number] {
  const tr = r[0][0] + r[1][1] + r[2][2]
  let q: [number, number, number, number]
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2
    q = [(r[2][1] - r[1][2]) / s, (r[0][2] - r[2][0]) / s, (r[1][0] - r[0][1]) / s, s / 4]
  } else if (r[0][0] > r[1][1] && r[0][0] > r[2][2]) {
    const s = Math.sqrt(1 + r[0][0] - r[1][1] - r[2][2]) * 2
    q = [s / 4, (r[0][1] + r[1][0]) / s, (r[0][2] + r[2][0]) / s, (r[2][1] - r[1][2]) / s]
  } else if (r[1][1] > r[2][2]) {
    const s = Math.sqrt(1 + r[1][1] - r[0][0] - r[2][2]) * 2
    q = [(r[0][1] + r[1][0]) / s, s / 4, (r[1][2] + r[2][1]) / s, (r[0][2] - r[2][0]) / s]
  } else {
    const s = Math.sqrt(1 + r[2][2] - r[0][0] - r[1][1]) * 2
    q = [(r[0][2] + r[2][0]) / s, (r[1][2] + r[2][1]) / s, s / 4, (r[1][0] - r[0][1]) / s]
  }
  return q[3] < 0 ? [-q[0], -q[1], -q[2], -q[3]] : q
}

export type Nudge = { dyaw: number; dpitch: number; droll: number; dquat: number; euler: number }

/** Turn the orientation by `step` degrees about world x and about world y; report how much the Euler angles and the quaternion move (worst of the two axes). */
export function eulerNudge(e: Euler, step = 1): Nudge {
  const r = fromEuler(e)
  const q0 = toQuat(r)
  const e0 = toEuler(r)
  let best: Nudge = { dyaw: 0, dpitch: 0, droll: 0, dquat: 0, euler: 0 }
  for (const nudge of [rotX(step), rotY(step)]) {
    const r1 = mul3(nudge, r)
    const e1 = toEuler(r1)
    const q1 = toQuat(r1)
    const sign = q0[0] * q1[0] + q0[1] * q1[1] + q0[2] * q1[2] + q0[3] * q1[3] < 0 ? -1 : 1
    const dq = Math.max(...q0.map((v, i) => Math.abs(v - sign * q1[i])))
    const dyaw = Math.abs(wrap180(e1.yaw - e0.yaw))
    const dpitch = Math.abs(e1.pitch - e0.pitch)
    const droll = Math.abs(wrap180(e1.roll - e0.roll))
    const euler = Math.max(dyaw, dpitch, droll)
    if (euler >= best.euler) best = { dyaw, dpitch, droll, dquat: dq, euler }
  }
  return best
}

/** Angle in degrees between the yaw axis (world z) and the roll axis (the body x axis after yaw and pitch), as lines: 90 means independent, 0 means locked. */
export function axisGap(e: Euler): number {
  const rollAxis = apply3(mul3(rotZ(e.yaw), rotY(e.pitch)), [1, 0, 0])
  return deg(Math.acos(clamp(Math.abs(rollAxis[2]), 0, 1))) // angle from the z line, folded into 0..90
}

// ---- 2D rigid maps -------------------------------------------------------------------------------------------

export type RigidMode = 'rotation' | 'reflection' | 'slanted'

/** The 2x2 matrix of each mode: rotation by a degrees, reflection across the line at a degrees, or a rotation after a shear of size s. */
export function rigidMatrix(mode: RigidMode, a: number, slant: number): Mat2 {
  const t = rad(a)
  if (mode === 'rotation') return rotation(t)
  if (mode === 'reflection') return [Math.cos(2 * t), Math.sin(2 * t), Math.sin(2 * t), -Math.cos(2 * t)]
  return mul(rotation(t), [1, slant, 0, 1])
}

/** QᵀQ for a 2x2 matrix. */
export const gram2 = (q: Mat2): Mat2 => mul(transpose(q), q)
export const colsOf = (q: Mat2): [Vec2, Vec2] => [
  [q[0], q[2]],
  [q[1], q[3]],
]

// ---- Gram-Schmidt ----------------------------------------------------------------------------------------------

export type GS = {
  /** orthonormal vectors q_k */
  q: Vec3[]
  /** leftovers v_k before normalizing */
  v: Vec3[]
  /** R[j][k] = q_jᵀ a_k for j <= k (R[k][k] = |v_k|), zero below the diagonal */
  r: number[][]
  /** p_k, the sum of the shadows of a_k on q_0..q_{k-1} */
  p: Vec3[]
}

/** Gram-Schmidt on the vectors a (modified form: subtract each shadow from the running leftover). */
export function gramSchmidt(a: readonly Vec3[]): GS {
  const n = a.length
  const q: Vec3[] = []
  const v: Vec3[] = []
  const p: Vec3[] = []
  const r: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0))
  for (let k = 0; k < n; k++) {
    let left: Vec3 = a[k]
    let shadow: Vec3 = [0, 0, 0]
    for (let j = 0; j < k; j++) {
      r[j][k] = dot3(q[j], left)
      const s = scale3(q[j], r[j][k])
      shadow = add3(shadow, s)
      left = sub3(left, s)
    }
    r[k][k] = norm3(left)
    v.push(left)
    p.push(shadow)
    q.push(r[k][k] > 1e-12 ? scale3(left, 1 / r[k][k]) : [0, 0, 0])
  }
  return { q, v, r, p }
}

export const PLANE_BASE: readonly Vec3[] = [
  [3, 4, 0],
  [1, 3, 0],
]
export const SPACE_BASE: readonly Vec3[] = [
  [2.4, 0.6, 0.2],
  [-0.4, 2.2, 0.5],
  [0.5, 0.6, 2.4],
]

/** Move every vector toward its shadow on the span of the earlier ones. t = 0 keeps `base`; t near 1 leaves each leftover (1 - t) times as long, so the set is nearly dependent. */
export function squashVectors(base: readonly Vec3[], t: number): Vec3[] {
  const gs = gramSchmidt(base)
  return base.map((v, k) => (k === 0 ? v : add3(v, scale3(sub3(gs.p[k], v), t))))
}

/** The vectors of the stepper at "squash" t: the hand example (3, 4), (1, 3) in the plane, three slanted arrows in space. */
export const stepperVectors = (space: boolean, t: number): Vec3[] => squashVectors(space ? SPACE_BASE : PLANE_BASE, t)

export type Stage = { k: number; kind: 'show' | 'normalize' | 'shadow' | 'leftover' }

/** What each frame of the stepper does. Frame 0 shows the inputs; vector 0 only normalizes; later vectors go shadow, leftover, normalize. */
export function stageOf(frame: number): Stage {
  if (frame <= 0) return { k: 0, kind: 'show' }
  if (frame === 1) return { k: 0, kind: 'normalize' }
  const k = Math.floor((frame - 2) / 3) + 1
  const kinds = ['shadow', 'leftover', 'normalize'] as const
  return { k, kind: kinds[(frame - 2) % 3] }
}

// ---- A book as a cuboid, and an orthographic camera -------------------------------------------------------------

export const BOOK: Vec3 = [0.75, 1.05, 0.22]
/** Faces of the book: outward normal in the book's own frame, then four corners. Index 0 is the cover. */
export const FACES: { n: Vec3; pts: Vec3[] }[] = (() => {
  const [x, y, z] = BOOK
  const f = (n: Vec3, pts: Vec3[]) => ({ n, pts })
  return [
    f([0, 0, 1], [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]),
    f([0, 0, -1], [[-x, -y, -z], [-x, y, -z], [x, y, -z], [x, -y, -z]]),
    f([-1, 0, 0], [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]]),
    f([1, 0, 0], [[x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]]),
    f([0, 1, 0], [[-x, y, -z], [-x, y, z], [x, y, z], [x, y, -z]]),
    f([0, -1, 0], [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]),
  ]
})()

/** Camera: looks from the -y side, raised by `el` degrees and swung by `az` degrees about z. Returns screen x, screen up and the depth toward the viewer. */
export function camera(az: number, el: number): (p: Vec3) => [number, number, number] {
  const rz = rotZ(az)
  const e = rad(el)
  const up: Vec3 = [0, Math.sin(e), Math.cos(e)]
  const toward: Vec3 = [0, -Math.cos(e), Math.sin(e)]
  return (p) => {
    const w = apply3(rz, p)
    return [w[0], dot3(up, w), dot3(toward, w)]
  }
}

/** Faces of the book rotated by R that face the viewer, as screen polygons (x right, y up), with the face index. */
export function visibleFaces(r: Mat3, cam: (p: Vec3) => [number, number, number]): { index: number; pts: [number, number][]; shade: number }[] {
  const out: { index: number; pts: [number, number][]; shade: number }[] = []
  const o = cam([0, 0, 0])
  FACES.forEach((face, index) => {
    const n = cam(apply3(r, face.n))
    const facing = n[2] - o[2]
    if (facing <= 1e-9) return
    out.push({ index, pts: face.pts.map((p) => { const s = cam(apply3(r, p)); return [s[0], s[1]] as [number, number] }), shade: facing })
  })
  return out
}
