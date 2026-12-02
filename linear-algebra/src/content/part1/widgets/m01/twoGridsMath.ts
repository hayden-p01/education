import type { Mat2, Vec2 } from '../../../../components'
import { apply, fromColumns, inverse } from '../../../../components'

export const VIEW = 400
export const RANGE = 5
export const PX = VIEW / (2 * RANGE)
export const toSvg = (p: Vec2): Vec2 => [VIEW / 2 + p[0] * PX, VIEW / 2 - p[1] * PX]
export const fromSvg = (p: Vec2): Vec2 => [(p[0] - VIEW / 2) / PX, (VIEW / 2 - p[1]) / PX]

export const snap = (x: number) => Math.round(x * 10) / 10
export const clampView = (p: Vec2): Vec2 => [Math.max(-RANGE + 0.2, Math.min(RANGE - 0.2, p[0])), Math.max(-RANGE + 0.2, Math.min(RANGE - 0.2, p[1]))]

export type Basis = { b1: Vec2; b2: Vec2 }

export const PRESETS: { value: string; label: string; basis: Basis }[] = [
  { value: 'skew', label: 'Skewed: (1, 0), (1, 1)', basis: { b1: [1, 0], b2: [1, 1] } },
  { value: 'rot', label: 'Rotated: (1, 1), (-1, 1)', basis: { b1: [1, 1], b2: [-1, 1] } },
  { value: 'long', label: 'Long and thin: (3, 1), (-0.5, 0.5)', basis: { b1: [3, 1], b2: [-0.5, 0.5] } },
  { value: 'std', label: 'Standard: (1, 0), (0, 1)', basis: { b1: [1, 0], b2: [0, 1] } },
]

export const scaled = (b: Basis, s: number): Basis => ({ b1: [b.b1[0] * s, b.b1[1] * s], b2: [b.b2[0] * s, b.b2[1] * s] })

/** Coordinates c with B c = v, or null when the two basis arrows are parallel (not a basis). */
export function coordsIn(b: Basis, v: Vec2): Vec2 | null {
  const B: Mat2 = fromColumns(b.b1, b.b2)
  const inv = inverse(B, 1e-6)
  return inv ? apply(inv, v) : null
}

/** Rebuild v from coordinates: c1 b1 + c2 b2. */
export const rebuild = (b: Basis, c: Vec2): Vec2 => [c[0] * b.b1[0] + c[1] * b.b2[0], c[0] * b.b1[1] + c[1] * b.b2[1]]

export type Line = { x1: number; y1: number; x2: number; y2: number; family: 1 | 2 }

/** Grid lines of the basis: the lines c1 = k (parallel to b2) and c2 = k (parallel to b1), k = -n..n. */
export function basisGrid(b: Basis, n: number, reach = 30): Line[] {
  const out: Line[] = []
  const l1 = Math.hypot(...b.b1)
  const l2 = Math.hypot(...b.b2)
  for (let k = -n; k <= n; k++) {
    const p: Vec2 = [k * b.b1[0], k * b.b1[1]]
    const d: Vec2 = [(b.b2[0] / l2) * reach, (b.b2[1] / l2) * reach]
    out.push({ x1: p[0] - d[0], y1: p[1] - d[1], x2: p[0] + d[0], y2: p[1] + d[1], family: 1 })
    const q: Vec2 = [k * b.b2[0], k * b.b2[1]]
    const e: Vec2 = [(b.b1[0] / l1) * reach, (b.b1[1] / l1) * reach]
    out.push({ x1: q[0] - e[0], y1: q[1] - e[1], x2: q[0] + e[0], y2: q[1] + e[1], family: 2 })
  }
  return out
}
