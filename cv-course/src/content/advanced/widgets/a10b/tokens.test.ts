import { describe, expect, it } from 'vitest'
import { BASELINE, attnBytes16, attnPairs, tokens } from './tokens'

describe('video token budget', () => {
  it('5 s at 24 fps, 720p, 8x/4x compression, patch 2 is 108,000 tokens', () => {
    expect(tokens(BASELINE)).toBe(30 * 45 * 80)
    expect(tokens(BASELINE)).toBe(108000)
  })
  it('doubling the clip and both sides gives 8x tokens and 64x attention', () => {
    const big = tokens({ ...BASELINE, seconds: 10, H: 1440, W: 2560 })
    expect(big / tokens(BASELINE)).toBe(8)
    expect(attnPairs(big) / attnPairs(tokens(BASELINE))).toBe(64)
  })
  it('a full attention matrix at 108k tokens is about 23 GB in fp16', () => {
    expect(attnBytes16(108000) / 1e9).toBeCloseTo(23.3, 1)
  })
})
