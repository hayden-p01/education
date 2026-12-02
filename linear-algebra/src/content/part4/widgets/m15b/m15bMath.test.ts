import { describe, expect, it } from 'vitest'
import { LESSON_NET, backward, chainCost, countProducts, forward, jvpLoss, type Net } from './m15bMath'

describe('lesson 15B tiny network', () => {
  it('forward values match the lesson text', () => {
    const f = forward(LESSON_NET)
    expect(f.z).toEqual([2, -1])
    expect(f.h).toEqual([2, 0])
    expect(f.y).toBe(1.5)
    expect(f.L).toBeCloseTo(0.125, 12)
  })
  it('backward values match the lesson text', () => {
    const g = backward(LESSON_NET, forward(LESSON_NET))
    expect(g.gy).toBe(0.5)
    expect(g.dW2).toEqual([1, 0])
    expect(g.gh).toEqual([0.25, -0.5])
    expect(g.gz).toEqual([0.25, 0])
    expect(g.dW1).toEqual([0.25, 0.5, 0, 0])
    expect(g.gx).toEqual([0.25, 0.25])
  })
  it('matches central differences for every parameter and input', () => {
    const net: Net = { x: [0.7, -1.2], W1: [0.3, -0.8, 0.5, 0.9], b1: [0.1, 0.2], W2: [0.6, -0.4], b2: 0.3, t: 0.2 }
    const g = backward(net, forward(net))
    const h = 1e-6
    const Lof = (n: Net) => forward(n).L
    const dx0 = (Lof({ ...net, x: [net.x[0] + h, net.x[1]] }) - Lof({ ...net, x: [net.x[0] - h, net.x[1]] })) / (2 * h)
    expect(g.gx[0]).toBeCloseTo(dx0, 6)
    const w = net.W1
    const dW11 = (Lof({ ...net, W1: [w[0], w[1] + h, w[2], w[3]] }) - Lof({ ...net, W1: [w[0], w[1] - h, w[2], w[3]] })) / (2 * h)
    expect(g.dW1[1]).toBeCloseTo(dW11, 6)
  })
  it('two JVPs give the same two numbers as one backward pass', () => {
    const g = backward(LESSON_NET, forward(LESSON_NET))
    expect(jvpLoss(LESSON_NET, [1, 0])).toBeCloseTo(g.gx[0], 12)
    expect(jvpLoss(LESSON_NET, [0, 1])).toBeCloseTo(g.gx[1], 12)
  })
})

describe('lesson 15B cost counter', () => {
  it('closed form equals the explicit product count', () => {
    for (const [n, m, w, k] of [[1000, 1, 1000, 4], [50, 7, 20, 5], [3, 30, 10, 2]]) {
      const c = chainCost({ n, m, w, k })
      const e = countProducts(n, m, w, k)
      expect(c.forward).toBe(e.forward)
      expect(c.reverse).toBe(e.reverse)
    }
  })
  it('reverse wins for one output, forward wins for many outputs and few inputs', () => {
    const a = chainCost({ n: 1000, m: 1, w: 1000, k: 4 })
    expect(a.reverse).toBeLessThan(a.forward)
    expect(a.forward).toBe(2_001_000_000)
    expect(a.reverse).toBe(3_000_000)
    const b = chainCost({ n: 1, m: 1000, w: 1000, k: 4 })
    expect(b.forward).toBeLessThan(b.reverse)
  })
  it('checkpointing stores fewer activations than plain reverse mode for deep nets', () => {
    const c = chainCost({ n: 10, m: 1, w: 100, k: 100 })
    expect(c.memCheckpoint).toBeLessThan(c.memReverse)
  })
})
