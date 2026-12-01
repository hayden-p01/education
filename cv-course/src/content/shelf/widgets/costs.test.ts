import { describe, expect, it } from 'vitest'
import { DEFAULT_COST, costBreakdown } from './costs'

describe('costs', () => {
  it('sums the rows and finds the dominant term', () => {
    const r = costBreakdown(DEFAULT_COST)
    expect(r.totalUsd).toBeCloseTo(r.rows.reduce((s, x) => s + x.usd, 0))
    expect(r.dominant).toBe('VLM verifier')
    expect(r.totalMs).toBeCloseTo(18 * 12 + 1.5 * 140 + 55)
  })
  it('stops being VLM-dominated with nothing routed', () => {
    const a = costBreakdown({ ...DEFAULT_COST, ambiguousShare: 0 })
    expect(a.dominant).not.toBe('VLM verifier')
  })
})
