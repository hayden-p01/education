// Every claim lesson 04 makes about its two plays.
import { describe, expect, it } from 'vitest'
import { FRUIT, type Fruit } from './fruit'
import * as T from './train'

const { tiny, small, medium, huge } = Object.fromEntries(T.STEPS.map((s) => [s.name, s.size]))
const at = (tilt: number, position: number) => T.fromTiltPosition(tilt, position)

describe('wrongness score', () => {
  it('charges little just over the line and a lot far on the wrong side', () => {
    const d = at(0, 0) // upright, through the middle
    const apple = (length: number): Fruit => ({ kind: 'apple', length, yellow: 5 })
    expect(T.cost(d, apple(14.2))).toBeLessThan(1)
    expect(T.cost(d, apple(22))).toBeGreaterThan(4 * T.cost(d, apple(14.2)))
    expect(T.cost(d, apple(6))).toBeLessThan(0.1)
  })
  it('can change while the number of wrong fruit stays the same', () => {
    const [p, q] = [at(20, -2), at(20, -1)]
    expect(T.mistakes(p)).toBe(T.mistakes(q))
    expect(Math.abs(T.wrongness(p) - T.wrongness(q))).toBeGreaterThan(0.02)
  })
  it('does so often with the reader’s two sliders, starting from the opening setting', () => {
    const { tilt, position } = T.PLAY1_START
    const start = at(tilt, position)
    const moved = at(tilt, position - 0.3)
    expect(T.mistakes(moved)).toBe(T.mistakes(start))
    expect(Math.abs(T.wrongness(moved) - T.wrongness(start))).toBeGreaterThanOrEqual(0.02)
  })
  it('stays finite for extreme dials', () => {
    expect(Number.isFinite(T.wrongness({ a: 500, b: -500, c: 500 }))).toBe(true)
  })
})

describe('nudging', () => {
  it('lowers wrongness with one nudge at the default step', () => {
    expect(T.STEPS[T.DEFAULT_STEP].size).toBe(medium)
    expect(T.wrongness(T.nudge(T.START, medium))).toBeLessThan(T.wrongness(T.START))
  })
  it('gets from many wrong fruit to at most 2 in one run', () => {
    expect(T.mistakes(T.START)).toBeGreaterThan(10)
    const end = T.train(T.START, medium, T.RUN)[T.RUN]
    expect(T.mistakes(end)).toBeLessThanOrEqual(2)
  })
  it('crawls with the tiny step', () => {
    const end = T.train(T.START, tiny, T.RUN)[T.RUN]
    expect(T.wrongness(end)).toBeLessThan(T.wrongness(T.START))
    expect(T.mistakes(end)).toBeGreaterThan(10)
    expect(T.wrongness(end)).toBeGreaterThan(2 * T.wrongness(T.train(T.START, medium, T.RUN)[T.RUN]))
  })
  it('still arrives with the small step, later than with the medium one', () => {
    const first = (step: number) => T.train(T.START, step, T.RUN).findIndex((d) => T.mistakes(d) <= 2)
    expect(first(small)).toBeGreaterThan(2 * first(medium))
  })
  it('jumps upward, often and far, with the huge step, and ends worse than the medium one', () => {
    const w = T.train(T.START, huge, T.RUN).map(T.wrongness)
    expect(w.filter((v, i) => i > 0 && v > w[i - 1] + 0.2).length).toBeGreaterThan(5)
    expect(w[1]).toBeGreaterThan(2 * w[0])
    expect(w[T.RUN]).toBeGreaterThan(T.wrongness(T.train(T.START, medium, T.RUN)[T.RUN]))
  })
})

describe('what counts as wrong', () => {
  it('is not the same as counting wrong fruit: the score can fall while the count rises', () => {
    const h = T.train(T.START, medium, 200)
    expect(h.some((d, i) => i > 0 && T.wrongness(d) < T.wrongness(h[i - 1]) && T.mistakes(d) > T.mistakes(h[i - 1]))).toBe(true)
  })
  it('draws a line across the plot for the starting dials', () => {
    expect(T.lineEnds(T.START)).toHaveLength(2)
    expect(T.lineEnds({ a: 0, b: 0, c: 1 })).toBeUndefined()
    expect(FRUIT).toHaveLength(30)
  })
})

it('the count of wrong fruit can rise while the score still falls', () => {
  const t = T.train(T.START, T.STEPS[T.DEFAULT_STEP].size, 61)
  expect(T.mistakes(t[61])).toBeGreaterThan(T.mistakes(t[60]))
  expect(T.wrongness(t[61])).toBeLessThan(T.wrongness(t[60]))
})
