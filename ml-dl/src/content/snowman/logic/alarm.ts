// Lesson 07, first play: 1,000 invented video clips, each already given a fall score from 0 to 100.
// Nothing is fitted here: the scores are made up. alarm.test.ts checks every claim the lesson makes.

/** The scores of the 10 clips that show a fall. */
export const FALLS = [22, 38, 47, 55, 63, 71, 78, 84, 90, 95]

export const BIN = 5
/** Clips with no fall, counted by score: the first number is how many score 0 to 4, the next 5 to 9, and so on. */
export const NO_FALL = [250, 210, 160, 120, 85, 60, 40, 26, 16, 10, 6, 3, 2, 1, 1, 0, 0, 0, 0, 0]

export const CLIPS = FALLS.length + NO_FALL.reduce((a, b) => a + b, 0)

/** The cut-off moves in steps of one bin. At 100 the alarm never sounds. */
export const CUT = { min: 0, max: 100, step: BIN }

export type Tally = { caught: number; missed: number; falseAlarms: number; right: number }

/** The alarm sounds for a clip whose score is at or above the cut-off. */
export function tally(cut: number): Tally {
  const caught = FALLS.filter((s) => s >= cut).length
  const falseAlarms = NO_FALL.reduce((n, count, i) => (i * BIN >= cut ? n + count : n), 0)
  const missed = FALLS.length - caught
  return { caught, missed, falseAlarms, right: CLIPS - missed - falseAlarms }
}

/** How bad one missed fall is, counted in false alarms. People choose this; the model knows nothing about it. */
export const COSTS = [1, 20, 200] as const

export const cost = (cut: number, miss: number): number => {
  const t = tally(cut)
  return t.missed * miss + t.falseAlarms
}

/** The cut-off with the lowest cost. On a tie, the lower one, which misses no more falls. */
export function cheapest(miss: number): number {
  let best = CUT.min
  for (let c = CUT.min; c <= CUT.max; c += CUT.step) if (cost(c, miss) < cost(best, miss)) best = c
  return best
}
