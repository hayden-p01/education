import { describe, expect, it } from 'vitest'
import { det, mul, rotation, diag } from '../../../components/linalg'
import { PHASE, STEPS, factors, phases, sceneAt, stageOf, transformAt, wrapAngle, PRESETS } from './svdStepsMath'

const close = (a: readonly number[], b: readonly number[], e = 1e-9) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 8 - Math.log10(1 / e) + 8))

describe('svdStepsMath', () => {
  it('phases run in order', () => {
    expect(phases(0)).toEqual({ pv: 0, ps: 0, pu: 0 })
    expect(phases(PHASE)).toEqual({ pv: 1, ps: 0, pu: 0 })
    expect(phases(2 * PHASE)).toEqual({ pv: 1, ps: 1, pu: 0 })
    expect(phases(STEPS)).toEqual({ pv: 1, ps: 1, pu: 1 })
  })
  it('stages', () => {
    expect([0, 1, 16, 17, 32, 33, 48].map(stageOf)).toEqual([0, 1, 1, 2, 2, 3, 3])
  })
  it('wrapAngle', () => {
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI)
    expect(wrapAngle(-Math.PI)).toBeCloseTo(Math.PI)
  })
  it.each(PRESETS)('final frame equals A and stages match factors: $id', ({ m }) => {
    const f = factors(m)
    close(transformAt(f, 0), [1, 0, 0, 1])
    close(transformAt(f, PHASE), rotation(f.theta))
    close(transformAt(f, 2 * PHASE), mul(diag(f.s1, f.s2signed), rotation(f.theta)))
    close(transformAt(f, STEPS), m)
    expect(Math.sign(det(m)) === Math.sign(f.s2signed) || Math.abs(det(m)) < 1e-9).toBe(true)
  })
  it('ghost matches the final circle and arrows end at sigma u', () => {
    const m = PRESETS[0].m
    const f = factors(m)
    const s = sceneAt(m, f, STEPS)
    s.circle.forEach((p, i) => close(p, s.ghost[i]))
    expect(Math.hypot(...s.v1)).toBeCloseTo(f.s1)
    expect(Math.hypot(...s.v2)).toBeCloseTo(f.s2)
  })
  it('after Vt the right singular vectors lie on the axes', () => {
    const f = factors(PRESETS[0].m)
    const s = sceneAt(PRESETS[0].m, f, PHASE)
    close(s.v1, [1, 0])
    close(s.v2, [0, 1])
  })
})
