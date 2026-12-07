import { apply, inverse, mat2, svd2, type Mat2, type Vec2 } from '../../../../components'

/** Solve the small dense system M c = r by Gaussian elimination with partial pivoting. */
export function solveSmall(M: number[][], r: number[]): number[] {
  const n = r.length
  const a = M.map((row, i) => [...row, r[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let i = c + 1; i < n; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i
    ;[a[c], a[p]] = [a[p], a[c]]
    const piv = a[c][c] || 1e-300
    for (let i = c + 1; i < n; i++) {
      const f = a[i][c] / piv
      for (let j = c; j <= n; j++) a[i][j] -= f * a[c][j]
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let s = a[i][n]
    for (let j = i + 1; j < n; j++) s -= a[i][j] * x[j]
    x[i] = s / (a[i][i] || 1e-300)
  }
  return x
}

/** Columns 1, u, u^2, ... with u = (x - 5) / 5, so data in [0, 10] maps to [-1, 1]. */
export const designRow = (x: number, degree: number): number[] => {
  const u = (x - 5) / 5
  return Array.from({ length: degree + 1 }, (_, k) => u ** k)
}

export type PolyFit = { coef: number[]; degree: number }

/** Weighted least squares: solve A^T W A c = A^T W y. */
export function fitPoly(xs: number[], ys: number[], degree: number, w?: number[]): PolyFit {
  const n = degree + 1
  const G = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  const h = new Array<number>(n).fill(0)
  xs.forEach((x, i) => {
    const row = designRow(x, degree)
    const wi = w ? w[i] : 1
    for (let j = 0; j < n; j++) {
      h[j] += wi * row[j] * ys[i]
      for (let k = 0; k < n; k++) G[j][k] += wi * row[j] * row[k]
    }
  })
  return { coef: solveSmall(G, h), degree }
}

export const evalPoly = (f: PolyFit, x: number): number => designRow(x, f.degree).reduce((s, v, k) => s + v * f.coef[k], 0)

export const residuals = (f: PolyFit, xs: number[], ys: number[]): number[] => xs.map((x, i) => ys[i] - evalPoly(f, x))

/** Huber weight: 1 for small residuals, delta / |r| for large ones. */
export const huberWeight = (r: number, delta: number): number => (Math.abs(r) <= delta ? 1 : delta / Math.abs(r))

/** Iteratively reweighted least squares for the Huber loss. Returns the fit and its final weights. */
export function fitHuber(xs: number[], ys: number[], degree: number, delta = 1, iters = 40): { fit: PolyFit; w: number[] } {
  let fit = fitPoly(xs, ys, degree)
  let w = xs.map(() => 1)
  for (let it = 0; it < iters; it++) {
    w = residuals(fit, xs, ys).map((r) => huberWeight(r, delta))
    fit = fitPoly(xs, ys, degree, w)
  }
  return { fit, w }
}

export const sumSquares = (r: number[]): number => r.reduce((s, v) => s + v * v, 0)
export const sumAbs = (r: number[]): number => r.reduce((s, v) => s + Math.abs(v), 0)

/** A^T (w * r) for the design columns of the given degree. */
export function atWr(xs: number[], r: number[], degree: number, w?: number[]): number[] {
  const out = new Array<number>(degree + 1).fill(0)
  xs.forEach((x, i) => designRow(x, degree).forEach((v, k) => (out[k] += v * r[i] * (w ? w[i] : 1))))
  return out
}

/** Slope and intercept in data units of a degree-1 fit in the scaled variable u. */
export const lineInData = (f: PolyFit): { intercept: number; slope: number } => ({ intercept: f.coef[0] - f.coef[1], slope: f.coef[1] / 5 })

// ---- losses for the figure
export const lossSquared = (r: number): number => 0.5 * r * r
export const lossAbs = (r: number): number => Math.abs(r)
export const lossHuber = (r: number, d = 1): number => (Math.abs(r) <= d ? 0.5 * r * r : d * (Math.abs(r) - 0.5 * d))
export const infSquared = (r: number): number => r
export const infAbs = (r: number): number => Math.sign(r)
export const infHuber = (r: number, d = 1): number => Math.max(-d, Math.min(d, r))

// ---- nearly parallel columns
export type Tilt = {
  A: Mat2
  p: Vec2
  pNudged: Vec2
  x: Vec2
  xNudged: Vec2
  kappaA: number
  kappaAtA: number
  digitsLost: number
}

/** Columns a1 = (1, 0) and a2 = (cos t, sin t) in the plane. The foot is p = a1 + a2 (true coefficients 1, 1); the nudge moves it by s along the second axis. */
export function tilt(thetaDeg: number, s: number): Tilt {
  const th = (thetaDeg * Math.PI) / 180
  const A = mat2(1, Math.cos(th), 0, Math.sin(th))
  const p: Vec2 = [1 + Math.cos(th), Math.sin(th)]
  const pNudged: Vec2 = [p[0], p[1] + s]
  const inv = inverse(A)!
  const sv = svd2(A).s
  const kappaA = sv[0] / sv[1]
  return { A, p, pNudged, x: apply(inv, p), xNudged: apply(inv, pNudged), kappaA, kappaAtA: kappaA * kappaA, digitsLost: Math.log10(kappaA * kappaA) }
}

// ---- one fit, two views: three boxes at t = 0, 1, 2 with heights b
export type V3 = readonly [number, number, number]
export const BOXES_T: V3 = [0, 1, 2]
export const BOXES_B: V3 = [1, 3, 2]
/** The two columns of A: the column of ones and the positions. They span the sheet. */
export const SHEET_COLS: readonly [V3, V3] = [[1, 1, 1], [0, 1, 2]]

/** Ax for coefficients (c, m): the heights of the line c + m t at the three boxes. */
export const ax3 = (c: number, m: number): V3 => [c, c + m, c + 2 * m]
const sub3 = (u: V3, v: V3): V3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]]
const dot3 = (u: V3, v: V3): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]

