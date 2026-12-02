import { gaussian, rng } from '../../../../components/geom'

/** One pixel whose hidden value is about 0 or about 1 with equal probability (two plausible back sides). */
export const SIGMA = 0.05
const TRIALS = 3000

export type MeanVsSamples = {
  mseMean: number
  mseSample: number
  mseBest: number
  psnrMean: number
  psnrSample: number
  psnrBest: number
  /** one displayed scene */
  truth: number
  samples: number[]
}

export const psnr = (mse: number): number => Math.min(40, 10 * Math.log10(1 / Math.max(mse, 1e-12)))
const draw = (r: () => number) => (r() < 0.5 ? 0 : 1) + SIGMA * gaussian(r)

/** Monte Carlo (seeded) for N posterior samples per scene. The mean predictor always answers 0.5. */
export function meanVsSamples(N: number, seed = 11): MeanVsSamples {
  const r = rng(seed)
  let sm = 0
  let ss = 0
  let sb = 0
  for (let k = 0; k < TRIALS; k++) {
    const x = draw(r)
    sm += (0.5 - x) ** 2
    let best = Infinity
    for (let j = 0; j < N; j++) {
      const e = (draw(r) - x) ** 2
      if (j === 0) ss += e
      best = Math.min(best, e)
    }
    sb += best
  }
  const mseMean = sm / TRIALS
  const mseSample = ss / TRIALS
  const mseBest = sb / TRIALS
  const r2 = rng(seed + 100)
  return {
    mseMean,
    mseSample,
    mseBest,
    psnrMean: psnr(mseMean),
    psnrSample: psnr(mseSample),
    psnrBest: psnr(mseBest),
    truth: draw(r2),
    samples: Array.from({ length: N }, () => draw(r2)),
  }
}
