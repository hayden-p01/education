// Pure math for the lesson 14 widgets. Conventions: docs/CONVENTIONS.md (column vectors, Mat2 row-major, J is m x n).
import { apply, det, svd2, type Mat2, type Vec2 } from '../../../../components/linalg'

export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))
export const snap = (x: number, step = 0.1): number => Math.round(x / step) * step

/** A smooth or kinked map R^2 -> R^2 together with its Jacobian at a point. */
export type Map2 = {
  f: (p: Vec2) => Vec2
  /** Jacobian at p (for the kink map, the one-sided slope with relu'(0) = 0, as autograd uses) */
  jac: (p: Vec2) => Mat2
}

/** The lesson's worked map f(x, y) = (x^2 + y, x + y^2). */
export const foldMap: Map2 = {
  f: ([x, y]) => [x * x + y, x + y * y],
  jac: ([x, y]) => [2 * x, 1, 1, 2 * y],
}

const relu = (t: number) => (t > 0 ? t : 0)
const reluPrime = (t: number) => (t > 0 ? 1 : 0)

/** A ReLU-style map f(x, y) = (relu(x) + y/2, x/2 + relu(y)), which has kinks on both axes. */
export const kinkMap: Map2 = {
  f: ([x, y]) => [relu(x) + 0.5 * y, 0.5 * x + relu(y)],
  jac: ([x, y]) => [reluPrime(x), 0.5, 0.5, reluPrime(y)],
}

/** The second map of the chain-rule example, g(u, v) = (u v, u + v^2). */
export const gMap: Map2 = {
  f: ([u, v]) => [u * v, u + v * v],
  jac: ([u, v]) => [v, u, 1, 2 * v],
}

/** Polar coordinates (r, theta) -> (r cos theta, r sin theta). */
export const polarMap: Map2 = {
  f: ([r, t]) => [r * Math.cos(t), r * Math.sin(t)],
  jac: ([r, t]) => [Math.cos(t), -r * Math.sin(t), Math.sin(t), r * Math.cos(t)],
}

export type MapName = 'smooth' | 'kink'
export const MAPS: Record<MapName, Map2> = { smooth: foldMap, kink: kinkMap }

/** Zoomed image of the point u (in [-1, 1]^2): (f(p + s u) - f(p)) / s, so the window is magnified by 1/s. */
export function zoomed(map: Map2, p: Vec2, s: number, u: Vec2): Vec2 {
  const a = map.f(p)
  const b = map.f([p[0] + s * u[0], p[1] + s * u[1]])
  return [(b[0] - a[0]) / s, (b[1] - a[1]) / s]
}

/** The grid of the window [-1, 1]^2 as polylines: `lines` lines each way with `n` samples, mapped by `fn`. */
export function gridLines(fn: (u: Vec2) => Vec2, lines = 9, n = 21): Vec2[][] {
  const out: Vec2[][] = []
  for (let i = 0; i < lines; i++) {
    const c = -1 + (2 * i) / (lines - 1)
    out.push(Array.from({ length: n }, (_, k) => fn([c, -1 + (2 * k) / (n - 1)])))
    out.push(Array.from({ length: n }, (_, k) => fn([-1 + (2 * k) / (n - 1), c])))
  }
  return out
}

/** Largest distance, over the grid of the window, between the zoomed map and the parallelogram J u. */
export function zoomGap(map: Map2, p: Vec2, s: number, lines = 9, n = 21): number {
  const J = map.jac(p)
  let worst = 0
  for (const line of gridLines((u) => u, lines, n)) {
    for (const u of line) {
      const z = zoomed(map, p, s, u)
      const l = apply(J, u)
      worst = Math.max(worst, Math.hypot(z[0] - l[0], z[1] - l[1]))
    }
  }
  return worst
}

/** Error of the linear model: |f(p + d) - f(p) - J d|. */
export function linearError(map: Map2, p: Vec2, d: Vec2): number {
  const a = map.f(p)
  const b = map.f([p[0] + d[0], p[1] + d[1]])
  const l = apply(map.jac(p), d)
  return Math.hypot(b[0] - a[0] - l[0], b[1] - a[1] - l[1])
}

/** Signed area of a polygon (shoelace); positive when counter-clockwise. */
export function shoelace(pts: readonly Vec2[]): number {
  let s = 0
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    s += x1 * y2 - x2 * y1
  }
  return s / 2
}

// ---------------------------------------------------------------------------------------------
// Two-link arm: joint angles (t1, t2) in, hand position out.

export const L1 = 1
export const L2 = 0.8

export const armHand = ([t1, t2]: Vec2): Vec2 => [L1 * Math.cos(t1) + L2 * Math.cos(t1 + t2), L1 * Math.sin(t1) + L2 * Math.sin(t1 + t2)]
export const armElbow = ([t1]: Vec2): Vec2 => [L1 * Math.cos(t1), L1 * Math.sin(t1)]
/** Jacobian of the hand position, 2 x 2: rows are hand x and y, columns are joint 1 and joint 2. */
export const armJac = ([t1, t2]: Vec2): Mat2 => [
  -L1 * Math.sin(t1) - L2 * Math.sin(t1 + t2),
  -L2 * Math.sin(t1 + t2),
  L1 * Math.cos(t1) + L2 * Math.cos(t1 + t2),
  L2 * Math.cos(t1 + t2),
]

/** Damped pseudo-inverse V diag(s / (s^2 + lambda^2)) U^T. With lambda = 0 it is the plain pseudo-inverse. */
export function dampedPinv(J: Mat2, lambda: number): Mat2 {
  const { U, s, Vt } = svd2(J)
  const tol = 1e-9 * Math.max(1, s[0])
  const w = s.map((v) => (v <= tol ? 0 : v / (v * v + lambda * lambda)))
  // J+ = V diag(w) U^T, with V = Vt^T
  const V: Mat2 = [Vt[0], Vt[2], Vt[1], Vt[3]]
  const D: Mat2 = [w[0], 0, 0, w[1]]
  const Ut: Mat2 = [U[0], U[2], U[1], U[3]]
  const VD: Mat2 = [V[0] * D[0], V[1] * D[3], V[2] * D[0], V[3] * D[3]]
  return [VD[0] * Ut[0] + VD[1] * Ut[2], VD[0] * Ut[1] + VD[1] * Ut[3], VD[2] * Ut[0] + VD[3] * Ut[2], VD[2] * Ut[1] + VD[3] * Ut[3]]
}

export type IkStep = { theta: Vec2; hand: Vec2; err: number; step: number }

/** Iterate theta <- theta + J+ (target - hand(theta)); entry 0 is the start pose. */
export function ikTrajectory(start: Vec2, target: Vec2, lambda: number, n: number): IkStep[] {
  const out: IkStep[] = []
  let theta: Vec2 = start
  let step = 0
  for (let i = 0; i <= n; i++) {
    const hand = armHand(theta)
    const e: Vec2 = [target[0] - hand[0], target[1] - hand[1]]
    out.push({ theta, hand, err: Math.hypot(e[0], e[1]), step })
    const d = apply(dampedPinv(armJac(theta), lambda), e)
    step = Math.hypot(d[0], d[1])
    theta = [theta[0] + d[0], theta[1] + d[1]]
  }
  return out
}

export const armDet = (theta: Vec2): number => det(armJac(theta))
