import { describe, expect, it } from 'vitest'
import { applyT, globalMax, KERNEL, layer, makeInput, maxAbsDiff, rot90, shift, transformOutput, type Transform } from './equivariance'

const x = makeInput()
const diff = (l: Parameters<typeof layer>[0], t: Transform) => maxAbsDiff(layer(l, applyT(x, t)), transformOutput(l, layer(l, x), t))

describe('equivariance math', () => {
  it('rot90 four times is the identity and shift wraps', () => {
    expect(rot90(x, 4)).toEqual(x)
    expect(shift(shift(x, 5), -5)).toEqual(x)
    expect(KERNEL).not.toEqual(rot90(KERNEL, 1))
  })
  it('plain conv is equivariant to translation but not to a 90 degree rotation', () => {
    for (const s of [-4, -1, 3]) expect(diff('plain', { kind: 'shift', s })).toBeLessThan(1e-12)
    expect(diff('plain', { kind: 'rot', q: 1 })).toBeGreaterThan(0.5)
  })
  it('C4 lifting is equivariant to rotation once channels shift cyclically', () => {
    for (const q of [1, 2, 3]) expect(diff('lift', { kind: 'rot', q })).toBeLessThan(1e-12)
    const t: Transform = { kind: 'rot', q: 1 }
    const noShift = layer('lift', x).map((m) => applyT(m, t))
    expect(maxAbsDiff(layer('lift', applyT(x, t)), noShift)).toBeGreaterThan(0.5)
  })
  it('max over orientations rotates with the input and its global max is invariant', () => {
    for (const q of [1, 2, 3]) {
      const t: Transform = { kind: 'rot', q }
      expect(diff('liftmax', t)).toBeLessThan(1e-12)
      expect(globalMax(layer('liftmax', applyT(x, t)))).toBeCloseTo(globalMax(layer('liftmax', x)), 12)
    }
  })
})
