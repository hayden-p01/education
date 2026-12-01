import { describe, expect, it } from 'vitest'
import {
  applyH, backproject, cameraCenter, det3, distortNormalized, dot, epiline, epipoles, fundamental, gaussian, hungarian, homographyDLT,
  homographyFromPlanarPose, inv3, iou, lookAt, makeK, matMul, matVec, norm, planeHomography, project, projectionMatrix, ransac, ransacIterations,
  rng, rodrigues, rotX, rotYPR, rotZ, symEig, transpose, triangulateDLT, undistortNormalized, type Mat3, type Vec2, type Vec3,
} from './geom'

const close = (a: number[], b: number[], tol = 1e-6) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], -Math.log10(tol)))
const K = makeK(800, 790, 320, 240)

describe('geom basics', () => {
  it('inverts and multiplies', () => {
    const R = rotYPR(0.3, -0.2, 0.5)
    const I = matMul(R, inv3(R))
    I.forEach((row, i) => close(row, [0, 1, 2].map((j) => (i === j ? 1 : 0))))
    close(matVec(K, [1, 2, 3]), [800 + 3 * 320, 1580 + 720, 3])
  })
  it('rotYPR is a rotation, rodrigues matches rotZ', () => {
    const R = rotYPR(0.7, 0.4, -1.1)
    matMul(transpose(R), R).forEach((row, i) => close(row, [0, 1, 2].map((j) => (i === j ? 1 : 0))))
    expect(det3(R)).toBeCloseTo(1, 10)
    matMul(rotZ(0.4), rotX(0)).forEach((row, i) => close(row, rodrigues([0, 0, 0.4])[i]))
  })
  it('symEig finds the smallest eigenvector', () => {
    const { values, vectors } = symEig([[2, 1, 0], [1, 2, 0], [0, 0, 5]])
    close(values, [1, 3, 5])
    expect(Math.abs(dot(vectors[0], [1, -1, 0]) / Math.SQRT2)).toBeCloseTo(1, 8)
  })
})

describe('camera', () => {
  const R = rotYPR(0.2, -0.1, 0.05)
  const t = [0.1, -0.2, 3]
  it('back-projects a projected point to itself', () => {
    const Xw: Vec3 = [0.4, -0.3, 1.2]
    const p = project(K, R, t, Xw)
    const Xc = backproject(K, p.u, p.v, p.z)
    const Xc0 = matVec(R, Xw).map((x, i) => x + t[i])
    close(Xc, Xc0)
  })
  it('lookAt sends the target to the principal point, center recovered', () => {
    const C: Vec3 = [2, -3, 1.5]
    const T: Vec3 = [0.5, 0.2, 0.3]
    const { R: R2, t: t2 } = lookAt(C, T)
    const p = project(K, R2, t2, T)
    expect(p.u).toBeCloseTo(320, 6)
    expect(p.v).toBeCloseTo(240, 6)
    expect(p.z).toBeGreaterThan(0)
    close(cameraCenter(R2, t2), C)
    expect(det3(R2)).toBeCloseTo(1, 10)
    // world up (+Z) appears up in the image (smaller v)
    expect(project(K, R2, t2, [T[0], T[1], T[2] + 0.5]).v).toBeLessThan(240)
  })
  it('barrel distortion pulls points in and undistort inverts it', () => {
    const d = { k1: -0.3, k2: 0.05, p1: 0.001, p2: -0.002 }
    const [xd, yd] = distortNormalized(0.5, 0.4, d)
    expect(Math.hypot(xd, yd)).toBeLessThan(Math.hypot(0.5, 0.4))
    close(undistortNormalized(xd, yd, d), [0.5, 0.4], 1e-6)
  })
})

describe('two views', () => {
  const K2 = makeK(700, 700, 300, 250)
  const R = rotYPR(0.15, 0.05, -0.04)
  const t = [-0.5, 0.05, 0.1]
  const r = rng(7)
  const pts: Vec3[] = Array.from({ length: 12 }, () => [r() * 2 - 1, r() * 2 - 1, 3 + r() * 3])
  const F = fundamental(K, K2, R, t)
  const P1 = projectionMatrix(K, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0, 0, 0])
  const P2 = projectionMatrix(K2, R, t)
  it('satisfies x2^T F x1 = 0 and the epiline passes through x2', () => {
    for (const X of pts) {
      const a = project(K, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0, 0, 0], X)
      const b = project(K2, R, t, X)
      expect(dot([b.u, b.v, 1], matVec(F, [a.u, a.v, 1])) / norm(matVec(F, [a.u, a.v, 1]))).toBeCloseTo(0, 6)
      const l = epiline(F, [a.u, a.v])
      expect(Math.hypot(l[0], l[1])).toBeCloseTo(1, 10)
      expect(l[0] * b.u + l[1] * b.v + l[2]).toBeCloseTo(0, 6)
    }
  })
  it('triangulates and finds epipoles', () => {
    for (const X of pts) {
      const a = project(K, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0, 0, 0], X)
      const b = project(K2, R, t, X)
      close(triangulateDLT(P1, P2, [a.u, a.v], [b.u, b.v]), X, 1e-5)
    }
    const { e1, e2 } = epipoles(F)
    expect(norm(matVec(F, e1))).toBeLessThan(1e-8)
    expect(norm(matVec(transpose(F), e2))).toBeLessThan(1e-8)
  })
})

