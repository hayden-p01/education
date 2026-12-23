import { describe, expect, it } from 'vitest'
import { BEST, fenced, missed, onto, PEACHES, PUSH, START_DRAWERS, TURN, type Drawer } from './fence'

/** Every setting the two sliders can reach, one for each different set of peaches it says yes to. */
const reachable = () => {
  const found = new Map<number, Drawer>()
  for (let turn = TURN.min; turn <= TURN.max; turn += TURN.step)
    for (let i = 0; i <= Math.round((PUSH.max - PUSH.min) / PUSH.step); i++) {
      const d = { turn, push: Number((PUSH.min + i * PUSH.step).toFixed(1)) }
      const yes = PEACHES.reduce((m, p, k) => (onto(d, p) > 0 ? m | (1 << k) : m), 0)
      if (!found.has(yes)) found.set(yes, d)
    }
  return [...found.keys()]
}
const good = PEACHES.reduce((m, p, k) => (p.good ? m | (1 << k) : m), 0)
const bits = (x: number) => x.toString(2).split('1').length - 1

describe('line drawers and peaches', () => {
  const lines = reachable()
  it('cannot separate them with one line: 10 wrong at best', () => {
    expect(Math.min(...lines.map((y) => bits(y ^ good)))).toBe(10)
    expect(missed(BEST[0])).toHaveLength(10)
  })
  it('cannot separate them with two lines: 2 wrong at best', () => {
    let best = PEACHES.length
    for (const a of lines) for (const b of lines) best = Math.min(best, bits((a & b) ^ good))
    expect(best).toBe(2)
    expect(missed(BEST[1])).toHaveLength(2)
  })
  it('can fence them in with three', () => {
    expect(missed(BEST[2])).toHaveLength(0)
    expect(PEACHES.filter((p) => fenced(BEST[2], p))).toHaveLength(PEACHES.filter((p) => p.good).length)
  })
  it('forgives an imperfect fence: a small turn or slide still works', () => {
    for (const turn of [-10, 10]) expect(missed([BEST[2][0], BEST[2][1], { turn: 330 + turn, push: 1.6 }])).toHaveLength(0)
    expect(missed(BEST[2].map((d) => ({ ...d, push: 1.8 })))).toHaveLength(0)
  })
  it('starts somewhere unhelpful', () => {
    for (const n of [1, 2, 3]) expect(missed(START_DRAWERS.slice(0, n)).length).toBeGreaterThan(BEST[n - 1].length ? missed(BEST[n - 1]).length : 0)
  })
})
