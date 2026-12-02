import { diag, mul, rotation, svd2, unitCircle, apply, type Mat2, type Vec2 } from '../../../components/linalg'

/** Frames per phase. Frame 0 is the input, frames 1..16 are Vt, 17..32 are Sigma, 33..48 are U. */
export const PHASE = 16
export const STEPS = 3 * PHASE

export type Phases = { pv: number; ps: number; pu: number }

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Wrap an angle into (-pi, pi] so rotations take the short way. */
export function wrapAngle(a: number): number {
  let x = a % (2 * Math.PI)
  if (x > Math.PI) x -= 2 * Math.PI
  if (x <= -Math.PI) x += 2 * Math.PI
  return x
}

export function phases(t: number): Phases {
  return { pv: clamp01(t / PHASE), ps: clamp01((t - PHASE) / PHASE), pu: clamp01((t - 2 * PHASE) / PHASE) }
}

/** Stage 0 input, 1 after Vt, 2 after Sigma, 3 after U; the step in progress counts as that step's number. */
export function stageOf(t: number): number {
  return t <= 0 ? 0 : Math.min(3, Math.ceil(t / PHASE))
}
export const stageFrame = (stage: number): number => stage * PHASE

export type Factors = { theta: number; phi: number; s1: number; s2: number; s2signed: number; thetaDeg: number; phiDeg: number }

export function factors(A: Mat2): Factors {
  const f = svd2(A)
  const theta = wrapAngle(f.theta)
  const phi = wrapAngle(f.phi)
  return { theta, phi, s1: f.s[0], s2: f.s[1], s2signed: f.s2signed, thetaDeg: (theta * 180) / Math.PI, phiDeg: (phi * 180) / Math.PI }
}

/** M(t) = R(phi pu) diag(1 + (s1-1) ps, 1 + (s2s-1) ps) R(theta pv). Angles are interpolated, not entries. */
export function transformAt(f: Factors, t: number): Mat2 {
  const { pv, ps, pu } = phases(t)
  return mul(rotation(f.phi * pu), mul(diag(1 + (f.s1 - 1) * ps, 1 + (f.s2signed - 1) * ps), rotation(f.theta * pv)))
}

export type Scene = {
  circle: Vec2[]
  v1: Vec2
  v2: Vec2
  dot: Vec2
  tick: [Vec2, Vec2]
  ghost: Vec2[]
}

const CIRCLE = unitCircle(96)

/** Everything drawn at frame t: circle, singular-vector arrows (right singular vectors, carried along), marker, ghost. */
export function sceneAt(A: Mat2, f: Factors, t: number): Scene {
  const M = transformAt(f, t)
  const R = rotation(-f.theta) // columns are v1, v2
  const v1 = apply(M, [R[0], R[2]])
  const v2 = apply(M, [R[1], R[3]])
  return {
    circle: CIRCLE.map((p) => apply(M, p)),
    v1,
    v2,
    dot: apply(M, [1, 0]),
    tick: [apply(M, [0, 0.82]), apply(M, [0, 1.1])],
    ghost: CIRCLE.map((p) => apply(A, p)),
  }
}

export type Preset = { id: string; label: string; m: Mat2 }
export const PRESETS: Preset[] = [
  { id: 'general', label: 'general [[1.5, 0.8], [0.4, 1]]', m: [1.5, 0.8, 0.4, 1] },
  { id: 'shear', label: 'shear [[1, 1], [0, 1]]', m: [1, 1, 0, 1] },
  { id: 'symmetric', label: 'symmetric [[2, 1], [1, 2]]', m: [2, 1, 1, 2] },
  { id: 'rank1', label: 'rank 1 [[1, 2], [0.5, 1]]', m: [1, 2, 0.5, 1] },
  { id: 'reflection', label: 'reflection-like [[0, 1], [1, 0]]', m: [0, 1, 1, 0] },
  { id: 'lesson', label: 'lesson example [[3, 0], [4, 5]]', m: [3, 0, 4, 5] },
  { id: 'flip', label: 'det < 0 [[1.5, 0.8], [0.4, -1]]', m: [1.5, 0.8, 0.4, -1] },
  { id: 'rotation', label: 'rotation 30 deg', m: [Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6), Math.sin(Math.PI / 6), Math.cos(Math.PI / 6)] },
]
