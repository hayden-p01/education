// Lesson 02: the same fruit as lesson 03, with two more invented measurements (weight and a price
// sticker number), and "which fruit are closest" on a map of any two measurements.
// measure.test.ts checks every claim the lesson makes about these numbers.
import { FRUIT, LENGTH_MAX, LENGTH_MIN, YELLOW_MAX, YELLOW_MIN, type Kind } from './fruit'

export type MeasureId = 'length' | 'yellow' | 'weight' | 'sticker'
export type Values = Record<MeasureId, number>
export type Measured = Values & { kind: Kind }

export const MEASURES: Record<MeasureId, { name: string; axis: string; min: number; max: number; ticks: number[] }> = {
  length: { name: 'length', axis: 'length in cm', min: LENGTH_MIN, max: LENGTH_MAX, ticks: [4, 8, 12, 16, 20, 24] },
  yellow: { name: 'yellowness', axis: 'yellowness, 0 to 10', min: YELLOW_MIN, max: YELLOW_MAX, ticks: [0, 2, 4, 6, 8, 10] },
  weight: { name: 'weight', axis: 'weight in grams', min: 50, max: 250, ticks: [50, 100, 150, 200, 250] },
  sticker: { name: 'sticker number', axis: 'sticker number', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
}

// In the order of FRUIT: 15 apples, then 15 bananas.
const WEIGHT = [
  96, 182, 121, 205, 143, 88, 167, 134, 221, 110, 196, 153, 101, 176, 129,
  158, 92, 213, 126, 171, 105, 188, 139, 84, 201, 117, 163, 99, 147, 193,
]
const STICKER = [
  22, 68, 61, 75, 88, 98, 52, 2, 91, 35, 32, 85, 38, 19, 48,
  25, 28, 94, 5, 45, 71, 55, 12, 15, 81, 65, 42, 58, 78, 9,
]

export const MEASURED: Measured[] = FRUIT.map((f, i) => ({ kind: f.kind, length: f.length, yellow: f.yellow, weight: WEIGHT[i], sticker: STICKER[i] }))

export type Pair = [across: MeasureId, up: MeasureId]

/** Every map the reader can choose. The first is the lesson 03 chart. */
export const PAIRS: Pair[] = [
  ['length', 'yellow'],
  ['length', 'weight'],
  ['weight', 'yellow'],
  ['length', 'sticker'],
  ['sticker', 'yellow'],
  ['sticker', 'weight'],
]

export const pairKey = ([a, b]: Pair) => `${a}-${b}`
export const pairName = ([a, b]: Pair) => `${MEASURES[a].name} and ${MEASURES[b].name}`

/** Where a value sits on its axis: 0 at one edge of the map, 1 at the other. */
export const along = (id: MeasureId, value: number) => (value - MEASURES[id].min) / (MEASURES[id].max - MEASURES[id].min)

/** Distance as seen on the map, where each measurement is stretched to fill the square. */
export function distance(pair: Pair, p: Values, q: Values): number {
  const [a, b] = pair
  return Math.hypot(along(a, p[a]) - along(a, q[a]), along(b, p[b]) - along(b, q[b]))
}

/** The `k` fruit closest to `p` on this map, closest first. */
export function nearest(pair: Pair, p: Values, k = 3, among: Measured[] = MEASURED): Measured[] {
  return [...among].sort((x, y) => distance(pair, p, x) - distance(pair, p, y)).slice(0, k)
}

/** How many fruit have mostly their own kind among their three closest neighbors. */
export function ownKindCount(pair: Pair): number {
  return MEASURED.filter((f) => nearest(pair, f, 3, MEASURED.filter((o) => o !== f)).filter((o) => o.kind === f.kind).length >= 2).length
}

export type Mix = 'apart' | 'partly' | 'jumbled'
/** Length and yellowness tell the two kinds apart somewhat; weight and sticker number do not. */
const USEFUL: MeasureId[] = ['length', 'yellow']
export const mixOf = (pair: Pair): Mix => (['jumbled', 'partly', 'apart'] as const)[pair.filter((m) => USEFUL.includes(m)).length]

export const countKinds = (fruit: Measured[]) => {
  const apples = fruit.filter((f) => f.kind === 'apple').length
  const bananas = fruit.length - apples
  return [apples && `${apples} ${apples === 1 ? 'apple' : 'apples'}`, bananas && `${bananas} ${bananas === 1 ? 'banana' : 'bananas'}`].filter(Boolean).join(' and ')
}

export type MysteryFruit = Values & { id: 'A' | 'B' }
export const MYSTERIES: MysteryFruit[] = [
  { id: 'A', length: 12.5, yellow: 7.8, weight: 162, sticker: 34 },
  { id: 'B', length: 8.9, yellow: 4.4, weight: 189, sticker: 76 },
]
