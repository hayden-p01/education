import { describe, expect, it } from 'vitest'
import { SCENARIOS, alignTable, traceback } from './align'

describe('alignment', () => {
  it('finds swap, extra, missing', () => {
    const s = SCENARIOS[0]
    const D = alignTable(s.obs, s.plan)
    expect(D[s.obs.length][s.plan.length]).toBe(3)
    const ops = traceback(D, s.obs, s.plan).map((x) => x.op)
    expect(ops.filter((o) => o === 'swap').length).toBe(1)
    expect(ops.filter((o) => o === 'extra').length).toBe(1)
    expect(ops.filter((o) => o === 'missing').length).toBe(1)
  })
  it('one missing item does not shift the rest', () => {
    const s = SCENARIOS[1]
    const ops = traceback(alignTable(s.obs, s.plan), s.obs, s.plan).map((x) => x.op)
    expect(ops.filter((o) => o === 'missing').length).toBe(1)
    expect(ops.filter((o) => o === 'match').length).toBe(7)
  })
  it('substitution', () => {
    const s = SCENARIOS[2]
    const ops = traceback(alignTable(s.obs, s.plan), s.obs, s.plan).map((x) => x.op)
    expect(ops).toContain('sub')
  })
})
