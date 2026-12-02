/** Exact flow-matching velocity of a two-mode Gaussian mixture of 1D actions. Path x_t = (1 - t) x0 + t eps, target eps - x0 (core 10 convention). */

export const MODE = 1 // modes at -MODE (left) and +MODE (right)
export const SIGMA = 0.15 // spread of each mode
export const OBSTACLE = 0.3 // |a| < OBSTACLE is inside the obstacle

/** Mixture weights [left, right] and mean action. */
export const weights = (pLeft: number): [number, number] => [pLeft, 1 - pLeft]
export const mixtureMean = (pLeft: number): number => -MODE * pLeft + MODE * (1 - pLeft)

/** E[eps - x0 | x_t = x] at time t in (0, 1]. */
export function velocity(x: number, t: number, pLeft: number): number {
  const w = weights(pLeft)
  const m = [-MODE, MODE]
  const v = (1 - t) ** 2 * SIGMA ** 2 + t ** 2
  const logp = m.map((mk, k) => Math.log(w[k]) - (0.5 * (x - (1 - t) * mk) ** 2) / v)
  const mx = Math.max(...logp)
  const r = logp.map((l) => Math.exp(l - mx))
  const z = r[0] + r[1]
  let out = 0
  for (let k = 0; k < 2; k++) {
    const d = x - (1 - t) * m[k]
    const x0 = m[k] + ((1 - t) * SIGMA ** 2 * d) / v
    const e = (t * d) / v
    out += (r[k] / z) * (e - x0)
  }
  return out
}

/** Integrate t = 1 to 0 with n Euler steps from starting noise `noise` (standard normal). */
export function sampleFlow(noise: number[], nSteps: number, pLeft: number): number[] {
  const x = noise.slice()
  for (let s = 0; s < nSteps; s++) {
    const t = 1 - s / nSteps
    const dt = 1 / nSteps
    for (let i = 0; i < x.length; i++) x[i] -= dt * velocity(x[i], t, pLeft)
  }
  return x
}

/** Histogram counts on [lo, hi] with nb bins; values outside are dropped. */
export function histogram(xs: number[], lo: number, hi: number, nb: number): number[] {
  const h = new Array<number>(nb).fill(0)
  for (const x of xs) {
    const b = Math.floor(((x - lo) / (hi - lo)) * nb)
    if (b >= 0 && b < nb) h[b]++
  }
  return h
}

export const fractionInObstacle = (xs: number[]): number => xs.filter((x) => Math.abs(x) < OBSTACLE).length / xs.length
