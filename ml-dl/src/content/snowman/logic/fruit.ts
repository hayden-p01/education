// The lesson 03 fruit and the straight lines that separate them. The measurements are invented to look
// realistic. fruit.test.ts checks every claim the lesson makes about them.

export type Kind = 'apple' | 'banana'
/** length in centimeters; yellow from 0 (no yellow at all) to 10 (bright yellow) */
export type Point = { length: number; yellow: number }
export type Fruit = Point & { kind: Kind }

export const LENGTH_MIN = 4
export const LENGTH_MAX = 24
export const YELLOW_MIN = 0
export const YELLOW_MAX = 10

const make = (kind: Kind, rows: [number, number][]): Fruit[] => rows.map(([length, yellow]) => ({ kind, length, yellow }))

export const APPLES: Fruit[] = make('apple', [
  [6.2, 1.2], [6.8, 7.2], [7.1, 2.6], [7.4, 0.8], [7.5, 8.5], [8.0, 3.8], [8.2, 6.1], [8.5, 1.6],
  [8.9, 7.0], [9.2, 3.0], [10.4, 0.9], [10.5, 4.4], [10.2, 2.0], [10.9, 6.6], [7.9, 5.0],
])

export const BANANAS: Fruit[] = make('banana', [
  [8.6, 9.4], [9.1, 8.3], [9.8, 9.7], [10.1, 7.8], [10.8, 9.1], [12.2, 6.4], [13.0, 3.2], [14.0, 8.4],
  [14.8, 2.6], [15.6, 7.2], [16.4, 4.0], [17.2, 9.0], [18.0, 3.0], [18.8, 7.8], [19.6, 5.6],
])

export const FRUIT: Fruit[] = [...APPLES, ...BANANAS]

/** Chart units: both axes run 0..10 over their range (one grid square is 2 cm or 1 step of yellow), so distances and right angles match the square chart. */
export const unit = (p: Point): [number, number] => [
  ((p.length - LENGTH_MIN) / (LENGTH_MAX - LENGTH_MIN)) * 10,
  ((p.yellow - YELLOW_MIN) / (YELLOW_MAX - YELLOW_MIN)) * 10,
]

export const fromUnit = ([x, y]: [number, number]): Point => ({
  length: LENGTH_MIN + (x / 10) * (LENGTH_MAX - LENGTH_MIN),
  yellow: YELLOW_MIN + (y / 10) * (YELLOW_MAX - YELLOW_MIN),
})

/** A straight line through two points. */
export type Line = [Point, Point]

export const uprightLine = (length: number): Line => [{ length, yellow: YELLOW_MIN }, { length, yellow: YELLOW_MAX }]
export const flatLine = (yellow: number): Line => [{ length: LENGTH_MIN, yellow }, { length: LENGTH_MAX, yellow }]

/** Distance from the line in chart units, positive on one side and negative on the other. */
function signed([a, b]: Line, p: Point): number {
  const [ax, ay] = unit(a)
  const [bx, by] = unit(b)
  const [px, py] = unit(p)
  const len = Math.hypot(bx - ax, by - ay) || 1
  return ((by - ay) * (px - ax) - (bx - ax) * (py - ay)) / len
}

export type Judge = {
  /** score of a point: positive means "banana", and the size is its distance from the line */
  score: (p: Point) => number
  kindOf: (p: Point) => Kind
  wrong: Fruit[]
}

/**
 * Turn a line into a namer. Each side takes the name that gets more of the fruit right;
 * on a tie, "banana" is the side toward longer and yellower fruit.
 */
export function judge(line: Line, fruit: Fruit[] = FRUIT): Judge {
  const missed = (sign: number) => fruit.filter((f) => (sign * signed(line, f) > 0 ? 'banana' : 'apple') !== f.kind)
  const plus = missed(1)
  const minus = missed(-1)
  const far: Point = { length: 1000, yellow: 1000 }
  const sign = plus.length < minus.length ? 1 : minus.length < plus.length ? -1 : signed(line, far) >= 0 ? 1 : -1
  const score = (p: Point) => sign * signed(line, p)
  return { score, kindOf: (p) => (score(p) > 0 ? 'banana' : 'apple'), wrong: sign === 1 ? plus : minus }
}

const midpoints = (values: number[]): number[] => {
  const s = [...new Set(values)].sort((a, b) => a - b)
  return s.slice(1).map((v, i) => (v + s[i]) / 2)
}

/** The upright or flat line with the fewest mistakes. */
export function bestSingle(axis: 'length' | 'yellow', fruit: Fruit[] = FRUIT): { at: number; mistakes: number } {
  const lineAt = axis === 'length' ? uprightLine : flatLine
  return midpoints(fruit.map((f) => f[axis]))
    .map((at) => ({ at, mistakes: judge(lineAt(at), fruit).wrong.length }))
    .reduce((best, c) => (c.mistakes < best.mistakes ? c : best))
}

/** A good slanted line: a fruit is on the banana side when length + 0.6 × yellowness is above 13.7. */
export const GOOD_LINE: Line = [
  { length: 13.7, yellow: 0 },
  { length: 7.7, yellow: 10 },
]

/** The line as "a × length + b × yellowness = c", scaled so that one of a or b is 1. */
export function coefficients([p, q]: Line): { a: number; b: number; c: number } {
  let a = q.yellow - p.yellow
  let b = p.length - q.length
  const scale = Math.abs(a) > 1e-9 ? a : b
  a /= scale
  b /= scale
  return { a: a + 0, b: b + 0, c: a * p.length + b * p.yellow } // + 0 turns -0 into 0
}

export type MysteryId = 'apple' | 'banana' | 'lemon' | 'cucumber'

export const MYSTERY: Record<MysteryId, Point & { button: string; name: string }> = {
  apple: { length: 5.6, yellow: 5, button: 'A new apple', name: 'an apple' },
  banana: { length: 12.4, yellow: 4.8, button: 'A new banana', name: 'a banana' },
  lemon: { length: 11.9, yellow: 9.8, button: 'A lemon', name: 'a lemon' },
  cucumber: { length: 20.8, yellow: 1.2, button: 'A cucumber', name: 'a cucumber' },
}

/** The line written as the rule a fruit must meet to be called a banana. */
export function bananaRule(line: Line): { a: number; b: number; c: number; op: '>' | '<' } {
  const { a, b, c } = coefficients(line)
  const probe: Point = { length: 1000 * a, yellow: 1000 * b }
  const same = judge(line).score(probe) > 0 === a * probe.length + b * probe.yellow > c
  return { a, b, c, op: same ? '>' : '<' }
}
