// Pure math for the lesson 06 widgets. Conventions: docs/CONVENTIONS.md (column vectors, Mat2 row-major).
import { apply, dot, inverse, norm, rotation, type Mat2, type Vec2 } from '../../../../components/linalg'
import { gaussian, rng } from '../../../../components/random'

export type Vec3 = readonly [number, number, number]

export const dot3 = (u: Vec3, v: Vec3): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
export const sub3 = (u: Vec3, v: Vec3): Vec3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]]
export const scale3 = (u: Vec3, k: number): Vec3 => [u[0] * k, u[1] * k, u[2] * k]
export const add3 = (u: Vec3, v: Vec3): Vec3 => [u[0] + v[0], u[1] + v[1], u[2] + v[2]]

export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))
export const snap = (x: number, step = 0.1): number => Math.round(x / step) * step

/** Rotate a 2D vector counter-clockwise by deg degrees. */
export const rot2 = (v: Vec2, deg: number): Vec2 => apply(rotation((deg * Math.PI) / 180), v)
/** Rotate a 3D vector about the z axis by deg degrees. */
export const rotZ = (v: Vec3, deg: number): Vec3 => {
  const [x, y] = rot2([v[0], v[1]], deg)
  return [x, y, v[2]]
}

export type LineProjection = {
  /** coefficient: p = c a */
  c: number
  p: Vec2
  e: Vec2
  dotAB: number
  cos: number
  /** signed length of the shadow of b on the line through a */
  shadow: number
  P: Mat2
}

/** Project b onto the line through a (a must be nonzero). */
export function projectLine(a: Vec2, b: Vec2): LineProjection {
  const aa = dot(a, a)
  const dotAB = dot(a, b)
  const c = aa > 0 ? dotAB / aa : 0
  const p: Vec2 = [c * a[0], c * a[1]]
  const e: Vec2 = [b[0] - p[0], b[1] - p[1]]
  const na = norm(a)
  const nb = norm(b)
  return {
    c,
    p,
    e,
    dotAB,
    cos: na > 0 && nb > 0 ? dotAB / (na * nb) : 0,
    shadow: na > 0 ? dotAB / na : 0,
    P: aa > 0 ? [(a[0] * a[0]) / aa, (a[0] * a[1]) / aa, (a[1] * a[0]) / aa, (a[1] * a[1]) / aa] : [0, 0, 0, 0],
  }
}

export type PlaneProjection = { xhat: Vec2; p: Vec3; e: Vec3; Ate: Vec2 }

/** Project b onto the plane spanned by the columns a1, a2 (independent), through the normal equations. */
export function projectPlane(a1: Vec3, a2: Vec3, b: Vec3): PlaneProjection {
  const g: Mat2 = [dot3(a1, a1), dot3(a1, a2), dot3(a2, a1), dot3(a2, a2)]
  const rhs: Vec2 = [dot3(a1, b), dot3(a2, b)]
  const gi = inverse(g)
  const xhat: Vec2 = gi ? apply(gi, rhs) : [0, 0]
  const p = add3(scale3(a1, xhat[0]), scale3(a2, xhat[1]))
  const e = sub3(b, p)
  return { xhat, p, e, Ate: [dot3(a1, e), dot3(a2, e)] }
}

/** Orthographic view of a 3D point (z up): spin about z by yaw, then tilt by pitch. Returns [right, up]. */
export function view3(v: Vec3, yawDeg: number, pitch = 0.5): Vec2 {
  const [x, y] = rot2([v[0], v[1]], yawDeg)
  return [x, v[2] * Math.cos(pitch) + y * Math.sin(pitch)]
}

/** Spacing between the level lines w^T x = c and w^T x = c + 1. */
export const levelSpacing = (w: Vec2): number => 1 / norm(w)

/** Foot of the perpendicular from the origin onto the line w^T x = c. */
export function levelPoint(w: Vec2, c: number): Vec2 {
  const ww = dot(w, w)
  return ww > 0 ? [(c * w[0]) / ww, (c * w[1]) / ww] : [0, 0]
}

/** Number of whole sheets between the 0 line and the point (the integer part of |w^T x|). */
export const sheetsCrossed = (w: Vec2, x: Vec2): number => Math.floor(Math.abs(dot(w, x)) + 1e-9)

/** n standard-normal vectors of dimension d, deterministic in the seed. */
export function gaussianVectors(n: number, d: number, seed: number): number[][] {
  const r = rng(seed)
  return Array.from({ length: n }, () => Array.from({ length: d }, () => gaussian(r)))
}

/** Cosines of all pairs of vectors after adding kappa to every entry (a shared offset), optionally centering. */
export function pairCosines(G: number[][], kappa: number, center: boolean): number[] {
  const n = G.length
  const d = G[0].length
  const V = G.map((g) => g.map((x) => x + kappa))
  if (center) {
    const mean = new Array<number>(d).fill(0)
    for (const v of V) for (let j = 0; j < d; j++) mean[j] += v[j] / n
    for (const v of V) for (let j = 0; j < d; j++) v[j] -= mean[j]
  }
  const nrm = V.map((v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0)))
  const out: number[] = []
  for (let i = 0; i < n; i++)
    for (let k = i + 1; k < n; k++) {
      let s = 0
      for (let j = 0; j < d; j++) s += V[i][j] * V[k][j]
      out.push(s / (nrm[i] * nrm[k]))
    }
  return out
}

export const mean = (xs: number[]): number => xs.reduce((s, x) => s + x, 0) / xs.length
export const std = (xs: number[]): number => {
  const m = mean(xs)
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length)
}

/** Counts of values in nb equal bins over [-1, 1]. */
export function histogram(xs: number[], nb: number): number[] {
  const h = new Array<number>(nb).fill(0)
  for (const x of xs) h[Math.min(nb - 1, Math.max(0, Math.floor(((x + 1) / 2) * nb)))]++
  return h
}

/** Normalized cross-correlation (the cosine of patch and template, as cv2.TM_CCORR_NORMED) at every offset. */
export function ccorrNormed(img: number[][], tpl: number[][], subtractMean = false): number[][] {
  const th = tpl.length
  const tw = tpl[0].length
  const out: number[][] = []
  const tflat = tpl.flat()
  const tm = subtractMean ? mean(tflat) : 0
  const t = tflat.map((x) => x - tm)
  const tn = Math.sqrt(t.reduce((s, x) => s + x * x, 0))
  for (let y = 0; y + th <= img.length; y++) {
    const row: number[] = []
    for (let x = 0; x + tw <= img[0].length; x++) {
      const patch: number[] = []
      for (let i = 0; i < th; i++) for (let j = 0; j < tw; j++) patch.push(img[y + i][x + j])
      const pm = subtractMean ? mean(patch) : 0
      const q = patch.map((v) => v - pm)
      const qn = Math.sqrt(q.reduce((s, v) => s + v * v, 0))
      let s = 0
      for (let k = 0; k < q.length; k++) s += q[k] * t[k]
      row.push(qn > 0 && tn > 0 ? s / (qn * tn) : 0)
    }
    out.push(row)
  }
  return out
}
