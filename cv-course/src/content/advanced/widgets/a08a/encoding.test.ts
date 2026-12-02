import { describe, expect, it } from 'vitest'
import { cells, fitHash, fitPositional, slot, targetRms } from './encoding'

describe('encoding capacity', () => {
  it('more positional-encoding levels fit more of the signal', () => {
    const r = [1, 2, 3, 4, 5, 6, 7, 8].map((L) => fitPositional(L).rms)
    expect(r[7]).toBeLessThan(r[0])
    expect(r[1]).toBeLessThan(r[0])
    expect(r[5]).toBeLessThan(0.5 * r[2]) // 16 cycles become representable at L = 6
    expect(r[7]).toBeLessThan(0.2 * targetRms())
  })
  it('hash levels are direct when they fit and hashed otherwise', () => {
    expect(cells(0)).toBe(4)
    expect(cells(4)).toBe(64)
    expect(slot(4, 10, 128)).toBe(10)
    expect(slot(4, 10, 16)).toBeLessThan(16)
  })
  it('a big table has no collisions and a small one has many and fits worse', () => {
    const big = fitHash(128)
    const small = fitHash(16)
    expect(big.collisions).toBe(0)
    expect(small.collisions).toBeGreaterThan(40)
    expect(big.rms).toBeLessThan(small.rms)
    expect(big.rms).toBeLessThan(0.25 * targetRms())
  })
})
