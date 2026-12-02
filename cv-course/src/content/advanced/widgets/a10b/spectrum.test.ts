import { describe, expect, it } from 'vitest'
import { cutoff, linearSchedule, shiftedTime, snrAt } from './spectrum'

describe('spectral cutoff', () => {
  it('SNR is 1 at the cutoff frequency', () => {
    const { alpha, sigma } = linearSchedule(0.4)
    expect(snrAt(cutoff(64, alpha, sigma), 64, alpha, sigma)).toBeCloseTo(1, 10)
  })
  it('doubling sigma halves the cutoff', () => {
    expect(cutoff(64, 1, 2) / cutoff(64, 1, 1)).toBeCloseTo(0.5, 12)
  })
  it('the same t destroys less at higher resolution; the shifted time restores the cutoff in cycles per image', () => {
    const lo = linearSchedule(0.5)
    expect(cutoff(256, lo.alpha, lo.sigma)).toBeCloseTo(4 * cutoff(64, lo.alpha, lo.sigma), 10)
    const t2 = shiftedTime(0.5, 64, 256)
    const hi = linearSchedule(t2)
    expect(cutoff(256, hi.alpha, hi.sigma)).toBeCloseTo(cutoff(64, lo.alpha, lo.sigma), 10)
    expect(t2).toBeGreaterThan(0.5)
  })
})
