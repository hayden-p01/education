import { gaussian, rng } from '../../../../components'

export type Dp = { x: number; y: number }

/** Given x, y is +sep/2 with probability pPlus and -sep/2 otherwise, plus a little noise. */
export function makeData(sep: number, pPlus: number, seed: number, n = 120): Dp[] {
  const r = rng(seed)
  return Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) / n, y: (r() < pPlus ? 1 : -1) * (sep / 2) + 0.04 * gaussian(r) }))
}

/** The MSE-optimal predictor: the conditional mean E[y | x]. */
export const regressorOutput = (sep: number, pPlus: number): number => (sep / 2) * (2 * pPlus - 1)

/** Irreducible MSE of that predictor: the variance of y given x. */
export const irreducibleMse = (sep: number, pPlus: number): number => sep * sep * pPlus * (1 - pPlus)

/** How far the regressor's output is from the nearest real mode. */
export const distanceToNearestMode = (sep: number, pPlus: number): number => {
  const r = regressorOutput(sep, pPlus)
  return Math.min(Math.abs(r - sep / 2), Math.abs(r + sep / 2))
}

/** One sample per x from the true conditional distribution. */
export function sampler(sep: number, pPlus: number, seed: number, n = 120): Dp[] {
  return makeData(sep, pPlus, seed + 1000, n)
}
