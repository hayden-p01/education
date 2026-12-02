/** Toy for history guidance: the next frame's value x given one past frame with value h. */

export const XMIN = -3
export const XMAX = 3
export const NX = 121
export const xs: number[] = Array.from({ length: NX }, (_, i) => XMIN + ((XMAX - XMIN) * i) / (NX - 1))

const normal = (x: number, mu: number, sd: number) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI))

/** Unconditional p(x): two plausible next frames at -1 and +1. */
export const pUncond = (x: number): number => 0.5 * normal(x, -1, 0.5) + 0.5 * normal(x, 1, 0.5)

/** Conditional on a clean history h: the next frame stays near h. */
export const pCond = (x: number, h: number): number => normal(x, h, 0.35)

/** History noised to level s in [0, 1]: s = 0 is the clean history, s = 1 carries no information. */
export const pHist = (x: number, h: number, s: number): number => (1 - s) * pCond(x, h) + s * pUncond(x)

export type Guided = {
  xs: number[]
  guided: number[]
  uncond: number[]
  cond: number[]
  mean: number
  std: number
  /** probability that the next frame lands within 0.5 of the history value */
  consistency: number
}

/** Guided density: log p_w = (1 - w) log p_uncond + w log p_hist, normalized on the grid. */
export function guide(w: number, s: number, h = 1): Guided {
  const dx = (XMAX - XMIN) / (NX - 1)
  const uncond = xs.map(pUncond)
  const cond = xs.map((x) => pHist(x, h, s))
  const lg = xs.map((_, i) => (1 - w) * Math.log(uncond[i]) + w * Math.log(cond[i]))
  const mx = Math.max(...lg)
  const raw = lg.map((v) => Math.exp(v - mx))
  const z = raw.reduce((a, b) => a + b, 0) * dx
  const guided = raw.map((v) => v / z)
  const mean = guided.reduce((a, p, i) => a + p * xs[i], 0) * dx
  const varr = guided.reduce((a, p, i) => a + p * (xs[i] - mean) ** 2, 0) * dx
  const consistency = guided.reduce((a, p, i) => a + (Math.abs(xs[i] - h) < 0.5 ? p : 0), 0) * dx
  return { xs, guided, uncond, cond, mean, std: Math.sqrt(varr), consistency }
}