describe('homography', () => {
  const H0: Mat3 = [[1.1, 0.1, 20], [-0.05, 0.9, 10], [1e-4, 2e-4, 1]]
  const src = (n: number, seed: number): Vec2[] => {
    const r = rng(seed)
    return Array.from({ length: n }, () => [r() * 640, r() * 480])
  }
  it('recovers H from 4 exact points', () => {
    const s = src(4, 1)
    const H = homographyDLT(s, s.map((p) => applyH(H0, p)))
    H.forEach((row, i) => close(row, H0[i], 1e-6))
  })
  it('recovers H from 10 noisy points within tolerance', () => {
    const r = rng(3)
    const s = src(10, 2)
    const d = s.map((p) => applyH(H0, p)).map((p) => [p[0] + 0.3 * gaussian(r), p[1] + 0.3 * gaussian(r)] as Vec2)
    const H = homographyDLT(s, d)
    for (const p of s) {
      const a = applyH(H, p)
      const b = applyH(H0, p)
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(1.5)
    }
  })
  it('planeHomography maps projections of plane points', () => {
    const K2 = makeK(700, 700, 300, 250)
    const R = rotYPR(0.2, 0.1, 0)
    const t = [-0.4, 0.1, 0.05]
    const n = [0, 0, 1]
    const d = 4 // plane Z1 = 4
    const H = planeHomography(K, K2, R, t, n, d)
    for (const [x, y] of [[0.3, 0.2], [-1, 0.5], [1.2, -0.7]]) {
      const X1: Vec3 = [x, y, 4]
      const a = project(K, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0, 0, 0], X1)
      const b = project(K2, R, t, X1)
      close(applyH(H, [a.u, a.v]), [b.u, b.v], 1e-6)
    }
  })
  it('homographyFromPlanarPose agrees with project for Zw = 0', () => {
    const R = rotYPR(0.3, -0.4, 0.2)
    const t = [0.1, 0.2, 5]
    const H = homographyFromPlanarPose(K, R, t)
    const p = project(K, R, t, [0.7, -0.4, 0])
    close(applyH(H, [0.7, -0.4]), [p.u, p.v], 1e-8)
  })
})

describe('robust and misc', () => {
  it('ransacIterations(0.99, 0.5, 4) is 72', () => expect(ransacIterations(0.99, 0.5, 4)).toBe(72))
  it('ransac fits a line through outliers', () => {
    const r = rng(5)
    const data: Vec2[] = Array.from({ length: 60 }, (_, i) => (i < 40 ? [i, 2 * i + 1] : [r() * 40, r() * 100]) as Vec2)
    const { model, inliers } = ransac<Vec2, [number, number]>({
      data, sampleSize: 2, threshold: 0.5, iterations: 100, rng: rng(1),
      fit: ([a, b]) => (a[0] === b[0] ? null : [(b[1] - a[1]) / (b[0] - a[0]), a[1] - ((b[1] - a[1]) / (b[0] - a[0])) * a[0]]),
      error: (m, p) => Math.abs(m[0] * p[0] + m[1] - p[1]),
    })
    close(model!, [2, 1], 1e-6)
    expect(inliers.length).toBeGreaterThanOrEqual(40)
  })
  it('rng is deterministic in [0, 1)', () => {
    const a = rng(42)
    const b = rng(42)
    for (let i = 0; i < 5; i++) {
      const x = a()
      expect(x).toBe(b())
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })
  it('iou on simple boxes', () => {
    expect(iou([0, 0, 2, 2], [0, 0, 2, 2])).toBe(1)
    expect(iou([0, 0, 2, 2], [1, 1, 3, 3])).toBeCloseTo(1 / 7, 10)
    expect(iou([0, 0, 1, 1], [2, 2, 3, 3])).toBe(0)
  })
  it('hungarian matches brute force', () => {
    const r = rng(11)
    const C = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => Math.floor(r() * 20)))
    const perms = (a: number[]): number[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])))
    const best = Math.min(...perms([0, 1, 2, 3]).map((p) => p.reduce((s, j, i) => s + C[i][j], 0)))
    const got = hungarian(C)
    expect(got.reduce((s, j, i) => s + C[i][j], 0)).toBe(best)
    expect(new Set(got).size).toBe(4)
    // rectangular: 2 rows, 3 columns
    expect(hungarian([[4, 1, 3], [2, 0, 5]])).toEqual([1, 0])
    expect(hungarian([[1], [0], [5]])).toEqual([-1, 0, -1])
  })
})
