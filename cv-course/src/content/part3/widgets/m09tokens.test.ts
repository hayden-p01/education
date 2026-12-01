import { describe, expect, it } from 'vitest'
import { bestGrid, prefillFlops, visualTokens, type TokenInput } from './m09tokens'

const base: TokenInput = { W: 4032, H: 3024, patch: 14, merge: 2, strategy: 'resize', side: 448, maxTiles: 12, maxPixels: 1003520 }

describe('m09 token budget', () => {
  it('fixed resize: (448/14)^2 / 4 = 256', () => {
    expect(visualTokens(base).tokens).toBe(256)
  })
  it('tiles: 4:3 photo picks 4x3 grid, 12 tiles plus a thumbnail', () => {
    expect(bestGrid(4032, 3024, 12)).toEqual({ cols: 4, rows: 3 })
    const r = visualTokens({ ...base, strategy: 'tiles' })
    expect(r.tiles).toBe(12)
    expect(r.tokens).toBe(13 * 256)
  })
  it('native: capped at the pixel budget, multiples of 28', () => {
    const r = visualTokens({ ...base, strategy: 'native' })
    expect(r.procW % 28).toBe(0)
    expect(r.procH % 28).toBe(0)
    expect(r.procW * r.procH).toBeLessThanOrEqual(base.maxPixels)
    expect(r.tokens).toBeLessThanOrEqual(1280)
  })
  it('small image is not upscaled in native mode', () => {
    const r = visualTokens({ ...base, W: 280, H: 224, strategy: 'native' })
    expect(r.tokens).toBe((280 / 14) * (224 / 14) / 4)
  })
  it('prefill flops', () => {
    expect(prefillFlops(7e9, 1000)).toBe(1.4e13)
  })
})
