import { apply, det, eig2, norm, rotation, type Mat2, type Vec2 } from '../../../../components'

export type Preset = { id: string; label: string; m: Mat2 }

const rs = (r: number, deg: number): Mat2 => rotateScale(r, deg)

/** r times a counter-clockwise rotation by `deg` degrees. */
export function rotateScale(r: number, deg: number): Mat2 {
  const R = rotation((deg * Math.PI) / 180)
  return [r * R[0], r * R[1], r * R[2], r * R[3]]
}

export const PRESETS: Preset[] = [
  { id: 'settle', label: 'Settles to a point (1 and 0.7)', m: [0.9, 0.2, 0.1, 0.8] },
  { id: 'grow', label: 'Grows along a line (1.34 and 0.76)', m: [1.2, 0.3, 0.2, 0.9] },
  { id: 'die', label: 'Dies out (0.7 and 0.4)', m: [0.6, 0.2, 0.1, 0.5] },
  { id: 'flip', label: 'Flips each step (negative eigenvalues)', m: [-0.9, 0.2, 0.1, -0.5] },
  { id: 'in', label: 'Spirals in (0.9, 30°)', m: rs(0.9, 30) },
  { id: 'circle', label: 'Circles (1.0, 30°)', m: rs(1, 30) },
  { id: 'out', label: 'Spirals out (1.08, 30°)', m: rs(1.08, 30) },
  { id: 'shear', label: 'Shear (defective, 1 twice)', m: [1, 1, 0, 1] },
]

export const START: Vec2 = [1, 1]

/** x_0 .. x_n with x_{k+1} = A x_k. With `normalize`, every iterate is rescaled to length 1 (power iteration). */
export function trajectory(A: Mat2, x0: Vec2, n: number, normalize = false): Vec2[] {
  const unit = (v: Vec2): Vec2 => {
    const L = norm(v)
    return L < 1e-12 ? v : [v[0] / L, v[1] / L]
  }
  const out: Vec2[] = [normalize ? unit(x0) : x0]
  for (let k = 0; k < n; k++) {
    const next = apply(A, out[k])
    out.push(normalize ? unit(next) : next)
  }
  return out
}

export type MapInfo = {
  kind: 'real' | 'complex' | 'defective' | 'scalar'
  /** Dominant first for the real case. */
  values: [number, number]
  /** Spectral radius. */
  rho: number
  /** Complex case: modulus and angle in degrees. */
  modulus: number
  angleDeg: number
  re: number
  im: number
  /** Unit eigenvectors, dominant first, or null when there are none to draw. */
  dirs: [Vec2, Vec2] | null
  verdict: string
}

export function describe(A: Mat2): MapInfo {
  const e = eig2(A)
  const [a, b, c, d] = A
  if (e.kind === 'complex') {
    const modulus = Math.hypot(e.re, e.im)
    const angleDeg = (Math.atan2(e.im, e.re) * 180) / Math.PI
    return { kind: 'complex', values: [e.re, e.re], rho: modulus, modulus, angleDeg, re: e.re, im: e.im, dirs: null, verdict: verdict(modulus, true) }
  }
  let [l1, l2] = e.values
  let dirs = e.vectors
  if (Math.abs(l2) > Math.abs(l1) + 1e-12) {
    ;[l1, l2] = [l2, l1]
    if (dirs) dirs = [dirs[1], dirs[0]]
  }
  const rho = Math.abs(l1)
  const scalar = Math.abs(b) < 1e-12 && Math.abs(c) < 1e-12 && Math.abs(a - d) < 1e-12
  const kind = dirs ? 'real' : scalar ? 'scalar' : 'defective'
  return { kind, values: [l1, l2], rho, modulus: rho, angleDeg: 0, re: l1, im: 0, dirs, verdict: verdict(rho, false, kind === 'defective') }
}

function verdict(rho: number, complex: boolean, defective = false): string {
  const eps = 1e-9
  if (rho < 1 - eps) return complex ? 'every |λ| < 1: spirals in to the origin' : 'every |λ| < 1: dies out to the origin'
  if (rho > 1 + eps) return complex ? '|λ| > 1: spirals out' : '|λ| > 1: blows up along the dominant direction'
  if (complex) return '|λ| = 1: circles forever, length unchanged'
  return defective ? '|λ| = 1 but defective: drifts off linearly' : '|λ| = 1: the dominant part neither grows nor decays'
}

/** Half-width of the picture: fits every point with some margin, never smaller than `min`. */
export function fitRadius(points: readonly Vec2[], min = 1.5): number {
  let m = 0
  for (const p of points) m = Math.max(m, norm(p))
  return Math.max(min, m * 1.15)
}

/** Angle in degrees between the lines through u and v (0 to 90). */
export function lineAngleDeg(u: Vec2, v: Vec2): number {
  const lu = norm(u)
  const lv = norm(v)
  if (lu < 1e-12 || lv < 1e-12) return 0
  const c = Math.min(1, Math.abs(u[0] * v[0] + u[1] * v[1]) / (lu * lv))
  return (Math.acos(c) * 180) / Math.PI
}

export const detOf = det
