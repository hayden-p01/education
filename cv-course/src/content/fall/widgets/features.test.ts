import { describe, expect, it } from 'vitest'
import { analyse, ruleFires, OneEuro } from './features'
import { makeSequence } from './pose'

const std = (a: number[]) => {
  const m = a.reduce((s, v) => s + v, 0) / a.length
  return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length)
}

describe('pose sequences', () => {
  const fall = makeSequence('fall')
  const sit = makeSequence('sitlie')
  it('has 81 frames at 20 fps with missing keypoints', () => {
    expect(fall.frames.length).toBe(81)
    expect(fall.frames.flatMap((f) => f.c).filter((c) => c === 0).length).toBeGreaterThan(10)
  })
  it('is deterministic', () => {
    expect(makeSequence('fall').frames[30].x[5]).toBe(fall.frames[30].x[5])
  })
  it('fall ends low and horizontal, sofa stays high but horizontal', () => {
    const a = analyse(fall, 'oneeuro')
    const b = analyse(sit, 'oneeuro')
    expect(a.feat.hipH[80]).toBeLessThan(0.2)
    expect(a.feat.torso[80]).toBeGreaterThan(75)
    expect(b.feat.hipH[80]).toBeGreaterThan(0.25)
    expect(b.feat.torso[80]).toBeGreaterThan(70)
  })
  it('the rule fires on the fall and not on the sofa (smoothed)', () => {
    const a = analyse(fall, 'oneeuro')
    const b = analyse(sit, 'oneeuro')
    const at = ruleFires(a.feat, 20)
    expect(at).toBeGreaterThan(40)
    expect(at).toBeLessThan(60)
    expect(ruleFires(b.feat, 20)).toBe(-1)
  })
  it('One Euro cuts velocity jitter on the still segment', () => {
    const raw = analyse(fall, 'none').feat.hipV.slice(62, 80)
    const oe = analyse(fall, 'oneeuro').feat.hipV.slice(62, 80)
    expect(std(oe)).toBeLessThan(std(raw) * 0.6)
  })
  it('One Euro lags less than EMA at the fall peak', () => {
    const peak = (v: number[]) => Math.min(...v)
    const none = peak(analyse(fall, 'none').feat.hipV)
    const oe = peak(analyse(fall, 'oneeuro').feat.hipV)
    const ema = peak(analyse(fall, 'ema').feat.hipV)
    expect(Math.abs(oe - none)).toBeLessThan(Math.abs(ema - none) + 1e-9)
  })
  it('OneEuro passes a constant unchanged', () => {
    const f = new OneEuro(20)
    for (let i = 0; i < 10; i++) expect(f.next(3)).toBeCloseTo(3)
  })
})
