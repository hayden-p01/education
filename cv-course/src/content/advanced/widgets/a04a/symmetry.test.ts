import { describe, expect, it } from 'vitest'
import { posture, verdict } from './symmetry'

describe('symmetry verdicts', () => {
  it('a 90 degree turn turns standing into lying', () => {
    expect(posture(0)).toBe('standing')
    expect(posture(90)).toBe('lying')
    expect(posture(270)).toBe('lying')
    expect(posture(180)).toBe('upside down')
    expect(verdict('fall', 90, false).changed).toBe(true)
  })
  it('food labels never change and every rotation occurs', () => {
    for (const t of [0, 77, 180, 300]) {
      const v = verdict('food', t, true)
      expect(v.changed).toBe(false)
      expect(v.occurs).toBe(true)
    }
  })
  it('shelf: flips and small tilts occur, a 90 degree turn does not', () => {
    expect(verdict('shelf', 0, true).occurs).toBe(true)
    expect(verdict('shelf', 5, false).occurs).toBe(true)
    expect(verdict('shelf', 90, false).occurs).toBe(false)
  })
})
