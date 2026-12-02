import { apply, dot, inverse, mat2, mul, norm, rotation, transpose, type Mat2, type Vec2 } from '../../../../components'

/** Eight noisy samples of y = a exp(b t) with a = 1.5, b = 0.9 (rounded to 3 decimals; the Python blocks use the same numbers). */
export const T = [0, 2 / 7, 4 / 7, 6 / 7, 8 / 7, 10 / 7, 12 / 7, 2] as const
export const Y = [1.806, 1.556, 2.571, 3.159, 4.128, 5.394, 6.714, 9.04] as const

/** Residual r_i = y_i - a exp(b t_i): data minus model, shape (8,). */
export const residual = (x: Vec2): number[] => T.map((t, i) => Y[i] - x[0] * Math.exp(x[1] * t))
/** Jacobian of the residual, shape (8, 2): columns are dr/da = -exp(b t) and dr/db = -a t exp(b t). */
export const jacobian = (x: Vec2): [number, number][] => T.map((t) => [-Math.exp(x[1] * t), -x[0] * t * Math.exp(x[1] * t)])
export const cost = (x: Vec2): number => 0.5 * residual(x).reduce((s, r) => s + r * r, 0)

/** J^T J (2x2) and J^T r (2-vector) at x. */
export function normalParts(x: Vec2): { JtJ: Mat2; Jtr: Vec2 } {
  const J = jacobian(x)
  const r = residual(x)
  let a = 0
  let b = 0
  let d = 0
  let g0 = 0
  let g1 = 0
  J.forEach((row, i) => {
    a += row[0] * row[0]
    b += row[0] * row[1]
    d += row[1] * row[1]
    g0 += row[0] * r[i]
    g1 += row[1] * r[i]
  })
  return { JtJ: mat2(a, b, b, d), Jtr: [g0, g1] }
}

/** Solve (J^T J + lambda I) delta = -J^T r. Returns null when the matrix is singular. */
export function dampedStep(x: Vec2, lambda: number): Vec2 | null {
  const { JtJ, Jtr } = normalParts(x)
  const inv = inverse(mat2(JtJ[0] + lambda, JtJ[1], JtJ[2], JtJ[3] + lambda), 1e-300)
  if (!inv) return null
  const d = apply(inv, Jtr)
  return [-d[0], -d[1]]
}

export type Frame = {
  /** Accepted parameters after this iteration. */
  x: Vec2
  cost: number
  /** The point this iteration tried (equals x when accepted). */
  trial: Vec2
  trialCost: number
  accepted: boolean
  /** Damping used for this iteration (0 for Gauss-Newton). */
  lambda: number
  stepNorm: number
}

const finite = (v: Vec2) => Number.isFinite(v[0]) && Number.isFinite(v[1])

/** Plain Gauss-Newton: always take the step, even when it raises the cost. Frame 0 is the start. */
export function gaussNewton(x0: Vec2, n: number): Frame[] {
  const out: Frame[] = [{ x: x0, cost: cost(x0), trial: x0, trialCost: cost(x0), accepted: true, lambda: 0, stepNorm: 0 }]
  for (let k = 0; k < n; k++) {
    const prev = out[k]
    const d = dampedStep(prev.x, 0)
    const nx: Vec2 = d ? [prev.x[0] + d[0], prev.x[1] + d[1]] : prev.x
    const ok = finite(nx)
    const x = ok ? nx : prev.x
    out.push({ x, cost: cost(x), trial: x, trialCost: cost(x), accepted: true, lambda: 0, stepNorm: d && ok ? norm(d) : 0 })
  }
  return out
}

/** Levenberg-Marquardt with the simple rule: accept and divide lambda by 3, or reject and multiply by 3. */
export function levenbergMarquardt(x0: Vec2, n: number, lambda0 = 1): Frame[] {
  const out: Frame[] = [{ x: x0, cost: cost(x0), trial: x0, trialCost: cost(x0), accepted: true, lambda: lambda0, stepNorm: 0 }]
  let lam = lambda0
  for (let k = 0; k < n; k++) {
    const prev = out[k]
    const d = dampedStep(prev.x, lam)
    const tr: Vec2 = d ? [prev.x[0] + d[0], prev.x[1] + d[1]] : prev.x
    const tc = cost(tr)
    const accepted = d !== null && tc < prev.cost
    const used = lam
    lam = accepted ? Math.max(lam / 3, 1e-9) : Math.min(lam * 3, 1e12)
    out.push({ x: accepted ? tr : prev.x, cost: accepted ? tc : prev.cost, trial: tr, trialCost: tc, accepted, lambda: used, stepNorm: d ? norm(d) : 0 })
  }
  return out
}

/** Cost on a grid for the landscape: nA x nB cells over a in [a0, a1], b in [b0, b1], row-major from the top (largest b first). */
export function costGrid(a0: number, a1: number, b0: number, b1: number, nA: number, nB: number): number[] {
  const out: number[] = []
  for (let j = 0; j < nB; j++) {
    const b = b1 - ((j + 0.5) * (b1 - b0)) / nB
    for (let i = 0; i < nA; i++) {
      const a = a0 + ((i + 0.5) * (a1 - a0)) / nA
      out.push(cost([a, b]))
    }
  }
  return out
}

/** Band index 0..7 from the cost: 7 is the lowest cost. */
export const band = (c: number): number => Math.max(0, Math.min(7, Math.round((3.2 - Math.log10(Math.max(c, 1e-9))) * 1.8)))

// ---- Damping dial: a fixed 2-parameter linearized problem ----

export type Dial = { M: Mat2; g: Vec2; dGN: Vec2; Q: Mat2; sigma: Vec2 }
const THETA = 0.5

/** J^T J has eigenvalues 1 and 1/kappa^2 (singular values 1 and 1/kappa) along rotated axes; the gradient J^T r is fixed in those axes. */
export function dial(kappa: number): Dial {
  const Q = rotation(THETA)
  const sigma: Vec2 = [1, 1 / kappa]
  const D = mat2(sigma[0] ** 2, 0, 0, sigma[1] ** 2)
  const M = mul(Q, mul(D, transpose(Q)))
  const g = apply(Q, [0.5, 0.15])
  const inv = inverse(M)!
  const d = apply(inv, g)
  return { M, g, dGN: [-d[0], -d[1]], Q, sigma }
}

/** The damped step -(M + lambda I)^-1 g. */
export function dialStep(m: Dial, lambda: number): Vec2 {
  const inv = inverse(mat2(m.M[0] + lambda, m.M[1], m.M[2], m.M[3] + lambda))!
  const d = apply(inv, m.g)
  return [-d[0], -d[1]]
}

/** Model decrease predicted for step d: -(g.d + 0.5 d^T M d) (positive means the linear model says the cost falls). */
export const modelDecrease = (m: Dial, d: Vec2): number => -(dot(m.g, d) + 0.5 * dot(d, apply(m.M, d)))

/** Angle in degrees between two vectors. */
export function angleDeg(u: Vec2, v: Vec2): number {
  const c = dot(u, v) / (norm(u) * norm(v) || 1)
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI
}

/** Points of the model's level set 0.5 (d - dGN)^T M (d - dGN) = c, as 64 vertices. */
export function modelEllipse(m: Dial, c: number, n = 64): Vec2[] {
  const out: Vec2[] = []
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n
    const e = apply(m.Q, [(Math.cos(a) * Math.sqrt(2 * c)) / m.sigma[0], (Math.sin(a) * Math.sqrt(2 * c)) / m.sigma[1]])
    out.push([m.dGN[0] + e[0], m.dGN[1] + e[1]])
  }
  return out
}
