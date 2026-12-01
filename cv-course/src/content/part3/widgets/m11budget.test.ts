import { describe, expect, it } from 'vitest'
import { estimate } from './m11budget'

const base = { model: 's', res: 640, precision: 'FP16', device: 'jetson', batch: 1, targetFps: 30 } as const

describe('m11 budget', () => {
  it('flops scale with resolution squared', () => {
    expect(estimate({ ...base, res: 1280 }).gflopsFrame).toBeCloseTo(4 * estimate(base).gflopsFrame, 8)
  })
  it('worked example: 28 GFLOPs on 6 effective TFLOPS plus 3 ms', () => {
    const e = estimate(base)
    expect(e.latencyMs).toBeCloseTo(28 / 6 + 3, 6)
    expect(e.weightMB).toBe(22)
    expect(e.meets).toBe(true)
  })
  it('INT8 is faster and smaller than FP32', () => {
    const a = estimate({ ...base, precision: 'FP32' })
    const b = estimate({ ...base, precision: 'INT8' })
    expect(b.latencyMs).toBeLessThan(a.latencyMs)
    expect(b.weightMB).toBeLessThan(a.weightMB)
  })
  it('larger batches raise FPS toward the compute limit', () => {
    expect(estimate({ ...base, batch: 8 }).fps).toBeGreaterThan(estimate(base).fps)
  })
})
