import { describe, expect, it } from 'vitest'
import { relation, wrap } from './cameras'

describe('camera relative to the inputs', () => {
  it('wraps angles', () => {
    expect(wrap(190)).toBe(-170)
    expect(wrap(-190)).toBe(170)
  })
  it('a target on an input has zero distance and nothing to invent', () => {
    const r = relation(30, 30)
    expect(r.delta).toBe(0)
    expect(r.invent).toBe(0)
  })
  it('the opposite side is far from all inputs', () => {
    const r = relation(180, 30)
    expect(r.delta).toBeCloseTo(150, 6)
    expect(r.invent).toBe(1)
  })
  it('baseline is the chord: 90 degrees gives sqrt 2', () => {
    expect(relation(90, 0).baseline).toBeCloseTo(Math.SQRT2, 6)
  })
})
