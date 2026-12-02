import type { Vec2 } from '../../../../components'
import { inverse, fromColumns, apply } from '../../../../components'

export type Vec3 = readonly [number, number, number]

/** 2D: a1 is fixed, a2 tilts. At w = 0, a2 = 1.5 a1 exactly, so the two arrows are parallel. */
export const A1: Vec2 = [2, 1]
export const a2Of = (w: number): Vec2 => [3 - 1.5 * w, 1.5 + 3 * w]
/** A target point to try to reach in 2D. */
export const TARGET2: Vec2 = [3, -1]

export const cross2 = (a: Vec2, b: Vec2) => a[0] * b[1] - a[1] * b[0]
const len = (a: Vec2) => Math.hypot(a[0], a[1])

export const combo2 = (c1: number, c2: number, w: number): Vec2 => {
  const a2 = a2Of(w)
  return [c1 * A1[0] + c2 * a2[0], c1 * A1[1] + c2 * a2[1]]
}

/** Sine of the angle between a1 and a2(w). Below 0.02 the span is drawn as a line. */
export const sinAngle2 = (w: number) => Math.abs(cross2(A1, a2Of(w))) / (len(A1) * len(a2Of(w)))
export const spanKind2 = (w: number): 'plane' | 'line' => (sinAngle2(w) < 0.02 ? 'line' : 'plane')

/** Coefficients that reach b from a1 and a2(w), or null when the arrows are parallel. */
export function coeffs2(w: number, b: Vec2): Vec2 | null {
  const inv = inverse(fromColumns(A1, a2Of(w)), 1e-9)
  return inv ? apply(inv, b) : null
}

/** In the parallel case, is b on the line? Otherwise b is always reachable. */
export function reachable2(w: number, b: Vec2): boolean {
  if (spanKind2(w) === 'plane') return true
  return Math.abs(cross2(A1, b)) / (len(A1) * len(b)) < 1e-6
}

/** 3D: a1 and a2 span a plane; a3 lifts out of it by w times the plane normal. */
export const B1: Vec3 = [2, 0, 1]
export const B2: Vec3 = [0, 2, 1]
export const NORMAL: Vec3 = [-1, -1, 2]
export const b3Of = (w: number): Vec3 => [1 + 0.5 * w * NORMAL[0], 1 + 0.5 * w * NORMAL[1], 1 + 0.5 * w * NORMAL[2]]

export const det3 = (a: Vec3, b: Vec3, c: Vec3) =>
  a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])

export const rank3 = (w: number): 2 | 3 => (Math.abs(det3(B1, B2, b3Of(w))) < 1e-6 ? 2 : 3)

export const combo3 = (c1: number, c2: number, c3: number, w: number): Vec3 => {
  const b3 = b3Of(w)
  return [0, 1, 2].map((i) => c1 * B1[i] + c2 * B2[i] + c3 * b3[i]) as unknown as Vec3
}

/** Orthographic view: rotate about the vertical (z) axis by az, then tilt by el. Returns screen x, y (y up). */
export function project3(p: Vec3, az: number, el: number): Vec2 {
  const x = p[0] * Math.cos(az) - p[1] * Math.sin(az)
  const depth = p[0] * Math.sin(az) + p[1] * Math.cos(az)
  return [x, p[2] * Math.cos(el) + depth * Math.sin(el)]
}
