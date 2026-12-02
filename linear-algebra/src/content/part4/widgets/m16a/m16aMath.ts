import { apply, det, eig2, inverse, type Mat2, type Vec2 } from '../../../../components'

/** The double-well test function: f = (x^2 - 1)^2 / 4 + y^2 / 2 + x y / 4. Saddle at the origin, two minima near (+-1.03, -+0.26). */
export const dwF = (x: number, y: number): number => 0.25 * (x * x - 1) ** 2 + 0.5 * y * y + 0.25 * x * y
export const dwGrad = (x: number, y: number): Vec2 => [x * (x * x - 1) + 0.25 * y, y + 0.25 * x]
export const dwHess = (x: number, _y: number): Mat2 => [3 * x * x - 1, 0.25, 0.25, 1]

/** Eigenvalues (ascending) and unit eigenvectors of a symmetric 2x2 matrix. */
export function symEig(h: Mat2): { values: [number, number]; vectors: [Vec2, Vec2] } {
  const e = eig2(h)
  if (e.kind !== 'real') return { values: [h[0], h[3]], vectors: [[1, 0], [0, 1]] }
  const vecs = e.vectors ?? ([[1, 0], [0, 1]] as [Vec2, Vec2])
  // eig2 returns largest first; flip to ascending (flattest first).
  return { values: [e.values[1], e.values[0]], vectors: [vecs[1], vecs[0]] }
}

export type Definiteness = 'bowl' | 'saddle' | 'valley'
/** Bowl: both eigenvalues positive. Saddle: mixed signs. Valley: some eigenvalue about 0 or both negative (ridge). */
export function classify(values: [number, number], eps = 1e-6): Definiteness {
  if (values[0] > eps) return 'bowl'
  if (values[0] < -eps && values[1] > eps) return 'saddle'
  return 'valley'
}

/** Second-order model q(p + d) - f(p) = g.d + d^T H d / 2. */
export const modelGain = (g: Vec2, h: Mat2, d: Vec2): number => g[0] * d[0] + g[1] * d[1] + 0.5 * (d[0] * apply(h, d)[0] + d[1] * apply(h, d)[1])

/** Newton step d solving H d = -g, or null when H is (nearly) singular. */
export function newtonStep(g: Vec2, h: Mat2): Vec2 | null {
  const inv = inverse(h, 1e-9)
  if (!inv) return null
  const d = apply(inv, g)
  return [-d[0], -d[1]]
}

/** Marching squares: SVG path of the level set {fn = level} on a grid over [x0,x1] x [y0,y1], mapped by sx and sy. */
export function contourPath(
  fn: (x: number, y: number) => number,
  [x0, x1, y0, y1]: [number, number, number, number],
  n: number,
  level: number,
  sx: (x: number) => number,
  sy: (y: number) => number,
): string {
  const dx = (x1 - x0) / n
  const dy = (y1 - y0) / n
  const v: number[][] = []
  for (let j = 0; j <= n; j++) {
    const row: number[] = []
    for (let i = 0; i <= n; i++) row.push(fn(x0 + i * dx, y0 + j * dy) - level)
    v.push(row)
  }
  const out: string[] = []
  const cross = (a: number, b: number) => a / (a - b)
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = v[j][i]
      const b = v[j][i + 1]
      const c = v[j + 1][i + 1]
      const d = v[j + 1][i]
      const X = x0 + i * dx
      const Y = y0 + j * dy
      const pts: [number, number][] = []
      if (a * b < 0) pts.push([X + cross(a, b) * dx, Y])
      if (b * c < 0) pts.push([X + dx, Y + cross(b, c) * dy])
      if (d * c < 0) pts.push([X + cross(d, c) * dx, Y + dy])
      if (a * d < 0) pts.push([X, Y + cross(a, d) * dy])
      for (let k = 0; k + 1 < pts.length; k += 2) {
        out.push(`M${sx(pts[k][0]).toFixed(1)},${sy(pts[k][1]).toFixed(1)}L${sx(pts[k + 1][0]).toFixed(1)},${sy(pts[k + 1][1]).toFixed(1)}`)
      }
    }
  }
  return out.join('')
}

