import { describe, expect, it } from 'vitest'
import { PEACHES } from './fence'
import { CHOICES, fit, netMissed, report, SAVED, start, STARTS } from './network'

const endings = (steps: number, starts: number, helped = true) =>
  Array.from({ length: starts }, (_, i) => netMissed(fit(start(steps, i + 1, helped)).at(-1)!).length)

describe('the tiny network', () => {
  it('saves a picture at every listed nudge count', () => {
    expect(fit(start(3, 1))).toHaveLength(SAVED.length)
    expect(CHOICES).toContain(3)
  })
  it('never fences in the good peaches with one or two steps', () => {
    for (const steps of [1, 2]) for (const wrong of endings(steps, 100)) expect(wrong).toBeGreaterThan(0)
  })
  it('fences them in with three or six steps from every start the page can reach, and more', () => {
    expect(STARTS).toBeLessThanOrEqual(100)
    for (const steps of [3, 6]) expect(endings(steps, 100)).toEqual(Array(100).fill(0))
  }, 30000)
  it('often gets stuck from a fully random start, less often with spare steps', () => {
    const stuck = (steps: number) => endings(steps, 100, false).filter((w) => w > 0).length
    const [three, six] = [stuck(3), stuck(6)]
    expect(three).toBeGreaterThan(50)
    expect(six).toBeGreaterThan(0)
    expect(six).toBeLessThan(three / 3)
  }, 30000)
  it('learns different lines from different starts', () => {
    const angle = (seed: number) => {
      const s = fit(start(3, seed)).at(-1)!.steps[0]
      return Math.round((Math.atan2(s.y, s.x) * 180) / Math.PI)
    }
    expect(Math.abs(angle(1) - angle(2))).toBeGreaterThan(10)
  })
})

describe('what a trained network does with its steps', () => {
  it('gives every step a line that is used and counts against "just right"', () => {
    for (const steps of [3, 6])
      for (let seed = 1; seed <= 100; seed++)
        for (const s of fit(start(steps, seed)).at(-1)!.steps) {
          expect(s.weight).toBeLessThan(0)
          // it reports something for some peaches and nothing for others, so its line runs between them
          const heard = PEACHES.filter((p) => report(s, p) > 0).length
          expect(heard).toBeGreaterThan(0)
          expect(heard).toBeLessThan(PEACHES.length)
        }
  }, 30000)
  it('usually gives step 1 a different side to guard after "New start"', () => {
    for (const steps of [3, 6]) {
      const side = Array.from({ length: STARTS }, (_, i) => {
        const s = fit(start(steps, i + 1)).at(-1)!.steps[0]
        return (Math.atan2(s.y, s.x) * 180) / Math.PI
      })
      // "New start" goes to the next start, and from the last back to the first
      const moved = side.filter((a, i) => Math.abs(((side[(i + 1) % STARTS] - a + 540) % 360) - 180) > 45)
      expect(moved.length).toBeGreaterThan(STARTS / 2)
    }
  }, 30000)
})
