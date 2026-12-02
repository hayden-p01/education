import { describe, expect, it } from 'vitest'
import { alignToPeak, orientationHistogram, peakBin, shiftHist } from './histogram'

describe('orientation histogram', () => {
  it('rotation shifts it cyclically and peak alignment removes the shift', () => {
    const h = orientationHistogram()
    const r = shiftHist(h, 4)
    expect(peakBin(r)).toBe((peakBin(h) + 4) % 36)
    const a = alignToPeak(h)
    const b = alignToPeak(r)
    a.forEach((v, i) => expect(b[i]).toBeCloseTo(v, 12))
  })
})
