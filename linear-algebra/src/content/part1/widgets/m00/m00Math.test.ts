import { describe, expect, it } from 'vitest'
import { areaFactor, cloud, covariance, layerInfo, mapPoints } from './m00Math'

describe('m00 math', () => {
  it('area factor is |det|', () => {
    expect(areaFactor([1.5, 0.5, 0.5, 1])).toBeCloseTo(1.25, 9)
    expect(areaFactor([1, 1, 0.5, 0.5])).toBeCloseTo(0, 9)
  })
  it('cloud covariance maps to A C A^T', () => {
    const pts = cloud()
    const A: [number, number, number, number] = [1.5, 0.5, 0.5, 1]
    const c0 = covariance(pts)
    const c1 = covariance(mapPoints(A, pts))
    const AC = [A[0] * c0[0] + A[1] * c0[2], A[0] * c0[1] + A[1] * c0[3], A[2] * c0[0] + A[3] * c0[2], A[2] * c0[1] + A[3] * c0[3]]
    const want = [AC[0] * A[0] + AC[1] * A[1], AC[0] * A[2] + AC[1] * A[3], AC[2] * A[0] + AC[3] * A[1], AC[2] * A[2] + AC[3] * A[3]]
    want.forEach((w, i) => expect(c1[i]).toBeCloseTo(w, 9))
  })
  it('layer shapes and the transpose bug', () => {
    const ok = layerInfo(3, 2, 5, false)
    expect(ok.weight).toEqual([2, 3])
    expect(ok.params).toBe(8)
    expect(ok.status).toBe('ok')
    expect(layerInfo(3, 2, 5, true).status).toBe('error')
    expect(layerInfo(4, 4, 5, true).status).toBe('silent')
    expect(layerInfo(150528, 10, 1, false).params).toBe(1505290)
  })
})