/** ---- Optimizer race on f(x) = x^T H x / 2 with H = R(theta) diag(1, kappa) R(theta)^T ---- */
export const TILT = Math.PI / 6

export function valleyHessian(kappa: number): Mat2 {
  const c = Math.cos(TILT)
  const s = Math.sin(TILT)
  // R diag(1, kappa) R^T
  const a = c * c + kappa * s * s
  const b = (1 - kappa) * c * s
  const d = s * s + kappa * c * c
  return [a, b, b, d]
}

export type StepRule = 'best' | 'safe' | 'edge'
export const STEP_RULES: { value: StepRule; label: string }[] = [
  { value: 'best', label: 'best fixed step 2/(λmin+λmax)' },
  { value: 'safe', label: 'cautious step 1/λmax' },
  { value: 'edge', label: 'near the limit 0.95 · 2/λmax' },
]

/** Gradient-descent step size for H with eigenvalues 1 and kappa. */
export function gdStep(kappa: number, rule: StepRule): number {
  if (rule === 'best') return 2 / (1 + kappa)
  if (rule === 'safe') return 1 / kappa
  return (0.95 * 2) / kappa
}

/** Asymptotic contraction factor per step for the chosen rule: max |1 - eta lambda_i|. */
export const contraction = (kappa: number, eta: number): number => Math.max(Math.abs(1 - eta), Math.abs(1 - eta * kappa))

/** First n iterates (including the start) of gradient descent on the valley. */
export function gdPath(h: Mat2, start: Vec2, eta: number, n: number): Vec2[] {
  const pts: Vec2[] = [start]
  let x = start
  for (let k = 0; k < n; k++) {
    const g = apply(h, x)
    x = [x[0] - eta * g[0], x[1] - eta * g[1]]
    pts.push(x)
  }
  return pts
}

/** Newton iterates on the valley (one step lands on the minimum). */
export function newtonPath(h: Mat2, start: Vec2, n: number): Vec2[] {
  const pts: Vec2[] = [start]
  let x = start
  for (let k = 0; k < n; k++) {
    const d = newtonStep(apply(h, x), h)
    if (d) x = [x[0] + d[0], x[1] + d[1]]
    pts.push(x)
  }
  return pts
}

export const fQuad = (h: Mat2, p: Vec2): number => 0.5 * (p[0] * apply(h, p)[0] + p[1] * apply(h, p)[1])

/** Iterations n with rho^n <= tol (asymptotic prediction). */
export const stepsToShrink = (rho: number, tol: number): number => (rho <= 0 ? 1 : rho >= 1 ? Infinity : Math.ceil(Math.log(tol) / Math.log(rho)))

/** ---- Newton on the double well ---- */
export type NewtonIterate = { p: Vec2; f: number; values: [number, number]; kind: Definiteness; uphill: boolean | null }

export function dwNewtonRun(start: Vec2, n: number): NewtonIterate[] {
  const out: NewtonIterate[] = []
  let p = start
  for (let k = 0; k <= n; k++) {
    const g = dwGrad(p[0], p[1])
    const h = dwHess(p[0], p[1])
    const values = symEig(h).values
    const d = det(h) === 0 ? null : newtonStep(g, h)
    out.push({ p, f: dwF(p[0], p[1]), values, kind: classify(values), uphill: d ? g[0] * d[0] + g[1] * d[1] > 1e-9 : null })
    if (d) p = [p[0] + d[0], p[1] + d[1]]
  }
  return out
}

export function dwGdRun(start: Vec2, n: number, eta = 0.2): Vec2[] {
  const pts: Vec2[] = [start]
  let p = start
  for (let k = 0; k < n; k++) {
    const g = dwGrad(p[0], p[1])
    p = [p[0] - eta * g[0], p[1] - eta * g[1]]
    pts.push(p)
  }
  return pts
}
