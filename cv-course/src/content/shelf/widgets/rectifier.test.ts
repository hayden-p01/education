import { describe, expect, it } from 'vitest'
import { applyH, inv3, matMul } from '../../../components/geom'
import { imageCorners, makeProducts, mmToImage, rectify, truthHomography } from './rectifier'

describe('rectifier', () => {
  const Himg = mmToImage(truthHomography())
  const products = makeProducts()
  it('keeps the bay inside the image', () => {
    for (const [u, v] of imageCorners(Himg)) {
      expect(u).toBeGreaterThan(0)
      expect(u).toBeLessThan(640)
      expect(v).toBeGreaterThan(0)
      expect(v).toBeLessThan(300)
    }
  })
  it('exact corners give zero wrong assignments and H = inverse of the planar pose up to scale', () => {
    const res = rectify(imageCorners(Himg), Himg, products)
    expect(res.wrong).toBe(0)
    const P = matMul(res.H, Himg)
    const s = P[0][0]
    expect(P[1][1] / s).toBeCloseTo(1, 4)
    expect(P[0][1] / s).toBeCloseTo(0, 4)
    const back = applyH(inv3(Himg), [320, 150])
    expect(back[0]).toBeGreaterThan(0)
  })
  it('a large corner error breaks slots', () => {
    const c = imageCorners(Himg)
    c[1] = [c[1][0] + 30, c[1][1] + 15]
    expect(rectify(c, Himg, products).wrong).toBeGreaterThan(0)
  })
})
