// Lesson 04: a wrongness score for the lesson 03 line, and gradient descent on its three dials.
// Logistic loss on the same 30 fruit. train.test.ts checks every claim the lesson makes.

import { FRUIT, fromUnit, unit, type Fruit, type Point } from './fruit'

/**
 * The three dials: how much length counts (a), how much yellowness counts (b) and the head start (c),
 * in chart units measured from the middle of the chart. z > 0 means "banana".
 */
export type Dials = { a: number; b: number; c: number }

export function scoreOf({ a, b, c }: Dials, p: Point): number {
  const [u, v] = unit(p)
  return a * (u - 5) + b * (v - 5) + c
}

/** What one fruit adds: small when it is well on its own side, large when it is far on the wrong side. */
export function cost(d: Dials, f: Fruit): number {
  const m = (f.kind === 'banana' ? 1 : -1) * scoreOf(d, f)
  // log(1 + e^-m), written so that a huge |m| cannot overflow
  return Math.max(-m, 0) + Math.log1p(Math.exp(-Math.abs(m)))
}

/** The wrongness score: the average cost over all fruit. */
export const wrongness = (d: Dials): number => FRUIT.reduce((s, f) => s + cost(d, f), 0) / FRUIT.length

export const isWrong = (d: Dials, f: Fruit): boolean => (scoreOf(d, f) > 0 ? 'banana' : 'apple') !== f.kind
export const mistakes = (d: Dials): number => FRUIT.filter((f) => isWrong(d, f)).length

/** One nudge: every dial moves a little in the direction that lowers the wrongness (gradient descent). */
export function nudge(d: Dials, step: number): Dials {
  let ga = 0
  let gb = 0
  let gc = 0
  for (const f of FRUIT) {
    const t = f.kind === 'banana' ? 1 : -1
    const g = -t / (1 + Math.exp(t * scoreOf(d, f))) / FRUIT.length
    const [u, v] = unit(f)
    ga += g * (u - 5)
    gb += g * (v - 5)
    gc += g
  }
  return { a: d.a - step * ga, b: d.b - step * gb, c: d.c - step * gc }
}

/** The dials after 1, 2, ... `n` nudges, starting with `d` itself. */
export function train(d: Dials, step: number, n: number): Dials[] {
  const out = [d]
  for (let i = 0; i < n; i++) out.push(nudge(out[i], step))
  return out
}

/** The reader's two dials in the first play: tilt in degrees (0 is upright, 90 is flat) and position in grid squares. */
export function fromTiltPosition(tilt: number, position: number): Dials {
  const r = (tilt * Math.PI) / 180
  return { a: Math.cos(r), b: Math.sin(r), c: -position }
}

/** The two points where the line leaves the plot, or nothing when the whole plot is on one side. */
export function lineEnds(d: Dials): [Point, Point] | undefined {
  const corners: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]]
  const hits: Point[] = []
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % 4]
    const [sp, sq] = [scoreOf(d, fromUnit(p)), scoreOf(d, fromUnit(q))]
    if (sp > 0 !== sq > 0) {
      const t = sp / (sp - sq)
      hits.push(fromUnit([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]))
    }
  })
  return hits.length === 2 ? [hits[0], hits[1]] : undefined
}

export const PLAY1_START = { tilt: 30, position: 0.5 }
export const TILT = { min: 0, max: 90, step: 1 }
export const POSITION = { min: -4, max: 4, step: 0.1 }

/** A poor first guess, so there is something to fix. */
export const START: Dials = { a: -0.3, b: 0.3, c: 0 }

export const STEPS = [
  { name: 'tiny', size: 0.003 },
  { name: 'small', size: 0.03 },
  { name: 'medium', size: 0.15 },
  { name: 'huge', size: 25 },
] as const
export const DEFAULT_STEP = 2
/** "Keep nudging" stops by itself after this many. */
export const RUN = 60
