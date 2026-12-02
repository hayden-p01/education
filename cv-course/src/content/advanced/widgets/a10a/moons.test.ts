import { describe, expect, it } from 'vitest'
import { classProb, crossingsPer100, eulerFlow, freshNoise, independentPairs, makeMoons, onMoonFraction, reflowedPairs, sample, scoreAndMean, schedule, tweedie } from './moons'

const m = makeMoons()

describe('two-moons math', () => {
  it('Tweedie equals the posterior mean for every schedule', () => {
    for (const kind of ['linear', 'cosine', 've'] as const) {
      const { alpha, sigma } = schedule(kind, 0.4)
      const x: [number, number] = [0.3, 0.6]
      const { score, mean } = scoreAndMean(m, alpha, sigma, x)
      const t = tweedie(alpha, sigma, x, score)
      expect(t[0]).toBeCloseTo(mean[0], 8)
      expect(t[1]).toBeCloseTo(mean[1], 8)
    }
  })
  it('the score matches a finite difference of log p_t', () => {
    const { alpha, sigma } = schedule('cosine', 0.5)
    const logp = (p: [number, number]) => {
      const v = alpha * alpha * m.s0 * m.s0 + sigma * sigma
      return Math.log(m.mu.reduce((s, c) => s + Math.exp((-0.5 * ((p[0] - alpha * c[0]) ** 2 + (p[1] - alpha * c[1]) ** 2)) / v), 0))
    }
    const x: [number, number] = [0.2, 0.4]
    const e = 1e-5
    const fd = (logp([x[0] + e, x[1]]) - logp([x[0] - e, x[1]])) / (2 * e)
    expect(scoreAndMean(m, alpha, sigma, x).score[0]).toBeCloseTo(fd, 4)
  })
  it('ODE sampling with many steps lands on the moons, with 2 steps it does not', () => {
    const good = onMoonFraction(m, sample(m, { n: 200, steps: 30, sde: false, seed: 1 }).at(-1)!)
    const bad = onMoonFraction(m, sample(m, { n: 200, steps: 2, sde: false, seed: 1 }).at(-1)!)
    expect(good).toBeGreaterThan(0.8)
    expect(good).toBeGreaterThan(bad)
  })
  it('guidance raises the in-class fraction and shrinks the spread', () => {
    const run = (w: number) => {
      const pts = sample(m, { n: 300, steps: 24, sde: false, seed: 3, w, cond: 1 }).at(-1)!
      const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length
      const my = pts.reduce((s, p) => s + p[1], 0) / pts.length
      return {
        frac: pts.filter((p) => classProb(m, p) > 0.5).length / pts.length,
        spread: Math.sqrt(pts.reduce((s, p) => s + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / pts.length),
      }
    }
    const a = run(0)
    const b = run(1)
    const c = run(4)
    expect(a.frac).toBeCloseTo(0.5, 1)
    expect(c.frac).toBeGreaterThan(b.frac)
    expect(b.frac).toBeGreaterThan(a.frac)
    expect(c.spread).toBeLessThan(a.spread)
  })
  it('reflow reduces crossings and one-step error', () => {
    const ind = independentPairs(m, 400, 5)
    const rf = reflowedPairs(m, ind)
    const ci = crossingsPer100(ind)
    const cr = crossingsPer100(rf)
    const noise = freshNoise(150, 9)
    const e = (pairs: typeof ind, n: number) => onMoonFraction(m, eulerFlow(pairs, noise, n), 0.35)
    expect(cr).toBeLessThan(ci / 10)
    expect(e(rf, 1)).toBeGreaterThan(e(ind, 1) + 0.3)
  })
})
