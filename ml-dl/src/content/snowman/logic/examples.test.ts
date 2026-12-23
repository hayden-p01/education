// Every claim lesson 01 makes about its invented fruit.
import { describe, expect, it } from 'vitest'
import { FRUIT } from './fruit'
import {
  answer, answers, CORRECT_CRATES, EMPTY_CRATES, GREEN_BANANA, NEW_FRUIT, PARADE, rightCount, RULE_LENGTH, RULE_YELLOW,
  START_RULE, TINY_BANANA, TO_SORT, WARMUP, YELLOW_APPLE, type Crates, type Rule,
} from './examples'
import type { Fruit, Kind } from './fruit'

const steps = ({ min, max, step }: { min: number; max: number; step: number }) =>
  Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step)
const RULES: Rule[] = steps(RULE_LENGTH).flatMap((length) => steps(RULE_YELLOW).map((yellow) => ({ length, yellow })))
const best = (fruit: Fruit[]) => Math.max(...RULES.map((r) => rightCount(r, fruit)))

describe('write the rule yourself', () => {
  it('uses fruit from lesson 03', () => {
    for (const f of [...PARADE, ...TO_SORT, ...NEW_FRUIT])
      expect(FRUIT.some((g) => g.kind === f.kind && g.length === f.length && g.yellow === f.yellow), `${f.length}`).toBe(true)
  })
  it('starts wrong, and the ordinary fruit can all be got right', () => {
    expect(rightCount(START_RULE, WARMUP)).toBeLessThan(WARMUP.length)
    expect(best(WARMUP)).toBe(WARMUP.length)
  })
  it('has no slider setting that gets the whole parade right', () => {
    expect(best(PARADE)).toBe(PARADE.length - 1)
  })
  it('needs all three odd fruit to be unbeatable', () => {
    for (const odd of [GREEN_BANANA, YELLOW_APPLE, TINY_BANANA]) {
      const rest = PARADE.filter((f) => f !== odd)
      expect(best(rest), odd.name).toBe(rest.length)
    }
  })
  it('fails for any thresholds at all, for the reason the page gives', () => {
    expect(YELLOW_APPLE.length).toBeGreaterThan(TINY_BANANA.length)
    expect(YELLOW_APPLE.yellow).toBeGreaterThan(GREEN_BANANA.yellow)
    expect(GREEN_BANANA.length).toBeGreaterThan(TINY_BANANA.length)
    expect(TINY_BANANA.yellow).toBeGreaterThan(GREEN_BANANA.yellow)
  })
})

const wrong = (crates: Crates) => answers(crates).flatMap((a, i) => (a && a.kind !== NEW_FRUIT[i].kind ? [i] : []))
const flip = (crates: Crates, i: number): Crates => crates.map((k, j) => (j === i ? ((k === 'apple' ? 'banana' : 'apple') as Kind) : k))

describe('now only sort', () => {
  it('answers nothing until something is sorted', () => {
    expect(answers(EMPTY_CRATES).every((a) => a === null)).toBe(true)
  })
  it('gets every new fruit right when sorted correctly, three copying from each sorted fruit', () => {
    expect(wrong(CORRECT_CRATES)).toEqual([])
    answers(CORRECT_CRATES).forEach((a, i) => expect(a!.from).toBe(i % 4))
  })
  it('spreads one wrong crate to the three fruit like it, and no others', () => {
    TO_SORT.forEach((_, i) => expect(wrong(flip(CORRECT_CRATES, i))).toEqual([i, i + 4, i + 8]))
  })
  it('answers the three rule breakers correctly, and loses the yellow apple without fruit 3', () => {
    for (const f of [GREEN_BANANA, YELLOW_APPLE, TINY_BANANA]) expect(answer(CORRECT_CRATES, f)!.kind).toBe(f.kind)
    expect(answer(CORRECT_CRATES.map((k, i) => (i === 2 ? null : k)), YELLOW_APPLE)!.kind).toBe('banana')
  })
})
