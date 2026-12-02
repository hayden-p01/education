import { dot, norm, transpose, type Mat2, type Vec2 } from '../../../../components/linalg'

/** A subspace of the plane: only the origin, a line through the origin, or everything. */
export type Sub2 = { kind: 'zero' } | { kind: 'line'; dir: Vec2 } | { kind: 'plane' }

const EPS = 1e-9

export function rank2(m: Mat2): 0 | 1 | 2 {
  const scale = Math.max(Math.abs(m[0]), Math.abs(m[1]), Math.abs(m[2]), Math.abs(m[3]))
  if (scale < EPS) return 0
  return Math.abs(m[0] * m[3] - m[1] * m[2]) < 1e-7 * scale * scale ? 1 : 2
}

const unit = (v: Vec2): Vec2 => {
  const n = norm(v)
  return [v[0] / n, v[1] / n]
}

/** Row space of a 2x2 matrix, as a subspace of the input plane. */
export function rowSpace(m: Mat2): Sub2 {
  const r = rank2(m)
  if (r === 0) return { kind: 'zero' }
  if (r === 2) return { kind: 'plane' }
  const r1: Vec2 = [m[0], m[1]]
  const r2: Vec2 = [m[2], m[3]]
  return { kind: 'line', dir: unit(norm(r1) >= norm(r2) ? r1 : r2) }
}

/** Null space of a 2x2 matrix. */
export function nullSpace(m: Mat2): Sub2 {
  const row = rowSpace(m)
  if (row.kind === 'zero') return { kind: 'plane' }
  if (row.kind === 'plane') return { kind: 'zero' }
  return { kind: 'line', dir: [-row.dir[1], row.dir[0]] }
}

export const colSpace = (m: Mat2): Sub2 => rowSpace(transpose(m))
export const leftNullSpace = (m: Mat2): Sub2 => nullSpace(transpose(m))

/** Split v into its part in the row space and its part in the null space (input side of m). */
export function splitInput(m: Mat2, v: Vec2): { row: Vec2; nul: Vec2 } {
  const r = rowSpace(m)
  if (r.kind === 'plane') return { row: v, nul: [0, 0] }
  if (r.kind === 'zero') return { row: [0, 0], nul: v }
  const s = dot(v, r.dir)
  const row: Vec2 = [s * r.dir[0], s * r.dir[1]]
  return { row, nul: [v[0] - row[0], v[1] - row[1]] }
}

/** Split b into its column-space part and its left-null part (output side of m). */
export function splitOutput(m: Mat2, b: Vec2): { col: Vec2; left: Vec2 } {
  const s = splitInput(transpose(m), b)
  return { col: s.row, left: s.nul }
}

export const polar = (ang: number, rad: number): Vec2 => [rad * Math.cos((ang * Math.PI) / 180), rad * Math.sin((ang * Math.PI) / 180)]
export const toPolar = (v: Vec2): { ang: number; rad: number } => ({ ang: (Math.atan2(v[1], v[0]) * 180) / Math.PI, rad: norm(v) })

// ---- the 3x3 example of the lesson: A = [[1,0,2],[0,1,1],[1,1,3]], rank 2 ----
export type V3 = readonly [number, number, number]
export const A3 = [1, 0, 2, 0, 1, 1, 1, 1, 3] as const
export const LEFT_NULL3: V3 = [1, 1, -1]
export const NULL3: V3 = [-2, -1, 1]
export const COL1: V3 = [1, 0, 1]
export const COL2: V3 = [0, 1, 1]
export const dot3 = (u: V3, v: V3): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]

/** Split b into its column-space part p and its left-null part e (b = p + e). */
export function splitB(b: V3): { p: V3; e: V3 } {
  const s = dot3(b, LEFT_NULL3) / dot3(LEFT_NULL3, LEFT_NULL3)
  const e: V3 = [s * LEFT_NULL3[0], s * LEFT_NULL3[1], s * LEFT_NULL3[2]]
  return { p: [b[0] - e[0], b[1] - e[1], b[2] - e[2]], e }
}

/** Oblique projection of a 3D point to the svg, x toward the viewer, y right, z up. */
export const SCREEN = { ox: 240, oy: 170, u: 32, ex: [-0.45, 0.3], ey: [0.9, 0.1], ez: [0, -0.85] } as const
export function project3(p: V3): Vec2 {
  const { ox, oy, u, ex, ey, ez } = SCREEN
  return [ox + u * (p[0] * ex[0] + p[1] * ey[0] + p[2] * ez[0]), oy + u * (p[0] * ex[1] + p[1] * ey[1] + p[2] * ez[1])]
}

/** The three rows of A combined with weights y: coefficients of x1, x2, x3 and the right side. */
export function combine(y: V3, b: V3): { c: V3; d: number } {
  const a = A3
  return {
    c: [0, 1, 2].map((j) => y[0] * a[j] + y[1] * a[3 + j] + y[2] * a[6 + j]) as unknown as V3,
    d: dot3(y, b),
  }
}
