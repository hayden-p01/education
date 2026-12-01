import { describe, expect, it } from 'vitest'
import { ransacIterations } from '../../../components/geom'
import { IMG, PRESETS, corrAt, filterImage, flipKernel, isSeparable, isZeroSum, makeImage } from './m02Kernel'
import { TRUE_CORNERS, cornerError, degenerate4, inlierRatio, makeMatches, productPolys, ransacTrace, shelfProducts, rectifyH } from './m02Homography'
import { homographyDLT } from '../../../components/geom'

describe('kernel playground', () => {
  const img = makeImage()
  it('identity returns the image', () => {
    const out = filterImage(img, PRESETS[0].k)
    expect(out).toEqual(img)
  })
  it('matches a hand computed correlation, and the flip changes an asymmetric kernel', () => {
    const k = [[1, 2, 0], [0, 0, 0], [0, 0, -1]]
    const u = 5
    const v = 7
    const by = img[(v - 1) * IMG + u - 1] * 1 + img[(v - 1) * IMG + u] * 2 - img[(v + 1) * IMG + u + 1]
    expect(corrAt(img, k, u, v)).toBeCloseTo(by, 9)
    expect(filterImage(img, k, true)[v * IMG + u]).not.toBeCloseTo(by, 3)
    expect(flipKernel(flipKernel(k))).toEqual(k)
  })
  it('replicates the border', () => {
    const flat = new Array(IMG * IMG).fill(100)
    const box = PRESETS[1].k
    expect(filterImage(flat, box)[0]).toBeCloseTo(100, 9)
  })
  it('classifies presets', () => {
    expect(isZeroSum(PRESETS[4].k)).toBe(true)
    expect(isZeroSum(PRESETS[2].k)).toBe(false)
    expect(isSeparable(PRESETS[2].k)).toBe(true)
    expect(isSeparable(PRESETS[6].k)).toBe(false)
  })
})

describe('homography lab', () => {
  it('rectifies exactly when the handles sit on the true corners', () => {
    const r = productPolys(shelfProducts(), TRUE_CORNERS)
    expect(r.rmsErr).toBeLessThan(1e-6)
    expect(r.angleErr).toBeLessThan(1e-6)
    expect(productPolys(shelfProducts(), [[62, 24], [252, 88], [302, 172], [14, 230]]).rmsErr).toBeGreaterThan(5)
    expect(rectifyH(TRUE_CORNERS).length).toBe(3)
  })
  it('degenerate samples are detected', () => {
    expect(degenerate4([[0, 0], [10, 0], [20, 0], [5, 50]])).toBe(true)
    expect(degenerate4([[0, 0], [100, 0], [100, 100], [0, 100]])).toBe(false)
  })
  it('ransac trace is deterministic and finds the model at 40% outliers', () => {
    const m = makeMatches(0.4)
    const a = ransacTrace(m, 60, 3)
    const b = ransacTrace(m, 60, 3)
    expect(a[10].sample).toEqual(b[10].sample)
    const last = a[a.length - 1]
    const w = inlierRatio(m)
    expect(last.best.length).toBeGreaterThanOrEqual(Math.round(0.9 * w * m.length))
    const refit = homographyDLT(last.best.map((i) => m[i].src), last.best.map((i) => m[i].dst))
    expect(cornerError(refit)).toBeLessThan(2)
  })
  it('iteration formula', () => {
    expect(ransacIterations(0.99, 0.5, 4)).toBe(72)
  })
})

import { CN, cannyImage, cannySteps } from './m02Canny'
describe('canny steps', () => {
  it('finds edges, NMS thins them, hysteresis keeps weak pixels next to strong ones', () => {
    const s = cannySteps(cannyImage())
    const count = (a: number[]) => a.filter((x) => x > 0).length
    expect(s.smooth.length).toBe(CN * CN)
    expect(count(s.edges)).toBeGreaterThan(40)
    expect(count(s.nms)).toBeLessThan(count(s.mag.filter((m) => m > s.lo)) + 1)
    expect(count(s.edges)).toBeGreaterThanOrEqual(count(s.strong))
    expect(count(s.edges)).toBeLessThanOrEqual(count(s.strong) + count(s.weak))
  })
})
