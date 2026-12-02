import { describe, expect, it } from 'vitest'
import { aliasFrequency, blurGain, isAliased } from './aliasing'

describe('aliasing helpers', () => {
  it('folds frequencies into [0, fs/2]', () => {
    expect(aliasFrequency(0.9, 1)).toBeCloseTo(0.1, 12)
    expect(aliasFrequency(0.3, 1)).toBeCloseTo(0.3, 12)
    expect(aliasFrequency(1.5, 2)).toBeCloseTo(0.5, 12)
    expect(aliasFrequency(2, 1)).toBeCloseTo(0, 12)
  })
  it('flags frequencies above Nyquist', () => {
    expect(isAliased(0.9, 1)).toBe(true)
    expect(isAliased(0.5, 1)).toBe(false)
  })
  it('blur gain falls with frequency', () => {
    expect(blurGain(0, 2)).toBe(1)
    expect(blurGain(2, 2)).toBeLessThan(blurGain(0.5, 2))
  })
})
