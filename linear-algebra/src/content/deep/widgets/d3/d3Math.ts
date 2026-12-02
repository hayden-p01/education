import { I2, apply, det, gaussian, lerpMat, mul, rng, rotation, type Mat2, type Vec2 } from '../../../../components'

/* ---------- Layer by layer: x -> W1 x -> + b -> ReLU -> W2 ---------- */

export type LayerParams = { W1: Mat2; b: Vec2; W2: Mat2 }

export const STAGE_NAMES = ['Input', 'After W₁ (linear map)', 'After + b (shift)', 'After ReLU (bend)', 'After W₂ (linear map)'] as const

export const SECOND_MAPS: { id: string; label: string; m: Mat2 }[] = [
  { id: 'identity', label: 'Identity (do nothing)', m: I2 },
  { id: 'rotate', label: 'Rotate by 45°', m: rotation(Math.PI / 4) },
  { id: 'shear', label: 'Shear', m: [1, 0.8, 0, 1] },
  { id: 'squash', label: 'Squash onto a line', m: [0.5, 0.5, 0.5, 0.5] },
]

const relu = (v: Vec2): Vec2 => [Math.max(0, v[0]), Math.max(0, v[1])]

/** Pre-activation z = W1 x + b. */
export const preact = (p: LayerParams, x: Vec2): Vec2 => {
  const z = apply(p.W1, x)
  return [z[0] + p.b[0], z[1] + p.b[1]]
}

/** Which ReLU units are on at x. */
export const pattern = (p: LayerParams, x: Vec2): [boolean, boolean] => {
  const z = preact(p, x)
  return [z[0] > 0, z[1] > 0]
}

/** Index 0..3 of the activation pattern: bit 0 is unit 1, bit 1 is unit 2. */
export const patternIndex = (p: LayerParams, x: Vec2): number => {
  const [a, b] = pattern(p, x)
  return (a ? 1 : 0) + (b ? 2 : 0)
}

/** Where the input point x sits at stage s in [0, 4]. Between whole stages the map is blended in. */
export function stagePoint(p: LayerParams, x: Vec2, s: number): Vec2 {
  if (s <= 1) return apply(lerpMat(I2, p.W1, s), x)
  const z1 = apply(p.W1, x)
  if (s <= 2) {
    const f = s - 1
    return [z1[0] + f * p.b[0], z1[1] + f * p.b[1]]
  }
  const z = preact(p, x)
  if (s <= 3) {
    const f = s - 2
    const h = relu(z)
    return [(1 - f) * z[0] + f * h[0], (1 - f) * z[1] + f * h[1]]
  }
  return apply(lerpMat(I2, p.W2, s - 3), relu(z))
}

/** The one matrix the network is at x: W2 D W1, where D keeps the units that are on. */
export function localMatrix(p: LayerParams, x: Vec2): Mat2 {
  const [a, b] = pattern(p, x)
  const D: Mat2 = [a ? 1 : 0, 0, 0, b ? 1 : 0]
  return mul(p.W2, mul(D, p.W1))
}

export const rank2 = (m: Mat2, tol = 1e-9): number => {
  if (Math.abs(det(m)) > tol) return 2
  return m.some((v) => Math.abs(v) > tol) ? 1 : 0
}

/** Grid lines of the input plane, each as a list of points (dense, so folds show up). */
export function inputGrid(half = 2, stepSize = 0.5, samples = 48): { dir: 'h' | 'v'; pts: Vec2[] }[] {
  const out: { dir: 'h' | 'v'; pts: Vec2[] }[] = []
  const n = Math.round((2 * half) / stepSize)
  for (let i = 0; i <= n; i++) {
    const c = -half + i * stepSize
    const h: Vec2[] = []
    const v: Vec2[] = []
    for (let k = 0; k <= samples; k++) {
      const t = -half + (2 * half * k) / samples
      h.push([t, c])
      v.push([c, t])
    }
    out.push({ dir: 'h', pts: h }, { dir: 'v', pts: v })
  }
  return out
}

/** A seeded cloud of input points. */
export function cloud(n = 56, seed = 3): Vec2[] {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const c = (v: number): number => Math.max(-1.9, Math.min(1.9, v))
    return [c(gaussian(r) * 0.85), c(gaussian(r) * 0.85)] as Vec2
  })
}

/** Radius of a square view that holds every stage of the grid, so the frame does not jump while sweeping. */
export function viewRadius(p: LayerParams): number {
  let m = 2.2
  for (const s of [0, 1, 2, 3, 4]) {
    for (const x of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 2], [2, 0], [-2, 0], [0, -2]] as Vec2[]) {
      const q = stagePoint(p, x, s)
      m = Math.max(m, Math.abs(q[0]), Math.abs(q[1]))
    }
  }
  return Math.min(10, Math.ceil(m * 1.08 * 2) / 2)
}

