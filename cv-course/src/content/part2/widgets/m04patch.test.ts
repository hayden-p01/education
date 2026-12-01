import { describe, expect, it } from 'vitest'
import { patchStats } from './m04patch'

describe('patchStats', () => {
  it('224 px with 16 px patches is 196 tokens plus CLS, 768-d patches', () => {
    const s = patchStats(224, 16)
    expect(s.tokens).toBe(196)
    expect(s.tokensWithCls).toBe(197)
    expect(s.patchDim).toBe(768)
    expect(s.relCost).toBe(1)
  })
  it('doubling the side gives 4x tokens and about 16x attention entries', () => {
    const s = patchStats(448, 16)
    expect(s.tokens).toBe(784)
    expect(s.relCost).toBeGreaterThan(15.7)
    expect(s.relCost).toBeLessThan(16.3)
  })
})
