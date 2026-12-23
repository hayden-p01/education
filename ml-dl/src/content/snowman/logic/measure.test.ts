import { describe, expect, it } from 'vitest'
import { FRUIT, YELLOW_MAX } from './fruit'
import { along, countKinds, distance, MEASURED, MEASURES, mixOf, MYSTERIES, nearest, ownKindCount, PAIRS, pairKey, type MeasureId } from './measure'

const kinds = (id: 'A' | 'B', pair: string) =>
  countKinds(nearest(PAIRS.find((p) => pairKey(p) === pair)!, MYSTERIES.find((m) => m.id === id)!))

describe('lesson 02 data', () => {
  it('is the lesson 03 fruit, in the same order, with every value on the map', () => {
    expect(MEASURED.map(({ kind, length, yellow }) => ({ kind, length, yellow }))).toEqual(FRUIT)
    for (const f of [...MEASURED, ...MYSTERIES])
      for (const id of Object.keys(MEASURES) as MeasureId[]) {
        expect(along(id, f[id])).toBeGreaterThanOrEqual(0)
        expect(along(id, f[id])).toBeLessThanOrEqual(1)
      }
    expect(MEASURES.yellow.max).toBe(YELLOW_MAX)
    expect(PAIRS[0]).toEqual(['length', 'yellow']) // the lesson 03 chart, same axes
  })

  it('pulls the kinds apart on length and yellowness only', () => {
    expect(PAIRS.filter((p) => mixOf(p) === 'apart').map(pairKey)).toEqual(['length-yellow'])
    for (const p of PAIRS) {
      const n = ownKindCount(p)
      if (mixOf(p) === 'apart') expect(n, pairKey(p)).toBeGreaterThanOrEqual(25)
      if (mixOf(p) === 'partly') {
        expect(n, pairKey(p)).toBeGreaterThanOrEqual(17)
        expect(n, pairKey(p)).toBeLessThanOrEqual(22)
      }
      // a coin would manage about half of 30
      if (mixOf(p) === 'jumbled') expect(n, pairKey(p)).toBeLessThanOrEqual(15)
    }
  })

  it('gives apples and bananas about the same weights and sticker numbers', () => {
    for (const id of ['weight', 'sticker'] as const) {
      const mean = (kind: string) => MEASURED.filter((f) => f.kind === kind).reduce((s, f) => s + f[id], 0) / 15
      const range = MEASURES[id].max - MEASURES[id].min
      expect(Math.abs(mean('apple') - mean('banana')) / range, id).toBeLessThan(0.1)
    }
  })

  it('changes which fruit are close to a mystery fruit when the measurements change', () => {
    expect(kinds('A', 'length-yellow')).toBe('3 bananas')
    expect(kinds('A', 'length-weight')).toBe('2 apples and 1 banana')
    expect(kinds('B', 'length-yellow')).toBe('3 apples')
    expect(kinds('B', 'weight-yellow')).toBe('1 apple and 2 bananas')
    for (const m of MYSTERIES) expect(new Set(PAIRS.map((p) => nearest(p, m).map((f) => MEASURED.indexOf(f)).join())).size).toBeGreaterThanOrEqual(4)
  })

  it('puts the yellow apple of play 1 among bananas, and apples lower left of bananas on average', () => {
    const yellowApple = MEASURED[4]
    expect(yellowApple).toMatchObject({ kind: 'apple', yellow: 8.5 })
    expect(countKinds(nearest(PAIRS[0], yellowApple, 3, MEASURED.filter((f) => f !== yellowApple)))).toBe('1 apple and 2 bananas')
    for (const id of ['length', 'yellow'] as const) {
      const sum = (kind: string) => MEASURED.filter((f) => f.kind === kind).reduce((s, f) => s + f[id], 0)
      expect(sum('apple'), id).toBeLessThan(sum('banana'))
    }
  })

  it('keeps each mystery dot clear of the fruit on every map, so no neighbor hides under it', () => {
    for (const m of MYSTERIES) for (const p of PAIRS) expect(distance(p, m, nearest(p, m, 1)[0]) * 360, `${m.id} ${pairKey(p)}`).toBeGreaterThan(22)
  })

  it('can change a nearest neighbor when length is written in millimeters and nothing is rescaled', () => {
    const raw = (mm: number, a: { length: number; yellow: number }, b: { length: number; yellow: number }) => Math.hypot((a.length - b.length) * mm, a.yellow - b.yellow)
    const closest = (mm: number, i: number) => MEASURED.filter((_, j) => j !== i).sort((a, b) => raw(mm, MEASURED[i], a) - raw(mm, MEASURED[i], b))[0]
    expect(MEASURED.some((_, i) => closest(1, i) !== closest(10, i))).toBe(true)
    // the map itself rescales, so its distances do not depend on the unit
    expect(distance(PAIRS[0], MEASURED[0], MEASURED[0])).toBe(0)
  })
})
