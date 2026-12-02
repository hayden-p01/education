import { apply, inverse, mat2, norm, svd2, type Mat2, type Vec2 } from '../../../../components'

// ---- conditioning of a 2x2 system -------------------------------------------------------------

export type NudgeKind = 'worst' | 'harmless'

export type Conditioning = {
  A: Mat2
  b: Vec2
  x: Vec2
  db: Vec2
  xNudged: Vec2
  sigma: [number, number]
  kappa: number
  relB: number
  relX: number
  ratio: number
  digitsLost: number
}

/**
 * Two lines with unit normals at plus and minus half the angle theta from the x axis, crossing at x = (1, 0).
 * A = [[c, -s], [c, s]] with c = cos(theta/2), s = sin(theta/2); its singular values are sqrt2*c and sqrt2*s, so kappa = cot(theta/2).
 * The right-hand side is nudged by a relative size eps along the left singular vector of the smallest (worst) or largest (harmless) singular value.
 */
export function conditioning(thetaDeg: number, eps: number, kind: NudgeKind): Conditioning {
  const h = (thetaDeg * Math.PI) / 360
  const c = Math.cos(h)
  const s = Math.sin(h)
  const A = mat2(c, -s, c, s)
  const x: Vec2 = [1, 0]
  const b = apply(A, x)
  const { U, s: sigma } = svd2(A)
  const u: Vec2 = kind === 'worst' ? [U[1], U[3]] : [U[0], U[2]]
  const db: Vec2 = [eps * norm(b) * u[0], eps * norm(b) * u[1]]
  const inv = inverse(A)!
  const xNudged = apply(inv, [b[0] + db[0], b[1] + db[1]])
  const dx: Vec2 = [xNudged[0] - x[0], xNudged[1] - x[1]]
  const kappa = sigma[0] / sigma[1]
  const relB = norm(db) / norm(b)
  const relX = norm(dx) / norm(x)
  return { A, b, x, db, xNudged, sigma, kappa, relB, relX, ratio: relB > 0 ? relX / relB : 0, digitsLost: Math.log10(kappa) }
}

/** The line n . p = d, as two far-apart points, for drawing. */
export function linePoints(n: Vec2, d: number, reach = 12): [Vec2, Vec2] {
  const len = Math.hypot(n[0], n[1])
  const u: Vec2 = [n[0] / len, n[1] / len]
  const p0: Vec2 = [(d / len) * u[0], (d / len) * u[1]]
  return [
    [p0[0] - reach * u[1], p0[1] + reach * u[0]],
    [p0[0] + reach * u[1], p0[1] - reach * u[0]],
  ]
}

// ---- floating-point formats ---------------------------------------------------------------------

export type FormatName = 'float64' | 'float32' | 'float16' | 'bfloat16'

export type FloatFormat = { name: FormatName; label: string; expBits: number; mantBits: number; emin: number; emax: number }

/** Bit layouts: float64 1-11-52, float32 1-8-23, float16 1-5-10, bfloat16 1-8-7 (sign, exponent, mantissa). */
export const FORMATS: Record<FormatName, FloatFormat> = {
  float64: { name: 'float64', label: 'float64 (1-11-52)', expBits: 11, mantBits: 52, emin: -1022, emax: 1023 },
  float32: { name: 'float32', label: 'float32 (1-8-23)', expBits: 8, mantBits: 23, emin: -126, emax: 127 },
  float16: { name: 'float16', label: 'float16 (1-5-10)', expBits: 5, mantBits: 10, emin: -14, emax: 15 },
  bfloat16: { name: 'bfloat16', label: 'bfloat16 (1-8-7)', expBits: 8, mantBits: 7, emin: -126, emax: 127 },
}

export const epsilonOf = (f: FloatFormat): number => 2 ** -f.mantBits
export const maxFinite = (f: FloatFormat): number => (2 - 2 ** -f.mantBits) * 2 ** f.emax
export const minNormal = (f: FloatFormat): number => 2 ** f.emin

/** Exponent e with 2^e <= a < 2^(e+1), for a > 0. */
function exponentOf(a: number): number {
  let e = Math.floor(Math.log2(a))
  if (2 ** e > a) e -= 1
  else if (2 ** (e + 1) <= a) e += 1
  return e
}

/** The gap between a (>= 0) and the next larger representable number of this format. */
export function spacing(a: number, f: FloatFormat): number {
  const m = Math.abs(a)
  const e = m === 0 ? f.emin : Math.max(f.emin, exponentOf(m))
  return 2 ** (e - f.mantBits)
}

const roundHalfEven = (q: number): number => {
  const r = Math.round(q)
  return Math.abs(q - Math.trunc(q)) === 0.5 && r % 2 !== 0 ? r - 1 : r
}

/** Round x to the nearest representable number of the format (ties to even); overflows go to plus or minus Infinity. */
export function roundTo(x: number, f: FloatFormat): number {
  if (!Number.isFinite(x) || x === 0 || f.name === 'float64') return x
  const sign = x < 0 ? -1 : 1
  const a = Math.abs(x)
  const ulp = spacing(a, f)
  const r = roundHalfEven(a / ulp) * ulp
  return r > maxFinite(f) ? sign * Infinity : sign * r
}

/** Representable numbers around the stored value of `center`: j steps below and above (neighbours found one gap at a time). */
export function neighbours(center: number, f: FloatFormat, below: number, above: number): number[] {
  const base = roundTo(center, f)
  const start = Number.isFinite(base) ? base : maxFinite(f)
  const up = (v: number) => v + spacing(v, f)
  const down = (v: number) => {
    const g = spacing(v, f)
    const isPow2 = v > minNormal(f) && 2 ** exponentOf(v) === v
    return v - (isPow2 ? g / 2 : g)
  }
  const out = [start]
  let v = start
  for (let i = 0; i < above; i++) {
    v = up(v)
    out.push(v)
  }
  v = start
  for (let i = 0; i < below; i++) {
    v = down(v)
    out.unshift(v)
  }
  return out
}

export const sci = (x: number, digits = 3): string => (Number.isFinite(x) ? (x === 0 ? '0' : x.toExponential(digits)) : x > 0 ? 'inf' : '-inf')

// ---- Hartley normalization (for the DLT row table) ---------------------------------------------

/** One DLT row for (u, v) -> (x, y): (-u, -v, -1, 0, 0, 0, x u, x v, x). */
export const dltRow = (u: number, v: number, x: number): number[] => [-u, -v, -1, 0, 0, 0, x * u, x * v, x]

export function hartley(points: readonly Vec2[]): { T: readonly [number, number, number]; apply: (p: Vec2) => Vec2 } {
  const n = points.length
  const cx = points.reduce((s, p) => s + p[0], 0) / n
  const cy = points.reduce((s, p) => s + p[1], 0) / n
  const meanDist = points.reduce((s, p) => s + Math.hypot(p[0] - cx, p[1] - cy), 0) / n
  const sc = Math.SQRT2 / meanDist
  return { T: [sc, cx, cy], apply: (p) => [(p[0] - cx) * sc, (p[1] - cy) * sc] }
}
