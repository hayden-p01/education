import { describe, expect, it } from 'vitest'
import { dependencyIntervals, receptiveRows } from './m04rf'

describe('receptive field recursion', () => {
  it('matches the module question: 3x3 convs with strides 1, 2, 1', () => {
    const rows = receptiveRows([{ k: 3, s: 1, d: 1 }, { k: 3, s: 2, d: 1 }, { k: 3, s: 1, d: 1 }], 65)
    expect(rows.map((r) => r.r)).toEqual([1, 3, 5, 9])
    expect(rows.map((r) => r.j)).toEqual([1, 1, 2, 2])
  })
  it('dilation on the last layer gives 13', () => {
    const rows = receptiveRows([{ k: 3, s: 1, d: 1 }, { k: 3, s: 2, d: 1 }, { k: 3, s: 1, d: 2 }], 65)
    expect(rows[3].r).toBe(13)
  })
  it('unclipped dependency interval has exactly r cells', () => {
    const layers = [{ k: 3, s: 1, d: 1 }, { k: 5, s: 2, d: 1 }, { k: 3, s: 2, d: 2 }, { k: 3, s: 1, d: 4 }]
    const rows = receptiveRows(layers, 129)
    const iv = dependencyIntervals(layers, rows, 10, false)
    expect(iv[0][1] - iv[0][0] + 1).toBe(rows[4].r)
  })
  it('clipping stays inside the strip', () => {
    const layers = [{ k: 7, s: 2, d: 1 }, { k: 7, s: 2, d: 1 }]
    const rows = receptiveRows(layers, 65)
    const iv = dependencyIntervals(layers, rows, 0, true)
    expect(iv[0][0]).toBe(0)
    expect(iv[0][1]).toBeLessThan(65)
  })
  it('unit centers line up: interval center equals start + u j', () => {
    const layers = [{ k: 3, s: 2, d: 1 }, { k: 3, s: 2, d: 1 }]
    const rows = receptiveRows(layers, 65)
    const iv = dependencyIntervals(layers, rows, 5, false)
    expect((iv[0][0] + iv[0][1]) / 2).toBeCloseTo(rows[2].start + 5 * rows[2].j)
  })
})