/** Best fit by the normal equations [[3, 3], [3, 5]] x = (sum b, sum t b), solved by hand (determinant 6). */
export function bestFit3(b: V3): [number, number] {
  const s0 = b[0] + b[1] + b[2]
  const s1 = b[1] + 2 * b[2]
  return [(5 * s0 - 3 * s1) / 6, (3 * s1 - 3 * s0) / 6]
}

export type TwoViewsState = {
  xhat: [number, number]
  /** Ax: the point of the sheet your line reaches. */
  ax: V3
  /** p = A xhat: the foot, the closest point of the sheet. */
  foot: V3
  /** b - Ax: your miss. */
  miss: V3
  /** e = b - p: the best miss. */
  e: V3
  /** A (xhat - x): the step along the sheet from Ax to the foot. */
  bill: V3
  sqMiss: number
  sqE: number
  sqBill: number
  /** A^T (b - A x). */
  atMiss: [number, number]
}

export function twoViews(c: number, m: number, b: V3 = BOXES_B): TwoViewsState {
  const xhat = bestFit3(b)
  const ax = ax3(c, m)
  const foot = ax3(xhat[0], xhat[1])
  const miss = sub3(b, ax)
  const e = sub3(b, foot)
  const bill = sub3(foot, ax)
  return { xhat, ax, foot, miss, e, bill, sqMiss: dot3(miss, miss), sqE: dot3(e, e), sqBill: dot3(bill, bill), atMiss: [miss[0] + miss[1] + miss[2], miss[1] + 2 * miss[2]] }
}

/** Oblique projection of a point of R^3 (heights of the three boxes) onto a 400 by 300 drawing: box 1 toward the viewer, box 2 right, box 3 up. */
export const SCREEN3 = { ox: 90, oy: 205, u: 70, ex: [-0.5, 0.35], ey: [1, 0], ez: [0, -0.6] } as const
export function project3(p: V3): [number, number] {
  const { ox, oy, u, ex, ey, ez } = SCREEN3
  return [ox + u * (p[0] * ex[0] + p[1] * ey[0] + p[2] * ez[0]), oy + u * (p[0] * ex[1] + p[1] * ey[1] + p[2] * ez[1])]
}
