import { describe, expect, it } from 'vitest'
import { curve, evaluate, fireWindow, makeData, pickThreshold } from './alarm'

const d = makeData()
const base = { thr: 0.5, K: 1, N: 1, inactivity: 0, ratePerDay: 60 }

describe('alarm model', () => {
  it('K of N logic', () => {
    expect(fireWindow([0.9, 0.1, 0.9, 0.9], 0.5, 2, 3)).toBe(2)
    expect(fireWindow([0.9, 0.1, 0.9, 0.9], 0.5, 1, 1)).toBe(0)
    expect(fireWindow([0.1, 0.1], 0.5, 1, 1)).toBe(-1)
  })
  it('raising the threshold lowers false alarms and raises misses', () => {
    const c = curve(d, base)
    for (let i = 1; i < c.length; i++) {
      expect(c[i].fa).toBeLessThanOrEqual(c[i - 1].fa + 1e-9)
      expect(c[i].missed).toBeGreaterThanOrEqual(c[i - 1].missed - 1e-9)
    }
  })
  it('confirmation and inactivity cut false alarms and add delay', () => {
    const a = evaluate(d, base)
    const b = evaluate(d, { ...base, K: 3, N: 5 })
    const c = evaluate(d, { ...base, K: 3, N: 5, inactivity: 20 })
    expect(b.faPerDay).toBeLessThan(a.faPerDay)
    expect(c.faPerDay).toBeLessThan(b.faPerDay)
    expect(b.medianTta).toBeGreaterThan(a.medianTta)
    expect(c.medianTta).toBeGreaterThan(b.medianTta)
    expect(c.missedPer100).toBeGreaterThanOrEqual(b.missedPer100)
  })
  it('picks a threshold within the budget', () => {
    const p = { ...base, K: 2, N: 4, inactivity: 10 }
    const thr = pickThreshold(d, p, 1)
    expect(evaluate(d, { ...p, thr }).faPerDay).toBeLessThanOrEqual(1)
  })
})
