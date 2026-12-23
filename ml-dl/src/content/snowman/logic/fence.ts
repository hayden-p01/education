// Lesson 06, first play: peaches on a softness and sweetness chart, and line drawers that fence in the good ones.
// Every peach is invented. fence.test.ts checks every claim the lesson makes about them.

export type Spot = { soft: number; sweet: number }
export type Peach = Spot & { good: boolean }

const at = (good: boolean, soft: number, sweet: number): Peach => ({ good, soft: Number(soft.toFixed(1)), sweet: Number(sweet.toFixed(1)) })

const GOOD: [number, number][] = [[5, 5], [4.2, 5.6], [5.8, 5.7], [4.3, 4.2], [5.9, 4.4], [5.1, 6.2], [4.9, 3.8], [6.3, 5.1], [3.8, 4.9]]

/** The good peaches sit in the middle; the others surround them on every side. */
export const PEACHES: Peach[] = [
  ...GOOD.map(([soft, sweet]) => at(true, soft, sweet)),
  ...Array.from({ length: 18 }, (_, i) => {
    const a = ((i * 20 + 7) * Math.PI) / 180
    const r = [4.1, 4.6, 4.3, 4.8][i % 4]
    return at(false, 5 + r * Math.cos(a), 5 + r * Math.sin(a))
  }),
]

/** One line drawer: `turn` is the direction (degrees) of the side it says no to, `push` how far from the middle its line sits. */
export type Drawer = { turn: number; push: number }

export const TURN = { min: 0, max: 355, step: 5 }
export const PUSH = { min: -4, max: 4, step: 0.2 }

/** How far a spot is onto the drawer's "yes" side; below zero is the "no" side. */
export function onto(d: Drawer, p: Spot): number {
  const r = (d.turn * Math.PI) / 180
  return d.push - (Math.cos(r) * (p.soft - 5) + Math.sin(r) * (p.sweet - 5))
}

/** A peach is called just right only if every drawer says yes. */
export const fenced = (drawers: Drawer[], p: Spot): boolean => drawers.every((d) => onto(d, p) > 0)

export const missed = (drawers: Drawer[]): Peach[] => PEACHES.filter((p) => fenced(drawers, p) !== p.good)

export const START_DRAWERS: Drawer[] = [
  { turn: 0, push: 3 },
  { turn: 180, push: 3 },
  { turn: 90, push: 3 },
]

/** A best setting for one, two and three drawers. fence.test.ts proves no setting on the sliders does better. */
export const BEST: Drawer[][] = [
  [{ turn: 20, push: 1.4 }],
  [{ turn: 20, push: 1.4 }, { turn: 175, push: 1.2 }],
  [90, 210, 330].map((turn) => ({ turn, push: 1.6 })),
]

/** The two ends of a drawer's line, running past the edges of the chart (which clips them). */
export function ends(d: Drawer): [Spot, Spot] {
  const r = (d.turn * Math.PI) / 180
  const [c, s] = [Math.cos(r), Math.sin(r)]
  const mid = { soft: 5 + d.push * c, sweet: 5 + d.push * s }
  return [
    { soft: mid.soft - 15 * s, sweet: mid.sweet + 15 * c },
    { soft: mid.soft + 15 * s, sweet: mid.sweet - 15 * c },
  ]
}
