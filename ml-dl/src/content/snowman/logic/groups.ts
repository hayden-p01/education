// Lesson 07, second play: a tiny live model, a dividing line fitted to made-up clips. Each clip is two
// measurements. The people and every number are invented to illustrate one thing that can happen.
// groups.test.ts checks every claim the lesson makes.

export type Clip = {
  /** how fast the body drops, 0 to 10 */
  speed: number
  /** how low the body ends up, 0 to 10 */
  low: number
  fall: boolean
  frame: boolean
}

function random(seed: number): () => number {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const APART = 0.4
const r = random(7)

/** `count` clips scattered inside an oval, far enough apart that no two marks hide each other. */
function cloud(count: number, fall: boolean, frame: boolean, [speed, low, rx, ry]: number[]): Clip[] {
  const out: Clip[] = []
  while (out.length < count) {
    const a = r() * 2 - 1
    const b = r() * 2 - 1
    const clip = { speed: +(speed + a * rx).toFixed(1), low: +(low + b * ry).toFixed(1), fall, frame }
    if (a * a + b * b <= 1 && out.every((o) => Math.hypot(o.speed - clip.speed, o.low - clip.low) >= APART)) out.push(clip)
  }
  return out
}

/** `others` people without a walking frame: fast drops are falls; sitting and lying down are slow. */
function others(falls: number, calm: number): Clip[] {
  const sitting = Math.round(calm * 0.65)
  return [...cloud(falls, true, false, [7.4, 7.6, 1.8, 1.8]), ...cloud(sitting, false, false, [2.6, 3.4, 1.8, 2.2]), ...cloud(calm - sitting, false, false, [2.2, 8.2, 1.4, 1.3])]
}

/** People who use a walking frame: in this invented example, their falls are slower, more of a slide down. */
function frame(falls: number, calm: number): Clip[] {
  return [...cloud(falls, true, true, [3.6, 8.3, 1.1, 1.1]), ...cloud(calm, false, true, [2.0, 3.6, 1.2, 2.0])]
}

const practiceOthers = others(14, 26)
const practiceFrame = frame(7, 9)

/** The practice clips of the first model: nobody in them uses a walking frame. */
export const PRACTICE: Clip[] = practiceOthers
/** The added examples. */
export const ADDED: Clip[] = practiceFrame
/** Clips that neither model practices on. */
export const TEST: Clip[] = [...others(10, 30), ...frame(5, 10)]

/** The three dials of the dividing line. */
export type Dials = { speed: number; low: number; start: number }

const score = (d: Dials, c: Clip) => (d.speed * (c.speed - 5)) / 5 + (d.low * (c.low - 5)) / 5 + d.start

export const alarms = (d: Dials, c: Clip): boolean => score(d, c) > 0

/** Gradient descent on the lesson 04 kind of wrongness score, with a small pull that keeps the dials modest. */
export function fit(clips: Clip[]): Dials {
  const d = { speed: 0, low: 0, start: 0 }
  for (let i = 0; i < 3000; i++) {
    let [gs, gl, g0] = [0, 0, 0]
    for (const c of clips) {
      const e = (1 / (1 + Math.exp(-score(d, c))) - (c.fall ? 1 : 0)) / clips.length
      gs += (e * (c.speed - 5)) / 5
      gl += (e * (c.low - 5)) / 5
      g0 += e
    }
    d.speed -= gs + 0.004 * d.speed
    d.low -= gl + 0.004 * d.low
    d.start -= g0
  }
  return d
}

export type Split = { falls: number; caught: number; calm: number; falseAlarms: number; right: number; clips: number }

export function split(d: Dials, clips: Clip[] = TEST): Split {
  const falls = clips.filter((c) => c.fall)
  const caught = falls.filter((c) => alarms(d, c)).length
  const calm = clips.length - falls.length
  const falseAlarms = clips.filter((c) => !c.fall && alarms(d, c)).length
  return { falls: falls.length, caught, calm, falseAlarms, right: caught + calm - falseAlarms, clips: clips.length }
}

/** Where the line crosses the chart, as two points (speed, low); it is clipped by the chart. */
export function line(d: Dials): [[number, number], [number, number]] {
  // speed × a + low × b + c = 0 in chart measurements
  const [a, b] = [d.speed / 5, d.low / 5]
  const c = d.start - 5 * a - 5 * b
  if (Math.abs(b) >= Math.abs(a)) return [[-5, -(c - 5 * a) / b], [15, -(c + 15 * a) / b]]
  return [[-(c - 5 * b) / a, -5], [-(c + 15 * b) / a, 15]]
}
