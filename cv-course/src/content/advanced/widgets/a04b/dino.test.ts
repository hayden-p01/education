import { describe, expect, it } from 'vitest'
import { CLUSTERS, TOTAL_STEPS, runDino, verdict } from './dino'

const base = { center: true, sharpen: true, stopGrad: true, momentum: 0.99 }
const last = (cfg: typeof base) => {
  const fr = runDino(cfg)
  return fr[fr.length - 1]
}

describe('toy self-distillation', () => {
  it('records frames at every 10 steps', () => {
    expect(runDino(base).length).toBe(TOTAL_STEPS / 10 + 1)
  })
  it('centering plus sharpening is healthy: confident targets, all clusters used', () => {
    const f = last(base)
    expect(f.perSample).toBeLessThan(0.3)
    expect(f.marginal).toBeGreaterThan(0.9 * Math.log(CLUSTERS))
    expect(verdict(f)).toBe('healthy')
  })
  it('no centering collapses to a constant output', () => {
    const f = last({ ...base, center: false })
    expect(f.marginal).toBeLessThan(0.1)
    expect(verdict(f)).toBe('constant collapse')
  })
  it('no sharpening leaves near-uniform targets', () => {
    const f = last({ ...base, sharpen: false })
    expect(f.perSample).toBeGreaterThan(1.2)
    expect(verdict(f)).toBe('near-uniform collapse')
  })
  it('with centering and sharpening this tiny model also trains without the stop-gradient', () => {
    const f = last({ ...base, stopGrad: false })
    expect(f.perSample).toBeLessThan(0.3)
  })
  it('a slower teacher (higher momentum) lags the student early in training', () => {
    const fast = runDino({ ...base, momentum: 0.9 })[10]
    const slow = runDino({ ...base, momentum: 0.999 })[10]
    expect(slow.marginal).not.toBeCloseTo(fast.marginal, 2)
  })
  it('is deterministic', () => {
    expect(runDino(base)[20].marginal).toBe(runDino(base)[20].marginal)
  })
})
