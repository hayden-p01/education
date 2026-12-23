import { describe, expect, it } from 'vitest'
import { cheapest, CLIPS, cost, COSTS, CUT, FALLS, tally } from './alarm'

describe('the fall alarm clips', () => {
  it('are 1,000, with 10 falls', () => {
    expect(CLIPS).toBe(1000)
    expect(FALLS).toHaveLength(10)
  })
  it('make "never raise the alarm" 99% right while missing every fall', () => {
    expect(tally(CUT.max)).toEqual({ caught: 0, missed: 10, falseAlarms: 0, right: 990 })
  })
  it('trade misses for false alarms in one direction only', () => {
    for (let c = CUT.min + CUT.step; c <= CUT.max; c += CUT.step) {
      expect(tally(c).missed).toBeGreaterThanOrEqual(tally(c - CUT.step).missed)
      expect(tally(c).falseAlarms).toBeLessThanOrEqual(tally(c - CUT.step).falseAlarms)
    }
  })
  it('catch every fall only at the price of 250 false alarms', () => {
    expect(tally(20)).toMatchObject({ missed: 0, falseAlarms: 250 })
    expect(tally(25).missed).toBeGreaterThan(0)
  })
  it('move the cheapest cut-off when the cost of a miss changes', () => {
    expect(COSTS.map(cheapest)).toEqual([70, 45, 20])
    for (const m of COSTS) for (let c = CUT.min; c <= CUT.max; c += CUT.step) expect(cost(c, m)).toBeGreaterThanOrEqual(cost(cheapest(m), m))
  })
  it('score highest on accuracy while missing half the falls or more', () => {
    const top = Math.max(...Array.from({ length: 21 }, (_, i) => tally(i * CUT.step).right))
    expect(top).toBe(994)
    for (let c = CUT.min; c <= CUT.max; c += CUT.step) if (tally(c).right === top) expect(tally(c).missed).toBeGreaterThanOrEqual(5)
  })
})
