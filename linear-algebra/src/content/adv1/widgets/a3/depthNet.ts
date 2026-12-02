// Product-of-spectral-norms bound versus measured amplification for a small ReLU stack (A3 widget).
import { gaussian, rng } from '../../../../components/random'

export const N = 12
export const MAXL = 8
export type Mat = number[][]
export type LayerKind = 'random' | 'orthogonal' | 'aligned'

const mv = (M: Mat, x: number[]) => M.map((row) => row.reduce((s, a, j) => s + a * x[j], 0))
const mtv = (M: Mat, x: number[]) => M[0].map((_, j) => M.reduce((s, row, i) => s + row[j] * x[i], 0))
const mm = (A: Mat, B: Mat): Mat => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)))
const nrm = (x: number[]) => Math.hypot(...x)

/** Largest singular value by power iteration on M^T M (fixed start, enough steps for these sizes). */
export function spectralNorm(M: Mat, iters = 80): number {
  let v = M[0].map((_, j) => 1 + 0.1 * Math.sin(3 * j + 1))
  let s = 0
  for (let t = 0; t < iters; t++) {
    const w = mv(M, v)
    s = nrm(w)
    if (s === 0) return 0
    v = mtv(M, w)
    const n = nrm(v)
    v = v.map((a) => a / n)
  }
  return nrm(mv(M, v))
}

const gaussMat = (r: () => number): Mat => Array.from({ length: N }, () => Array.from({ length: N }, () => gaussian(r)))

function orthogonal(r: () => number): Mat {
  const G = gaussMat(r)
  const cols: number[][] = []
  for (let j = 0; j < N; j++) {
    let c = G.map((row) => row[j])
    for (const q of cols) {
      const d = c.reduce((s, a, i) => s + a * q[i], 0)
      c = c.map((a, i) => a - d * q[i])
    }
    const n = nrm(c)
    cols.push(c.map((a) => a / n))
  }
  return Array.from({ length: N }, (_, i) => cols.map((c) => c[i]))
}

/** Eight layers, each scaled to spectral norm exactly 1. */
export function buildLayers(kind: LayerKind, seed = 5): Mat[] {
  const r = rng(seed)
  return Array.from({ length: MAXL }, () => {
    let W: Mat
    if (kind === 'orthogonal') W = orthogonal(r)
    else if (kind === 'random') W = gaussMat(r)
    else {
      // aligned: a strong rank-one part along the positive direction p, plus a weak random part
      const G = gaussMat(r)
      const g = spectralNorm(G)
      const p = 1 / Math.sqrt(N)
      W = G.map((row) => row.map((a) => (0.3 * a) / g + p * p * N * 1))
    }
    const s = spectralNorm(W)
    return W.map((row) => row.map((a) => a / s))
  })
}

export type Measured = { worst: number[]; typical: number[] }

/**
 * For depth l = 1..MAXL: the largest local stretch ||J||_2 found over `samples` random inputs (worst direction),
 * and the root-mean-square stretch of a random direction, sqrt(mean ||J||_F^2 / n).
 * ReLU is positively homogeneous, so scaling every layer by c scales both by c^l: callers multiply afterwards.
 */
export function measure(layers: Mat[], samples = 40, seed = 11): Measured {
  const r = rng(seed)
  const worst = new Array<number>(MAXL).fill(0)
  const sq = new Array<number>(MAXL).fill(0)
  for (let s = 0; s < samples; s++) {
    let a = Array.from({ length: N }, () => gaussian(r))
    let J: Mat = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (i === j ? 1 : 0)))
    for (let l = 0; l < MAXL; l++) {
      const z = mv(layers[l], a)
      J = mm(layers[l], J)
      worst[l] = Math.max(worst[l], spectralNorm(J, 40))
      sq[l] += J.reduce((t, row) => t + row.reduce((u, x) => u + x * x, 0), 0) / N
      a = z.map((x) => Math.max(0, x))
      J = J.map((row, i) => (z[i] > 0 ? row : row.map(() => 0)))
    }
  }
  return { worst, typical: sq.map((x) => Math.sqrt(x / samples)) }
}
