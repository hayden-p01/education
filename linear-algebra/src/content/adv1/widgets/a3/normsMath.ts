// Pure math for the A3 norm widgets. A 2x2 matrix is row-major [a, b, c, d].
import { svd2, type Mat2, type Vec2 } from '../../../../components/linalg'

export type Norms = { spectral: number; fro: number; nuclear: number; one: number; inf: number; s2: number }

/** The five matrix norms of a 2x2 matrix. */
export function norms2(m: Mat2): Norms {
  const { s } = svd2(m)
  return {
    spectral: s[0],
    s2: s[1],
    fro: Math.hypot(m[0], m[1], m[2], m[3]),
    nuclear: s[0] + s[1],
    one: Math.max(Math.abs(m[0]) + Math.abs(m[2]), Math.abs(m[1]) + Math.abs(m[3])),
    inf: Math.max(Math.abs(m[0]) + Math.abs(m[1]), Math.abs(m[2]) + Math.abs(m[3])),
  }
}

export type BallKind = 'euclid' | 'one' | 'inf'

/** Corner points of the unit ball in the chosen norm (the circle is sampled). */
export function ballPoints(kind: BallKind, n = 96): Vec2[] {
  if (kind === 'one')
    return [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 0],
    ]
  if (kind === 'inf')
    return [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
      [1, 1],
    ]
  return Array.from({ length: n + 1 }, (_, i) => [Math.cos((2 * Math.PI * i) / n), Math.sin((2 * Math.PI * i) / n)] as Vec2)
}

/** The ball point that A stretches most, with its stretch, measured in the chosen norm. */
export function worstPoint(m: Mat2, kind: BallKind): { x: Vec2; stretch: number } {
  const lenOf = (v: Vec2) => (kind === 'one' ? Math.abs(v[0]) + Math.abs(v[1]) : kind === 'inf' ? Math.max(Math.abs(v[0]), Math.abs(v[1])) : Math.hypot(v[0], v[1]))
  let best: Vec2 = [1, 0]
  let stretch = -1
  const candidates: Vec2[] = kind === 'euclid' ? ballPoints('euclid', 720) : kind === 'one' ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : [[1, 1], [-1, 1], [-1, -1], [1, -1]]
  for (const x of candidates) {
    const y: Vec2 = [m[0] * x[0] + m[1] * x[1], m[2] * x[0] + m[3] * x[1]]
    const r = lenOf(y)
    if (r > stretch) {
      stretch = r
      best = x
    }
  }
  return { x: best, stretch }
}
