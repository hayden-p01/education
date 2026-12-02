import { describe, expect, it } from 'vitest'
import { gaussian, rng } from '../../../../components'
import { costCurve, expectedCost, persistAfter } from './bc'
import { OBSTACLE, fractionInObstacle, mixtureMean, sampleFlow, velocity } from './flow'
import { kappaMax, simulate, spectralRadius } from './servo'
import { binomPmf, probBObservedBetter, trialsNeeded, wilson } from './wilson'

describe('delayed servo', () => {
  it('matches the closed-form bound', () => {
    expect(kappaMax(0)).toBeCloseTo(2, 6)
    expect(kappaMax(1)).toBeCloseTo(1, 6)
    expect(kappaMax(3)).toBeCloseTo(0.445, 3)
  })
  it('spectral radius crosses 1 at the bound', () => {
    for (const d of [0, 1, 3, 6]) {
      expect(spectralRadius(0.9 * kappaMax(d), d)).toBeLessThan(1)
      expect(spectralRadius(1.1 * kappaMax(d), d)).toBeGreaterThan(1)
      expect(spectralRadius(kappaMax(d), d)).toBeCloseTo(1, 4)
    }
  })
  it('simulation converges below the bound and diverges above', () => {
    expect(Math.abs(simulate(0.9 * kappaMax(3), 3, 600)[600] - 1)).toBeLessThan(0.01)
    expect(Math.abs(simulate(1.1 * kappaMax(3), 3, 600)[600] - 1)).toBeGreaterThan(10)
  })
})

describe('compounding error', () => {
  it('reproduces the python numbers', () => {
    expect(expectedCost(100, 0.01, 1)).toBeCloseTo(37.24, 1)
    expect(expectedCost(100, 0.01, persistAfter(1))).toBeCloseTo(1.94, 1)
    expect(expectedCost(100, 0.01, persistAfter(4))).toBeCloseTo(1.23, 1)
  })
  it('curve ends at the expected cost', () => {
    expect(costCurve(50, 0.02, 1)[49]).toBeCloseTo(expectedCost(50, 0.02, 1), 10)
  })
})

describe('flow policy', () => {
  const noise = Array.from({ length: 400 }, ((r) => () => gaussian(r))(rng(3)))
  it('one step collapses to the regression mean', () => {
    const xs = sampleFlow(noise, 1, 0.5)
    for (const x of xs) expect(x).toBeCloseTo(0, 6)
    const ys = sampleFlow(noise, 1, 0.8)
    expect(ys[0]).toBeCloseTo(mixtureMean(0.8), 6)
  })
  it('many steps pick a mode and avoid the obstacle', () => {
    const xs = sampleFlow(noise, 16, 0.5)
    expect(fractionInObstacle(xs)).toBeLessThan(0.02)
    const right = xs.filter((x) => x > 0).length / xs.length
    expect(right).toBeGreaterThan(0.4)
    expect(right).toBeLessThan(0.6)
  })
  it('velocity is finite near t = 1', () => {
    expect(Number.isFinite(velocity(1.2, 1, 0.5))).toBe(true)
    expect(OBSTACLE).toBeGreaterThan(0)
  })
})

describe('wilson', () => {
  it('matches the numbers in the lesson', () => {
    const [lo, hi] = wilson(14, 20)
    expect(lo).toBeCloseTo(0.481, 3)
    expect(hi).toBeCloseTo(0.855, 3)
    expect(wilson(17, 20)[0]).toBeCloseTo(0.64, 2)
  })
  it('pmf sums to one and the tie rule is symmetric', () => {
    expect(binomPmf(20, 0.7).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10)
    expect(probBObservedBetter(30, 0.6, 0.6)).toBeCloseTo(0.5, 6)
    expect(probBObservedBetter(20, 0.7, 0.85)).toBeGreaterThan(0.5)
  })
  it('needs more trials for closer policies', () => {
    expect(trialsNeeded(0.7, 0.85)).toBeGreaterThan(80)
    expect(trialsNeeded(0.7, 0.75)).toBeGreaterThan(trialsNeeded(0.7, 0.85))
  })
})
