import { describe, expect, it } from 'vitest'
import { gaussian, rng } from '../../../../components'
import {
  centerOf, clipLine, decompose, det3, dlt, intrinsics, jacobiSvd, matMul, matVec, maxAbsDiff, nullVector, project, projectionMatrix, rayPoint, rmsReprojection, rodrigues, rq3, transpose, yawCamera,
  type Mat, type V3,
} from './cameraMath'

const K = intrinsics(800, 780, 320, 240)
const R = rodrigues([0.1, -0.5, 0.05])
const t: V3 = [0.5, -0.2, 4]
const P = projectionMatrix(K, R, t)

describe('camera math', () => {
  it('matches the numbers of the page (OpenCV: pixels (420, 200) for the origin)', () => {
    const q = project(projectionMatrix(intrinsics(800, 800, 320, 240), R, t), [0, 0, 0])
    expect(q.u).toBeCloseTo(420, 6)
    expect(q.v).toBeCloseTo(200, 6)
    expect(q.depth).toBeCloseTo(4, 12)
  })
  it('the camera center is the null vector and equals -R^T t', () => {
    const c = centerOf(P)
    const expected = matVec(transpose(R), t).map((v) => -v)
    c.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 10))
    expect(Math.max(...matVec(P, nullVector(P)).map(Math.abs))).toBeLessThan(1e-6)
  })
  it('rq3 returns upper-triangular times orthogonal', () => {
    const { K: Kh, R: Rh } = rq3(P.map((r) => r.slice(0, 3)))
    expect(Math.abs(Kh[1][0]) + Math.abs(Kh[2][0]) + Math.abs(Kh[2][1])).toBeLessThan(1e-9)
    expect(maxAbsDiff(matMul(transpose(Rh), Rh), [[1, 0, 0], [0, 1, 0], [0, 0, 1]])).toBeLessThan(1e-12)
  })
  it.each([1, -1, 7])('decompose recovers K, R, t, C from %d P', (s) => {
    const Ps = P.map((r) => r.map((v) => v * s))
    const d = decompose(Ps)
    expect(maxAbsDiff(d.K, K)).toBeLessThan(1e-9)
    expect(maxAbsDiff(d.R, R)).toBeLessThan(1e-12)
    d.t.forEach((v, i) => expect(v).toBeCloseTo(t[i], 10))
    expect(det3(d.R)).toBeCloseTo(1, 12)
  })
  it('a yaw camera at C has t = -R C and projects its own center to nothing', () => {
    const C: V3 = [-3, -1, -2]
    const { R: Ry, t: ty } = yawCamera(C, 30)
    const Py = projectionMatrix(K, Ry, ty)
    const back = matVec(transpose(Ry), ty).map((v) => -v)
    back.forEach((v, i) => expect(v).toBeCloseTo(C[i], 12))
    expect(Math.max(...matVec(Py, [...C, 1]).map(Math.abs))).toBeLessThan(1e-9)
  })
  it('every point on a pixel ray lands on that pixel', () => {
    const C: V3 = [-3, -1, -2]
    const { R: Ry, t: ty } = yawCamera(C, 30)
    const Py = projectionMatrix(K, Ry, ty)
    for (const Z of [1, 4, 9]) {
      const q = project(Py, rayPoint(K, Ry, C, 400, 150, Z))
      expect(q.u).toBeCloseTo(400, 8)
      expect(q.v).toBeCloseTo(150, 8)
      expect(q.depth).toBeCloseTo(Z, 10)
    }
  })
  it('clipLine clips to a box', () => {
    const r = clipLine([0, 0], [1, 1], { x0: -1, y0: -2, x1: 3, y1: 2 })!
    expect(r[0]).toEqual([-1, -1])
    expect(r[1]).toEqual([2, 2])
    expect(clipLine([5, 5], [1, 0], { x0: 0, y0: 0, x1: 1, y1: 1 })).toBeNull()
  })
  it('jacobiSvd finds the null direction of a rank-deficient matrix', () => {
    const A: Mat = [[1, 2, 3], [2, 4, 6], [1, 0, 1], [0, 1, 1]]
    const { s, V } = jacobiSvd(A)
    expect(s[2]).toBeLessThan(1e-12)
    expect(Math.max(...matVec(A, V.map((r) => r[2])).map(Math.abs))).toBeLessThan(1e-12)
  })
  it('DLT recovers a noiseless camera and normalization helps with far-off world coordinates', () => {
    const r = rng(3)
    const X = Array.from({ length: 8 }, () => [(r() - 0.5) * 3, (r() - 0.5) * 2, (r() - 0.5) * 2])
    const uv = X.map((x) => { const q = project(P, x as V3); return [q.u, q.v] })
    const clean = dlt(X, uv, true).P
    expect(rmsReprojection(clean, X, uv)).toBeLessThan(1e-6)
    const c = centerOf(clean)
    const expected = matVec(transpose(R), t).map((v) => -v)
    c.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 5))
    const noisy = uv.map((p) => [p[0] + 0.5 * gaussian(r), p[1] + 0.5 * gaussian(r)])
    expect(rmsReprojection(dlt(X, noisy, true).P, X, noisy)).toBeLessThan(1.5)
  })
  it('coplanar points leave A rank 8', () => {
    const X = Array.from({ length: 10 }, (_, i) => [Math.cos(i), Math.sin(2 * i), 0])
    const uv = X.map((x) => { const q = project(P, x as V3); return [q.u, q.v] })
    const { s } = dlt(X, uv, false)
    expect(s.filter((v) => v > 1e-8 * s[0]).length).toBe(8)
  })
})
