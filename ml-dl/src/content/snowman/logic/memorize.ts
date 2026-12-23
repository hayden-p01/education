// Lesson 05: practice fruit, hidden fruit, and a model that names a fruit by asking its most similar practice
// fruit. The fruit are the lesson 03 fruit plus a few invented odd ones; every measurement is invented.
// memorize.test.ts checks every claim the lesson makes about them.
import { FRUIT, fromUnit, unit, type Fruit, type Kind, type Point } from './fruit'

const make = (kind: Kind, rows: [number, number][]): Fruit[] => rows.map(([length, yellow]) => ({ kind, length, yellow }))

/** Odd but believable fruit: two big yellowish apples among the bananas, two stubby greenish bananas among the apples. */
export const ODD: Fruit[] = [
  ...make('apple', [[11.8, 8.2], [12.2, 5.2]]),
  ...make('banana', [[8.4, 4.8], [7.0, 6.0]]),
]

export const PRACTICE: Fruit[] = [...FRUIT, ...ODD]

/** Fruit the model never practices on. */
export const HIDDEN: Fruit[] = [
  ...make('apple', [[9.6, 5.0], [5.6, 6.0], [7.0, 5.4], [8.4, 7.8], [9.2, 4.4], [5.6, 2.4], [9.4, 0.6], [9.8, 6.0], [11.8, 2.6]]),
  ...make('banana', [[12.6, 8.8], [13.8, 4.6], [12.4, 4.4], [14.6, 5.4], [13.4, 7.8], [16.4, 8.4], [17.4, 5.0], [16.0, 2.2], [20.0, 7.4], [11.8, 3.6]]),
]

/** How many similar practice fruit are asked, from many (a smooth boundary) down to one (it follows every fruit). */
export const SETTINGS = [25, 15, 9, 5, 3, 1] as const

const gap = (p: Point, q: Point) => {
  const [a, b] = unit(p)
  const [c, d] = unit(q)
  return Math.hypot(a - c, b - d)
}

/** The name most of the `k` closest practice fruit have. `k` is odd, so there are no ties. */
export function ask(p: Point, k: number, practice: Fruit[] = PRACTICE): Kind {
  const closest = practice
    .map((f) => ({ kind: f.kind, d: gap(p, f) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k)
  return closest.filter((c) => c.kind === 'banana').length * 2 > closest.length ? 'banana' : 'apple'
}

export type Result = { right: number; total: number; percent: number; missed: Fruit[] }

export function mark(test: Fruit[], k: number, practice: Fruit[] = PRACTICE): Result {
  const missed = test.filter((f) => ask(f, k, practice) !== f.kind)
  const right = test.length - missed.length
  return { right, total: test.length, percent: Math.round((100 * right) / test.length), missed }
}

// ---- Second play: every practice banana is yellow. ----

export const CRATE_K = 3

export const YELLOW_PRACTICE: Fruit[] = FRUIT.filter((f) => f.kind === 'apple' || f.yellow >= 7)

/** New fruit of the same sorts as the practice ones. */
export const YELLOW_HIDDEN: Fruit[] = [
  ...make('apple', [[6.4, 3.2], [7.8, 1.9], [9.6, 4.0], [8.8, 5.6], [10.0, 1.4]]),
  ...make('banana', [[9.6, 8.8], [12.0, 8.6], [13.2, 9.2], [16.2, 8.0], [18.0, 8.8]]),
]

export const GREEN_CRATE: Fruit[] = make('banana', [
  [10.6, 2.8], [11.8, 1.4], [12.8, 3.6], [14.0, 1.0], [15.4, 3.4], [16.8, 2.0], [18.4, 1.2], [19.6, 3.0],
])

export const separation = gap

/** The map cut into small cells, each given the model's answer: one SVG-ready list of runs per name. */
export function regions(k: number, practice: Fruit[] = PRACTICE, cells = 72): Record<Kind, { x: number; y: number; w: number }[]> {
  const out: Record<Kind, { x: number; y: number; w: number }[]> = { apple: [], banana: [] }
  for (let row = 0; row < cells; row++) {
    let start = 0
    let kind: Kind | undefined
    for (let col = 0; col <= cells; col++) {
      const next = col < cells ? ask(fromUnit([((col + 0.5) / cells) * 10, ((row + 0.5) / cells) * 10]), k, practice) : undefined
      if (next === kind) continue
      if (kind) out[kind].push({ x: start / cells, y: row / cells, w: (col - start) / cells })
      start = col
      kind = next
    }
  }
  return out
}
