import { describe, expect, it } from 'vitest'
import { aliasFrequency } from './aliasing'
import { contrast, shrink, sourceRow } from './resize'

describe('shrinking stripes', () => {
  const src = sourceRow(6, false)
  it('stripes far above the new Nyquist survive nearest and bilinear, and vanish under blur', () => {
    expect(contrast(shrink(src, 8, 'nearest'), src)).toBeGreaterThan(0.5)
    expect(contrast(shrink(src, 8, 'bilinear'), src)).toBeGreaterThan(0.5)
    expect(contrast(shrink(src, 8, 'blur'), src)).toBeLessThan(0.01)
    expect(contrast(shrink(src, 8, 'box'), src)).toBeLessThan(0.3)
  })
  it('a period equal to the factor is wiped out by the box average', () => {
    const s = sourceRow(4, false)
    expect(contrast(shrink(s, 4, 'box'), s)).toBeLessThan(1e-9)
  })
  it('nearest samples every n-th pixel, so the apparent frequency is the alias', () => {
    // period 5 px = 0.2 c/px sampled every 4 px (0.25 samples/px): alias = 0.05 c/px, apparent period 20 px = 5 output pixels
    expect(aliasFrequency(0.2, 0.25)).toBeCloseTo(0.05, 12)
    const out = shrink(sourceRow(5, false), 4, 'nearest')
    expect(Math.abs(out[3] - out[8])).toBeLessThan(1e-9) // repeats every 5 output pixels
    expect(Math.abs(out[3] - out[4])).toBeGreaterThan(0.05)
  })
})
