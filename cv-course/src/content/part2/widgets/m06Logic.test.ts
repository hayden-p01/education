import { describe, expect, it } from 'vitest'
import { GH, GW, grow, makeScene, maskArea, maskIoU, targetInstance } from './m06Logic'

const s = makeScene()
describe('m06 prompt-to-mask stand-in', () => {
  it('has all four instances', () => {
    const seen = new Set(s.inst)
    expect([...seen].sort()).toEqual([0, 1, 2, 3])
    expect(s.inst.length).toBe(GW * GH)
  })
  it('one positive point on apple A leaks into apple B, a negative point on B fixes it', () => {
    const leak = grow(s, [{ u: 14, v: 18, pos: true }], 0.12)
    const tgt = targetInstance(s, [{ u: 14, v: 18, pos: true }])
    expect(tgt).toBe(2)
    const a = maskIoU(s, leak, leak.maxLayer, tgt)
    const fixed = grow(s, [{ u: 14, v: 18, pos: true }, { u: 32, v: 17, pos: false }], 0.12)
    const b = maskIoU(s, fixed, fixed.maxLayer, tgt)
    expect(a.iou).toBeLessThan(0.7)
    expect(b.iou).toBeGreaterThan(0.85)
  })
  it('plate needs a larger tolerance than the apple', () => {
    const g = grow(s, [{ u: 5 + 6, v: 25, pos: true }], 0.08)
    expect(s.inst[25 * GW + 11]).toBe(1)
    expect(maskArea(g, g.maxLayer)).toBeGreaterThan(200)
  })
  it('frontier grows monotonically', () => {
    const g = grow(s, [{ u: 14, v: 18, pos: true }], 0.12)
    expect(maskArea(g, 1)).toBeGreaterThanOrEqual(maskArea(g, 0))
    expect(maskArea(g, g.maxLayer)).toBeGreaterThan(maskArea(g, 3))
  })
})
