import { describe, expect, it } from 'vitest'
import { schedule } from './noiseMatrix'

describe('noise-level schedules', () => {
  it('full-sequence: every frame shares one level at every call, n calls total', () => {
    const s = schedule('full', 6, 4)
    expect(s.calls).toBe(4)
    for (let m = 0; m <= 4; m++) expect(new Set(s.levels.map((r) => r[m])).size).toBe(1)
    expect(s.firstClean).toBe(4)
    expect(s.lastClean).toBe(4)
  })
  it('autoregressive: T n calls, frame t is clean at call (t+1) n and later frames stay pure noise', () => {
    const s = schedule('autoregressive', 6, 4)
    expect(s.calls).toBe(24)
    expect(s.lastClean).toBe(24)
    expect(s.firstClean).toBe(4)
    expect(s.levels[5][0]).toBe(1)
    expect(s.levels[0][24]).toBe(0)
  })
  it('pyramid: n + T - 1 calls and each frame lags the previous by one call', () => {
    const s = schedule('pyramid', 6, 4)
    expect(s.calls).toBe(9)
    expect(s.firstClean).toBe(4)
    expect(s.lastClean).toBe(9)
    for (let m = 0; m <= 9; m++) for (let t = 1; t < 6; t++) expect(s.levels[t][m]).toBeGreaterThanOrEqual(s.levels[t - 1][m])
  })
  it('all schedules denoise T n frame-steps', () => {
    for (const k of ['full', 'autoregressive', 'pyramid', 'noised-past'] as const) expect(schedule(k, 5, 3).frameDenoisings).toBe(15)
  })
  it('noised-past keeps finished frames at kappa while later frames are denoised', () => {
    const s = schedule('noised-past', 4, 4, 0.2)
    expect(s.levels[0][12]).toBe(0.2)
    expect(s.levels[3][16]).toBe(0)
  })
})
