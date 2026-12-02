import { describe, expect, it } from 'vitest'
import { denoise, memoStats, sampleOde, trainingPoints } from './memo'

const train = trainingPoints()

describe('memorize or generalize', () => {
  it('the exact denoiser reproduces training points', () => {
    const s = memoStats(train, sampleOde(train, 0, 200, 40, 1))
    expect(s.nearFraction).toBeGreaterThan(0.95)
  })
  it('a smoothed denoiser puts samples between training points', () => {
    const exact = memoStats(train, sampleOde(train, 0, 200, 40, 1))
    const smooth = memoStats(train, sampleOde(train, 0.3, 200, 40, 1))
    expect(smooth.nearFraction).toBeLessThan(exact.nearFraction)
    expect(smooth.radialError).toBeLessThan(0.5)
  })
  it('at tiny noise the denoiser snaps to the nearest point', () => {
    const d = denoise(train, 0, 0.01, [train[3][0] + 0.05, train[3][1]])
    expect(d[0]).toBeCloseTo(train[3][0], 6)
  })
})
