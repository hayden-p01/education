import { describe, expect, it } from 'vitest'
import { meanVsSamples } from './meanSamples'

describe('mean versus samples', () => {
  it('the mean scores about 6 dB and one sample about 3 dB', () => {
    const r = meanVsSamples(1)
    expect(r.psnrMean).toBeCloseTo(6.0, 0)
    expect(r.psnrSample).toBeCloseTo(3.0, 0)
    expect(r.mseSample / r.mseMean).toBeCloseTo(2, 0)
  })
  it('best-of-N beats the mean from N = 2 and improves with N', () => {
    expect(meanVsSamples(4).psnrBest).toBeGreaterThan(meanVsSamples(4).psnrMean)
    expect(meanVsSamples(8).psnrBest).toBeGreaterThan(meanVsSamples(2).psnrBest)
  })
  it('returns N displayed samples', () => {
    expect(meanVsSamples(5).samples).toHaveLength(5)
  })
})
