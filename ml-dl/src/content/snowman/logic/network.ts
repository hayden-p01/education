// Lesson 06, second play: a real tiny network, fitted in the browser to the peaches.
// Two measurements go into a row of steps; each step is a small sum and a bend ("pass nothing on below zero"),
// and one last sum adds up what the steps report. network.test.ts checks every claim the lesson makes.

import { PEACHES, type Spot } from './fence'

/** One inner step: its own line (x, y, bias), and how much the last sum counts its report. */
export type Step = { x: number; y: number; bias: number; weight: number }
export type Net = { steps: Step[]; bias: number }

export const CHOICES = [1, 2, 3, 6] as const
/** The nudge counts at which the dials are saved for playing back. Most of the change comes early. */
export const SAVED = [0, 4, 8, 12, 16, 20, 24, 28, 32, 40, 50, 65, 80, 100, 150, 200, 300, 400, 500, 600]
export const NUDGES = SAVED[SAVED.length - 1]
/** "New start" cycles through this many starting points; the tests train every one of them. */
export const STARTS = 20
const RATE = 0.025

/** Measurements as the network sees them: middle of the chart at zero. */
const centered = (p: Spot): [number, number] => [(p.soft - 5) / 4, (p.sweet - 5) / 4]

/** A small seeded random number generator (mulberry32), so a start can be repeated. */
function random(seed: number): () => number {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * A starting point. With `helped`, each step's line faces a different way and every report starts out
 * counting against "just right". Without it, everything is random.
 */
export function start(count: number, seed: number, helped = true): Net {
  const r = random(seed)
  const base = r() * 2 * Math.PI
  const lines = Array.from({ length: count }, (_, k) => {
    const a = helped ? base + (k * 2 * Math.PI) / count + (r() - 0.5) * 0.8 : r() * 2 * Math.PI
    return { x: Math.cos(a), y: Math.sin(a), bias: -r() * 0.3 }
  })
  return { steps: lines.map((l) => ({ ...l, weight: helped ? -1 - r() : (r() - 0.5) * 2 })), bias: helped ? 1 : 0 }
}

/** What one step passes on: how far onto its side the spot is, and nothing on the other side. */
export const report = (s: Step, p: Spot): number => {
  const [x, y] = centered(p)
  return Math.max(0, s.x * x + s.y * y + s.bias)
}

/** The last sum. Above zero means "just right". */
export const total = (net: Net, p: Spot): number => net.steps.reduce((z, s) => z + s.weight * report(s, p), net.bias)

export const saysGood = (net: Net, p: Spot): boolean => total(net, p) > 0

export const netMissed = (net: Net) => PEACHES.filter((p) => saysGood(net, p) !== p.good)

const flat = (net: Net) => [...net.steps.flatMap((s) => [s.x, s.y, s.bias, s.weight]), net.bias]
const shape = (d: number[]): Net => ({
  steps: Array.from({ length: (d.length - 1) / 4 }, (_, k) => ({ x: d[4 * k], y: d[4 * k + 1], bias: d[4 * k + 2], weight: d[4 * k + 3] })),
  bias: d[d.length - 1],
})

/** Which way every dial should move to lower the wrongness score (the same kind of score as in lesson 04). */
function slope(net: Net): number[] {
  const g = flat(net).map(() => 0)
  for (const p of PEACHES) {
    const [x, y] = centered(p)
    const d = (1 / (1 + Math.exp(-total(net, p))) - (p.good ? 1 : 0)) / PEACHES.length
    net.steps.forEach((s, k) => {
      const h = report(s, p)
      g[4 * k + 3] += d * h
      if (h === 0) return
      g[4 * k] += d * s.weight * x
      g[4 * k + 1] += d * s.weight * y
      g[4 * k + 2] += d * s.weight
    })
    g[g.length - 1] += d
  }
  return g
}

/**
 * Train from a starting point and return the network at each nudge count in `SAVED`.
 * Each dial's step is scaled by how big its recent slopes were (the "Adam" method).
 */
export function fit(from: Net): Net[] {
  const dials = flat(from)
  const m = dials.map(() => 0)
  const v = dials.map(() => 0)
  const saved = [from]
  for (let it = 1; it <= NUDGES; it++) {
    const g = slope(shape(dials))
    for (let i = 0; i < dials.length; i++) {
      m[i] = 0.9 * m[i] + 0.1 * g[i]
      v[i] = 0.999 * v[i] + 0.001 * g[i] ** 2
      dials[i] -= (RATE * (m[i] / (1 - 0.9 ** it))) / (Math.sqrt(v[i] / (1 - 0.999 ** it)) + 1e-8)
    }
    if (SAVED.includes(it)) saved.push(shape(dials))
  }
  return saved
}
