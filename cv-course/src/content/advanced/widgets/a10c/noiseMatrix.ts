export type ScheduleKind = 'full' | 'autoregressive' | 'pyramid' | 'noised-past'

export type Schedule = {
  /** levels[t][m]: noise level (1 = pure noise, 0 = clean) of frame t at network call m. Columns are m = 0..calls. */
  levels: number[][]
  /** number of network calls = number of columns minus one */
  calls: number
  /** frame-denoisings: cells where a frame's noise level goes down */
  frameDenoisings: number
  /** call index at which the first and the last frame become clean */
  firstClean: number
  lastClean: number
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/**
 * Per-frame noise levels over a sampling schedule.
 * T frames, n denoising steps per frame. kappa is the noise kept on finished frames in "noised-past":
 * the clean frame is the output, and a slightly re-noised copy is the context for the next frames.
 */
export function schedule(kind: ScheduleKind, T: number, n: number, kappa = 0.15): Schedule {
  const calls = kind === 'full' ? n : kind === 'pyramid' ? n + T - 1 : T * n
  const levels: number[][] = []
  for (let t = 0; t < T; t++) {
    const row: number[] = []
    for (let m = 0; m <= calls; m++) {
      let k: number
      if (kind === 'full') k = 1 - m / n
      else if (kind === 'pyramid') k = 1 - (m - t) / n
      else {
        const local = m - t * n
        k = 1 - local / n
        if (kind === 'noised-past' && local > n && t < T - 1) k = kappa
      }
      row.push(Math.round(clamp01(k) * 1e6) / 1e6)
    }
    levels.push(row)
  }
  let active = 0
  let first = Infinity
  let last = 0
  for (let t = 0; t < T; t++) {
    for (let m = 0; m < calls; m++) if (levels[t][m + 1] < levels[t][m] - 1e-9) active++
    const c = levels[t].findIndex((v) => v <= 1e-9)
    first = Math.min(first, c)
    last = Math.max(last, c)
  }
  return { levels, calls, frameDenoisings: active, firstClean: first, lastClean: last }
}
