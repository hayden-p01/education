// Lesson 01: a hand-written two-slider rule, and "copy the most similar fruit". The fruit are lesson 03's.
import { unit, type Fruit, type Kind, type Point } from './fruit'

export type Named = Fruit & { name: string }

/** "Call it a banana if longer than `length` AND yellower than `yellow`." */
export type Rule = Point

export const RULE_LENGTH = { min: 4, max: 20, step: 0.5 }
export const RULE_YELLOW = { min: 0, max: 10, step: 0.5 }
/** Every fruit is called a banana until the reader moves a slider. */
export const START_RULE: Rule = { length: RULE_LENGTH.min, yellow: RULE_YELLOW.min }

export const ruleSays = (rule: Rule, p: Point): Kind => (p.length > rule.length && p.yellow > rule.yellow ? 'banana' : 'apple')

export const rightCount = (rule: Rule, fruit: Fruit[]): number => fruit.filter((f) => ruleSays(rule, f) === f.kind).length

const named = (kind: Kind, length: number, yellow: number, name: string): Named => ({ kind, length, yellow, name })

/** Ordinary fruit: a rule that gets all four is easy to find. */
export const WARMUP: Named[] = [
  named('apple', 7.4, 0.8, 'red apple'),
  named('banana', 15.6, 7.2, 'banana'),
  named('apple', 8.0, 3.8, 'apple'),
  named('banana', 18.8, 7.8, 'long banana'),
]

/** The rest of the crate. The last three together defeat every setting. */
export const GREEN_BANANA = named('banana', 14.8, 2.6, 'green banana')
export const YELLOW_APPLE = named('apple', 8.9, 7.0, 'yellow apple')
export const TINY_BANANA = named('banana', 8.6, 9.4, 'tiny banana')
export const PARADE: Named[] = [...WARMUP, named('apple', 10.4, 0.9, 'big apple'), GREEN_BANANA, YELLOW_APPLE, TINY_BANANA]

/** The four fruit the reader sorts, numbered 1 to 4 on screen. */
export const TO_SORT: Fruit[] = [
  { kind: 'apple', length: 7.4, yellow: 0.8 },
  { kind: 'banana', length: 10.8, yellow: 9.1 },
  { kind: 'apple', length: 8.2, yellow: 6.1 },
  { kind: 'banana', length: 16.4, yellow: 4.0 },
]

/** New fruit, three rows of four: with correct sorting, column i copies from fruit i. */
export const NEW_FRUIT: Fruit[] = (
  [
    ['apple', 6.2, 1.2], ['banana', 9.8, 9.7], ['apple', 6.8, 7.2], ['banana', 14.8, 2.6],
    ['apple', 7.1, 2.6], ['banana', 8.6, 9.4], ['apple', 8.9, 7.0], ['banana', 18.0, 3.0],
    ['apple', 9.2, 3.0], ['banana', 14.0, 8.4], ['apple', 8.0, 3.8], ['banana', 19.6, 5.6],
  ] as [Kind, number, number][]
).map(([kind, length, yellow]) => ({ kind, length, yellow }))

/** Which crate the reader put each fruit of TO_SORT in; null means not sorted yet. */
export type Crates = (Kind | null)[]
export const EMPTY_CRATES: Crates = TO_SORT.map(() => null)
export const CORRECT_CRATES: Crates = TO_SORT.map((f) => f.kind)

const distance = (a: Point, b: Point): number => {
  const [ax, ay] = unit(a)
  const [bx, by] = unit(b)
  return Math.hypot(ax - bx, ay - by)
}

export type Answer = { kind: Kind; from: number }

/** Copy the crate of the most similar sorted fruit. Null while nothing is sorted. */
export function answer(crates: Crates, p: Point): Answer | null {
  let best: (Answer & { d: number }) | null = null
  crates.forEach((kind, from) => {
    if (!kind) return
    const d = distance(TO_SORT[from], p)
    if (!best || d < best.d) best = { kind, from, d }
  })
  const found = best as (Answer & { d: number }) | null
  return found && { kind: found.kind, from: found.from }
}

export const answers = (crates: Crates): (Answer | null)[] => NEW_FRUIT.map((f) => answer(crates, f))
