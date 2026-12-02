// A weight matrix drifting under a toy training loop, tracked by one-step power iteration (A3 widget).
import { gaussian, rng } from '../../../../components/random'

export const M_ROWS = 12
export const N_COLS = 20
type Mat = number[][]
const mv = (W: Mat, x: number[]) => W.map((row) => row.reduce((s, a, j) => s + a * x[j], 0))
const mtv = (W: Mat, x: number[]) => W[0].map((_, j) => W.reduce((s, row, i) => s + row[j] * x[i], 0))
const nrm = (x: number[]) => Math.hypot(...x)
const unit = (x: number[]) => {
  const n = nrm(x) || 1
  return x.map((a) => a / n)
}

/** Top singular triple by many power steps (the "full SVD" stand-in). */
export function topSingular(W: Mat, iters = 300): { s: number; u: number[]; v: number[] } {
  let u = unit(Array.from({ length: W.length }, (_, i) => 1 + 0.2 * Math.cos(2 * i)))
  let v = unit(mtv(W, u))
  for (let t = 0; t < iters; t++) {
    v = unit(mtv(W, u))
    u = unit(mv(W, v))
  }
  return { s: nrm(mv(W, v)), u, v }
}

/** One power round: v <- W^T u / |.|, u <- W v / |.|. */
export function powerRound(W: Mat, u: number[]): { u: number[]; v: number[] } {
  const v = unit(mtv(W, u))
  return { u: unit(mv(W, v)), v }
}

export const sigmaEstimate = (W: Mat, u: number[], v: number[]) => mv(W, v).reduce((s, a, i) => s + a * u[i], 0)

function initialWeight(r: () => number): Mat {
  // W = U diag(s) V^T with a clear gap between the top singular values
  const s = [3, 2.2, 1.8, 1.5, 1.3, 1.1, 0.9, 0.8, 0.6, 0.5, 0.4, 0.3]
  const orth = (rows: number, cols: number) => {
    const out: number[][] = []
    for (let j = 0; j < cols; j++) {
      let c = Array.from({ length: rows }, () => gaussian(r))
      for (const q of out) {
        const d = c.reduce((t, a, i) => t + a * q[i], 0)
        c = c.map((a, i) => a - d * q[i])
      }
      out.push(unit(c))
    }
    return out // cols vectors of length rows
  }
  const U = orth(M_ROWS, M_ROWS)
  const V = orth(N_COLS, M_ROWS)
  return Array.from({ length: M_ROWS }, (_, i) => Array.from({ length: N_COLS }, (_, j) => s.reduce((t, sk, k) => t + sk * U[k][i] * V[k][j], 0)))
}

export type Track = { truth: number[]; est: number[] }

/** Trajectories of the true sigma_1 and the power-iteration estimate over `steps` training steps. */
export function track(iters: number, fresh: boolean, steps = 80, seed = 7): Track {
  const rd = rng(seed)
  const rr = rng(seed + 100)
  let W = initialWeight(rd)
  let u = unit(Array.from({ length: M_ROWS }, () => gaussian(rr)))
  const truth: number[] = []
  const est: number[] = []
  for (let t = 0; t <= steps; t++) {
    if (fresh) u = unit(Array.from({ length: M_ROWS }, () => gaussian(rr)))
    let v: number[] = []
    for (let k = 0; k < iters; k++) {
      const p = powerRound(W, u)
      u = p.u
      v = p.v
    }
    est.push(sigmaEstimate(W, u, v))
    const top = topSingular(W)
    truth.push(top.s)
    // toy training step: noise everywhere plus growth along the current top direction
    W = W.map((row, i) => row.map((a, j) => a + 0.03 * gaussian(rd) + 0.03 * top.u[i] * top.v[j]))
  }
  return { truth, est }
}
