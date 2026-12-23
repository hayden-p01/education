import { describe, expect, it } from 'vitest'
import { FRUIT } from './fruit'
import { ask, CRATE_K, GREEN_CRATE, HIDDEN, mark, PRACTICE, regions, separation, SETTINGS, YELLOW_HIDDEN, YELLOW_PRACTICE } from './memorize'

describe('full marks', () => {
  it('keeps the lesson 03 fruit and adds a few odd ones', () => {
    expect(PRACTICE.slice(0, FRUIT.length)).toEqual(FRUIT)
    expect(PRACTICE).toHaveLength(34)
    expect(HIDDEN).toHaveLength(19)
  })
  it('only ever asks an odd number of fruit, so there are no ties', () => {
    for (const k of SETTINGS) expect(k % 2).toBe(1)
  })
  it('gets every practice fruit right only when it asks one, and then does far worse on hidden fruit', () => {
    expect(SETTINGS.filter((k) => mark(PRACTICE, k).percent === 100)).toEqual([1])
    expect(mark(HIDDEN, 1).right).toBe(9)
    expect(mark(HIDDEN, 1).percent).toBeLessThan(55)
  })
  it('has a smoother setting that is clearly better on hidden fruit and not perfect on practice', () => {
    expect(mark(HIDDEN, 5).right).toBe(18)
    expect(mark(PRACTICE, 5).right).toBe(28)
    expect(mark(HIDDEN, 5).right - mark(HIDDEN, 1).right).toBeGreaterThanOrEqual(8)
  })
  it('starts short of full marks, at the smoothest setting', () => {
    expect(mark(PRACTICE, SETTINGS[0]).right).toBe(23)
  })
  it('never hides a fruit on top of a practice fruit', () => {
    for (const h of HIDDEN) for (const p of PRACTICE) expect(separation(h, p), `${h.length}/${h.yellow}`).toBeGreaterThan(0.35)
  })
})

describe('the green crate', () => {
  it('practices on yellow bananas only', () => {
    expect(YELLOW_PRACTICE.filter((f) => f.kind === 'banana').every((f) => f.yellow >= 7)).toBe(true)
  })
  it('scores high on new yellow fruit', () => {
    expect(mark(YELLOW_PRACTICE, CRATE_K, YELLOW_PRACTICE).right).toBe(23)
    expect(mark(YELLOW_HIDDEN, CRATE_K, YELLOW_PRACTICE).right).toBe(10)
  })
  it('calls every green banana an apple', () => {
    expect(GREEN_CRATE.every((f) => f.yellow < 4)).toBe(true)
    expect(GREEN_CRATE.map((f) => ask(f, CRATE_K, YELLOW_PRACTICE))).toEqual(GREEN_CRATE.map(() => 'apple'))
  })
})

describe('regions', () => {
  it('covers the whole map exactly once', () => {
    const r = regions(5, PRACTICE, 20)
    const area = [...r.apple, ...r.banana].reduce((sum, c) => sum + c.w / 20, 0)
    expect(area).toBeCloseTo(1)
  })
})
