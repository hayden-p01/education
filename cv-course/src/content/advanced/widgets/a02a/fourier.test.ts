import { describe, expect, it } from 'vitest'
import { N, applyMask, componentOrder, dft2, filterImage, idealMask, idft2, keepFirst, magnitude, phaseMix, plate, priceTag, response1d, rmse, sinusoid } from './fourier'

describe('2D DFT', () => {
  it('inverts exactly', () => {
    const img = priceTag()
    expect(rmse(idft2(dft2(img)), img)).toBeLessThan(1e-12)
  })
  it('a grating has two spikes at (kx, ky) and (-kx, -ky)', () => {
    const mag = magnitude(dft2(sinusoid(3, 2, 0.4)))
    const spikes = Array.from(mag).map((v, i) => [v, i] as const).filter(([v]) => v > 1e-6).map(([, i]) => i)
    expect(spikes.sort((a, b) => a - b)).toEqual([2 * N + 3, (N - 2) * N + (N - 3)].sort((a, b) => a - b))
    expect(mag[2 * N + 3]).toBeCloseTo((N * N) / 2, 8)
  })
  it('Parseval holds', () => {
    const img = plate()
    const e = img.reduce((s, v) => s + v * v, 0)
    const sp = dft2(img)
    const f = Array.from(magnitude(sp)).reduce((s, v) => s + v * v, 0) / (N * N)
    expect(f).toBeCloseTo(e, 8)
  })
})

describe('filtering and building', () => {
  it('low-pass removes a high-frequency grating and keeps a low one', () => {
    const hi = sinusoid(10, 0, 0)
    const lo = sinusoid(2, 0, 0)
    const m = idealMask('low', 5)
    expect(Math.max(...filterImage(hi, m).map(Math.abs))).toBeLessThan(1e-9)
    expect(rmse(filterImage(lo, m), lo)).toBeLessThan(1e-9)
  })
  it('keeping every component reconstructs the image and the error shrinks with K', () => {
    const img = priceTag()
    const sp = dft2(img)
    const order = componentOrder(sp, 'mag')
    const err = (K: number) => rmse(idft2(applyMask(sp, keepFirst(order, K))), img)
    expect(err(order.length)).toBeLessThan(1e-12)
    expect(err(40)).toBeLessThan(err(5))
    // largest-magnitude-first beats lowest-frequency-first at the same K
    const byFreq = componentOrder(sp, 'freq')
    expect(err(20)).toBeLessThan(rmse(idft2(applyMask(sp, keepFirst(byFreq, 20))), img))
  })
  it('phase mix: t = 0 returns A, t = 1 puts the structure of B under the magnitude of A', () => {
    const a = dft2(priceTag())
    const b = dft2(plate())
    expect(rmse(idft2(phaseMix(a, b, 0)), priceTag())).toBeLessThan(1e-9)
    const one = idft2(phaseMix(a, b, 1))
    const corr = (x: Float64Array, y: Float64Array) => {
      const mx = x.reduce((s, v) => s + v, 0) / x.length
      const my = y.reduce((s, v) => s + v, 0) / y.length
      let sxy = 0, sxx = 0, syy = 0
      for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2 }
      return sxy / Math.sqrt(sxx * syy)
    }
    expect(corr(one, plate())).toBeGreaterThan(corr(one, priceTag()))
  })
})

describe('kernel responses', () => {
  it('match the numbers printed in the lesson', () => {
    const box = response1d([0.2, 0.2, 0.2, 0.2, 0.2], 5) // f = 0, 0.1, ..., 0.5
    expect(box[1]).toBeCloseTo(0.647, 3)
    expect(box[3]).toBeCloseTo(0.247, 3)
    expect(box[2]).toBeCloseTo(Math.abs(Math.sin(Math.PI * 5 * 0.2) / (5 * Math.sin(Math.PI * 0.2))), 6)
  })
})
