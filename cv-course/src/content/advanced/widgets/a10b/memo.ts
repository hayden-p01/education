import { gaussian, rng } from '../../../../components'
import { SIGMA_MAX_VE, sigmaLadder } from '../a10a/moons'

export type Pt = [number, number]
export const RING_R = 1.6

/** n training points on a noisy ring of radius RING_R (seeded). */
export function trainingPoints(n = 12, seed = 4): Pt[] {
  const r = rng(seed)
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * (i + 0.5 * r())) / n
    const rad = RING_R * (1 + 0.04 * gaussian(r))
    return [rad * Math.cos(a), rad * Math.sin(a)] as Pt
  })
}

/**
 * Ideal denoiser for the training set smoothed by a Gaussian kernel of std h (x_t = x_0 + sigma eps).
 * h = 0 is the exact empirical denoiser: a softmax-weighted average of the training points.
 * Returns the posterior mean E[x_0 | x_t].
 */
export function denoise(train: Pt[], h: number, sigma: number, x: Pt): Pt {
  const v = sigma * sigma + h * h
  const lw = train.map((c) => (-0.5 * ((x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2)) / v)
  const mx = Math.max(...lw)
  const g = h * h > 0 ? (h * h) / v : 0
  let z = 0
  let mxm = 0
  let mym = 0
  train.forEach((c, i) => {
    const w = Math.exp(lw[i] - mx)
    z += w
    mxm += w * (c[0] + g * (x[0] - c[0]))
    mym += w * (c[1] + g * (x[1] - c[1]))
  })
  return [mxm / z, mym / z]
}

/** Probability-flow ODE (EDM Euler) driven by the ideal denoiser: score = (D(x) - x) / sigma^2. */
export function sampleOde(train: Pt[], h: number, n: number, steps: number, seed: number): Pt[] {
  const r = rng(seed)
  const sig = sigmaLadder(steps)
  let x: Pt[] = Array.from({ length: n }, () => [SIGMA_MAX_VE * gaussian(r), SIGMA_MAX_VE * gaussian(r)] as Pt)
  for (let i = 0; i < steps; i++) {
    const s = sig[i]
    const s2 = sig[i + 1]
    x = x.map((p) => {
      const d = denoise(train, h, s, p)
      // dx/dsigma = (x - D(x)) / sigma
      const f = (s2 - s) / s
      return [p[0] + f * (p[0] - d[0]), p[1] + f * (p[1] - d[1])] as Pt
    })
  }
  return x
}

export const nearestTrain = (train: Pt[], p: Pt): number => Math.sqrt(Math.min(...train.map((c) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2)))

export function memoStats(train: Pt[], pts: Pt[], tol = 0.15) {
  const d = pts.map((p) => nearestTrain(train, p))
  return {
    nearFraction: d.filter((v) => v < tol).length / pts.length,
    meanNearest: d.reduce((a, b) => a + b, 0) / pts.length,
    radialError: pts.reduce((s, p) => s + Math.abs(Math.hypot(p[0], p[1]) - RING_R), 0) / pts.length,
  }
}