/** The line w^T x + b = 0 for unit i, clipped to the box [-half, half]^2, or null if the unit has w = 0. */
export function foldLine(p: LayerParams, i: 0 | 1, half = 2): [Vec2, Vec2] | null {
  const w: Vec2 = i === 0 ? [p.W1[0], p.W1[1]] : [p.W1[2], p.W1[3]]
  const b = p.b[i]
  if (Math.hypot(w[0], w[1]) < 1e-6) return null
  const L = 3 * half
  // point nearest the origin, and the direction along the line
  const n2 = w[0] * w[0] + w[1] * w[1]
  const c: Vec2 = [(-b * w[0]) / n2, (-b * w[1]) / n2]
  const d: Vec2 = [-w[1] / Math.sqrt(n2), w[0] / Math.sqrt(n2)]
  return [
    [c[0] - L * d[0], c[1] - L * d[1]],
    [c[0] + L * d[0], c[1] + L * d[1]],
  ]
}

/* ---------- Attention scores: scaled or unscaled ---------- */

export const DK_CHOICES = [4, 16, 64, 256] as const
export const T_TOKENS = 8
const D_MAX = 256

const softmaxRow = (s: number[]): number[] => {
  const m = Math.max(...s)
  const e = s.map((v) => Math.exp(v - m))
  const z = e.reduce((a, b) => a + b, 0)
  return e.map((v) => v / z)
}

let qkCache: { q: number[][]; k: number[][] } | null = null
/** Fixed Gaussian queries and keys of width 256; a smaller d_k uses the first d_k columns. */
function qk(): { q: number[][]; k: number[][] } {
  if (qkCache) return qkCache
  const r = rng(11)
  const mk = () => Array.from({ length: T_TOKENS }, () => Array.from({ length: D_MAX }, () => gaussian(r)))
  qkCache = { q: mk(), k: mk() }
  return qkCache
}

export type AttnStats = { scores: number[][]; weights: number[][]; scoreStd: number; meanEntropy: number; meanTop: number }

export function attention(dk: number, scale: boolean): AttnStats {
  const { q, k } = qk()
  const f = scale ? 1 / Math.sqrt(dk) : 1
  const scores = q.map((qi) => k.map((kj) => f * qi.slice(0, dk).reduce((a, v, t) => a + v * kj[t], 0)))
  const weights = scores.map(softmaxRow)
  const all = scores.flat()
  const mean = all.reduce((a, b) => a + b, 0) / all.length
  const scoreStd = Math.sqrt(all.reduce((a, v) => a + (v - mean) ** 2, 0) / all.length)
  const ent = weights.map((w) => -w.reduce((a, p) => a + (p > 0 ? p * Math.log(p) : 0), 0))
  return {
    scores,
    weights,
    scoreStd,
    meanEntropy: ent.reduce((a, b) => a + b, 0) / ent.length,
    meanTop: weights.map((w) => Math.max(...w)).reduce((a, b) => a + b, 0) / weights.length,
  }
}

/* ---------- Rank dial: an update with a known SVD ---------- */

export const N_UPDATE = 16

/** Orthonormal columns built from cosines (U) and sines (V), rows shuffled by a seed so the picture looks like weights. */
export function bases(n = N_UPDATE): { U: number[][]; V: number[][] } {
  const U: number[][] = []
  const V: number[][] = []
  for (let k = 0; k < n; k++) {
    U.push(Array.from({ length: n }, (_, j) => Math.sqrt(2 / n) * (k === 0 ? Math.SQRT1_2 : 1) * Math.cos((Math.PI * k * (2 * j + 1)) / (2 * n))))
    V.push(Array.from({ length: n }, (_, j) => Math.sqrt(2 / n) * (k === n - 1 ? Math.SQRT1_2 : 1) * Math.sin((Math.PI * (k + 1) * (2 * j + 1)) / (2 * n))))
  }
  // shuffle the entries of every vector the same way (a permutation keeps orthonormality)
  const r = rng(5)
  const perm = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[perm[i], perm[j]] = [perm[j], perm[i]]
  }
  const permute = (v: number[]) => perm.map((p) => v[p])
  const perm2 = [...perm].reverse()
  return { U: U.map(permute), V: V.map((v) => perm2.map((p) => v[p])) }
}

export type SpectrumKind = 'decay' | 'flat'
export const SPECTRA: { id: SpectrumKind; label: string }[] = [
  { id: 'decay', label: 'Fine-tune-like (fast decay)' },
  { id: 'flat', label: 'Random-like (flat)' },
]

export const singularValues = (kind: SpectrumKind, n = N_UPDATE): number[] =>
  Array.from({ length: n }, (_, k) => (kind === 'decay' ? 4 * 0.5 ** k : 1 / (1 + 0.04 * k)))

/** Sum of the first r terms s_k u_k v_k^T. Because U and V are orthonormal, these are the exact SVD terms. */
export function lowRank(kind: SpectrumKind, r: number): number[][] {
  const { U, V } = bases()
  const s = singularValues(kind)
  const n = N_UPDATE
  const M = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let k = 0; k < Math.min(r, n); k++) {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) M[i][j] += s[k] * U[k][i] * V[k][j]
  }
  return M
}

export const energyKept = (kind: SpectrumKind, r: number): number => {
  const s2 = singularValues(kind).map((v) => v * v)
  const tot = s2.reduce((a, b) => a + b, 0)
  return s2.slice(0, r).reduce((a, b) => a + b, 0) / tot
}

/** Trainable parameters of B (out, r) and A (r, in). */
export const adapterParams = (out: number, inn: number, r: number): number => r * (out + inn)

export const frobenius = (M: number[][]): number => Math.sqrt(M.flat().reduce((a, v) => a + v * v, 0))
