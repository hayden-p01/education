import { cross, det, fromColumns, type Mat2, type Vec2 } from '../../../../components/linalg'

/** Window of both panels: x1 in [-5, 5], x2 in [-4, 4], UNIT svg pixels per unit. */
export const UNIT = 32
export const XMAX = 5
export const YMAX = 4
export const VIEW_W = 2 * XMAX * UNIT
export const VIEW_H = 2 * YMAX * UNIT

/** Math point to svg point (y flips). */
export const toSvg = (p: Vec2): Vec2 => [(p[0] + XMAX) * UNIT, (YMAX - p[1]) * UNIT]
/** Svg point to math point. */
export const fromSvg = (p: Vec2): Vec2 => [p[0] / UNIT - XMAX, YMAX - p[1] / UNIT]

/** Round to a grid, never returning -0. */
export const snap = (v: number, step = 0.5): number => {
  const r = Math.round(v / step) * step
  return Math.abs(r) < 1e-9 ? 0 : r
}
export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

/** First column a1 stays put. The second column slides from A2_START (independent) to A2_END (parallel to a1). */
export const A1: Vec2 = [2, 1]
export const A2_START: Vec2 = [-1, 2]
export const A2_END: Vec2 = [1, 0.5]

/** The matrix at squash level s in [0, 1]. det = 5 (1 - s), zero exactly at s = 1. */
export function matrixAt(s: number): Mat2 {
  const u = Math.round(s * 1e6) / 1e6
  const a2: Vec2 = [A2_START[0] + (A2_END[0] - A2_START[0]) * u, A2_START[1] + (A2_END[1] - A2_START[1]) * u]
  return fromColumns(A1, a2)
}

export type ModeKey = 'unique' | 'none' | 'infinite'
export const MODES: Record<ModeKey, { s: number; b: Vec2; label: string }> = {
  unique: { s: 0, b: [3, 4], label: 'Unique: the columns are independent' },
  none: { s: 1, b: [3, 4], label: 'None: the columns are parallel and b is off their line' },
  infinite: { s: 1, b: [3, 1.5], label: 'Infinite: the columns are parallel and b is on their line' },
}

export type Outcome =
  | { kind: 'unique'; x: Vec2 }
  | { kind: 'none' }
  | { kind: 'infinite'; xp: Vec2; v: Vec2 }

const EPS = 1e-9

/** Solve A x = b for a 2x2 matrix and say which of the three cases it is. */
export function solve2(A: Mat2, b: Vec2): Outcome {
  const d = det(A)
  if (Math.abs(d) > EPS) {
    return { kind: 'unique', x: [(A[3] * b[0] - A[1] * b[1]) / d, (-A[2] * b[0] + A[0] * b[1]) / d] }
  }
  const f2 = A[0] ** 2 + A[1] ** 2 + A[2] ** 2 + A[3] ** 2
  if (f2 < EPS) return Math.hypot(b[0], b[1]) < EPS ? { kind: 'infinite', xp: [0, 0], v: [1, 0] } : { kind: 'none' }
  // rank 1: every column is a multiple of one direction u, so b is reachable only if it is a multiple of u too
  const c1: Vec2 = [A[0], A[2]]
  const c2: Vec2 = [A[1], A[3]]
  const u = Math.hypot(...c1) >= Math.hypot(...c2) ? c1 : c2
  if (Math.abs(cross(u, b)) > 1e-7 * (1 + Math.hypot(...u) * Math.hypot(...b))) return { kind: 'none' }
  // minimum-norm particular solution of a rank-1 matrix: x = A^T b / ||A||_F^2
  const xp: Vec2 = [(A[0] * b[0] + A[2] * b[1]) / f2, (A[1] * b[0] + A[3] * b[1]) / f2]
  const r = Math.hypot(A[0], A[1]) >= Math.hypot(A[2], A[3]) ? ([A[0], A[1]] as Vec2) : ([A[2], A[3]] as Vec2)
  return { kind: 'infinite', xp, v: [-r[1], r[0]] }
}

/** Row i as a line a x1 + b x2 = c. */
export type Line = { a: number; b: number; c: number }
export const rowLines = (A: Mat2, b: Vec2): [Line, Line] => [
  { a: A[0], b: A[1], c: b[0] },
  { a: A[2], b: A[3], c: b[1] },
]

/** Two far points of the line a x + b y = c, or null for the empty or whole-plane equation 0 = c. */
export function lineEnds(l: Line, reach = 40): [Vec2, Vec2] | null {
  const n2 = l.a * l.a + l.b * l.b
  if (n2 < EPS) return null
  const p: Vec2 = [(l.c * l.a) / n2, (l.c * l.b) / n2]
  const n = Math.sqrt(n2)
  const d: Vec2 = [-l.b / n, l.a / n]
  return [[p[0] - reach * d[0], p[1] - reach * d[1]], [p[0] + reach * d[0], p[1] + reach * d[1]]]
}

/** Which preset the state matches, or 'custom'. */
export function modeOf(s: number, b: Vec2): ModeKey | 'custom' {
  for (const k of Object.keys(MODES) as ModeKey[]) {
    const m = MODES[k]
    if (Math.abs(m.s - s) < 1e-9 && Math.abs(m.b[0] - b[0]) < 1e-9 && Math.abs(m.b[1] - b[1]) < 1e-9) return k
  }
  return 'custom'
}
