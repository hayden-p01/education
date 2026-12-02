import { gaussian, rng } from '../../../../components'

export const softmax = (z: number[]): number[] => {
  const m = Math.max(...z)
  const e = z.map((v) => Math.exp(v - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map((v) => v / s)
}

/** InfoNCE for one anchor: softmax cross entropy over candidates, with the positive at `pos`. */
export function infoNce(sims: number[], tau: number, pos = 0): { loss: number; probs: number[] } {
  const probs = softmax(sims.map((s) => s / tau))
  return { loss: -Math.log(Math.max(probs[pos], 1e-300)), probs }
}

/** The CPC bound: I(x; x+) >= log N - L. */
export const miBound = (n: number, loss: number): number => Math.log(n) - loss

/** Fixed pool of negative angles (degrees), the same for every N, so adding a negative never moves the others. */
export function negativeAngles(count: number, seed = 7): number[] {
  const r = rng(seed)
  const out: number[] = []
  while (out.length < count) {
    const a = r() * 360
    // keep a few close to the anchor so that hard negatives exist, none exactly on it
    out.push(a)
  }
  // make two of the first negatives near-duplicates: hard negatives
  out[0] = 38
  out[1] = 296
  return out
}

export type Candidate = { angle: number; sim: number; prob: number; isPos: boolean }

/** Anchor at angle 0 on the unit circle, positive at +posDeg, N-1 negatives from the fixed pool. */
export function scene(n: number, tau: number, posDeg: number): { cands: Candidate[]; loss: number; bound: number; probs: number[] } {
  const negs = negativeAngles(63).slice(0, Math.max(0, n - 1))
  const angles = [posDeg, ...negs]
  const sims = angles.map((a) => Math.cos((a * Math.PI) / 180))
  const { loss, probs } = infoNce(sims, tau, 0)
  const cands = angles.map((angle, i) => ({ angle, sim: sims[i], prob: probs[i], isPos: i === 0 }))
  return { cands, loss, bound: miBound(n, loss), probs }
}

/** Share of the total negative gradient carried by the single hardest negative: p_max / (1 - p_pos). */
export function topNegativeShare(probs: number[]): number {
  const neg = probs.slice(1)
  const tot = neg.reduce((a, b) => a + b, 0)
  return tot < 1e-12 ? 0 : Math.max(...neg) / tot
}

/** Monte Carlo check of the bound on a toy Gaussian model: returns mean loss for N candidates. */
export function simulateLoss(n: number, tau: number, sigma: number, trials = 400, seed = 3): number {
  const r = rng(seed)
  let tot = 0
  for (let t = 0; t < trials; t++) {
    // anchor, positive = anchor + noise, negatives independent, all unit vectors in 2D
    const a = r() * 2 * Math.PI
    const pos = a + sigma * gaussian(r)
    const sims = [Math.cos(pos - a)]
    for (let j = 1; j < n; j++) sims.push(Math.cos(r() * 2 * Math.PI - a))
    tot += infoNce(sims, tau, 0).loss
  }
  return tot / trials
}
