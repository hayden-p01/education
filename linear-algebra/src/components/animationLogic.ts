/**
 * Pure logic of the shared animation contract. `total` is the index of the last frame,
 * so frames are 0..total inclusive. Kept free of React so it is easy to test.
 */

export const clampFrame = (t: number, total: number): number => Math.max(0, Math.min(t, total))

/** Step forward. At the last frame, wrap to 0 (matches the source pages). */
export const stepForward = (t: number, total: number): number => (t >= total ? 0 : t + 1)

/** Step back, never below 0. */
export const stepBack = (t: number): number => Math.max(0, t - 1)

/** Advance one timer tick while playing. Holds on the last frame for `hold` extra ticks, then loops to 0. */
export const nextTick = (t: number, total: number, hold: number): number => (t + 1 > total + hold ? 0 : t + 1)

/** Where playback starts when Play is pressed: restart if already at the end. */
export const playStart = (t: number, total: number): number => (t >= total ? 0 : t)

/** Initial frame: "end" shows the finished picture (good for reduced motion and print). */
export const initialFrame = (initial: number | 'end' | undefined, total: number): number =>
  initial === undefined || initial === 'end' ? total : clampFrame(initial, total)
