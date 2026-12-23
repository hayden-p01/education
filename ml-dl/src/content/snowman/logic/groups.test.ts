import { describe, expect, it } from 'vitest'
import { ADDED, fit, PRACTICE, split, TEST } from './groups'

const first = fit(PRACTICE)
const second = fit([...PRACTICE, ...ADDED])
const others = TEST.filter((c) => !c.frame)
const frame = TEST.filter((c) => c.frame)

describe('who gets the mistakes', () => {
  it('practices the first model on nobody who uses a walking frame', () => {
    expect(PRACTICE.some((c) => c.frame)).toBe(false)
    expect(ADDED.every((c) => c.frame)).toBe(true)
    expect(frame).toHaveLength(15)
  })
  it('has slow, low clips that are not falls: people lying down on purpose', () => {
    for (const clips of [PRACTICE, TEST]) {
      const lying = clips.filter((c) => !c.fall && c.low > 6)
      expect(lying.length).toBeGreaterThan(0)
      for (const c of lying) expect(c.speed).toBeLessThan(4)
    }
  })
  it('looks fine overall and misses every walking-frame fall', () => {
    expect(split(first)).toMatchObject({ right: 50, clips: 55 })
    expect(split(first, others)).toMatchObject({ caught: 10, falls: 10, falseAlarms: 0 })
    expect(split(first, frame)).toMatchObject({ caught: 0, falls: 5, falseAlarms: 0 })
    expect(split(first, PRACTICE).right).toBe(PRACTICE.length)
  })
  it('catches most of them once it has examples, at the price of one false alarm elsewhere', () => {
    expect(split(second)).toMatchObject({ right: 53, clips: 55 })
    expect(split(second, frame)).toMatchObject({ caught: 4, falls: 5 })
    expect(split(second, others)).toMatchObject({ caught: 10, falseAlarms: 1 })
  })
})
