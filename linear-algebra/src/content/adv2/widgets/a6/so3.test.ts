import { describe, expect, it } from 'vitest'
import { Exp, Log, I3, add3, mul3, rotZ, hat, orthErr, det3, scale3, fromEuler, toEuler, eulerGain, fit, solve3, expm2, vee, transpose3, norm3, type M3, type V3 } from './so3'

const close = (a: readonly number[], b: readonly number[], d = 9) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], d))

describe('so3', () => {
  it('Exp matches the z rotation and Rodrigues cases', () => {
    close(Exp([0, 0, Math.PI / 2]), rotZ(Math.PI / 2))
    close(Exp([0, 0, 0]), I3)
    expect(orthErr(Exp([0.3, -1.2, 0.7]))).toBeLessThan(1e-14)
    expect(det3(Exp([0.3, -1.2, 0.7]))).toBeCloseTo(1, 12)
  })
  it('the average of +90 and -90 degrees about z is diag(0,0,1)', () => {
    const avg = scale3(add3(rotZ(Math.PI / 2), rotZ(-Math.PI / 2)), 0.5)
    close(avg, [0, 0, 0, 0, 0, 0, 0, 0, 1])
    expect(det3(add3(I3, rotZ(Math.PI)))).toBeCloseTo(0, 12)
  })
  it('Log inverts Exp below pi and wraps above', () => {
    const w: V3 = [0.4, -0.9, 0.5]
    close(Log(Exp(w)), w)
    const n: V3 = [0, 0, 1]
    const big = Log(Exp([0, 0, (3 * Math.PI) / 2]))
    expect(norm3(big)).toBeCloseTo(Math.PI / 2, 9)
    expect(big[2]).toBeCloseTo(-Math.PI / 2, 9)
    expect(n[2]).toBe(1)
    const nearPi = Log(Exp([0, 0, Math.PI - 1e-5]))
    expect(nearPi[2]).toBeCloseTo(Math.PI - 1e-5, 4)
  })
  it('hat acts as a cross product and vee inverts it', () => {
    close(vee(hat([1, 2, 3])), [1, 2, 3])
    expect(hat([1, 2, 3])[1]).toBe(-3)
  })
  it('K^3 = -K for a unit axis', () => {
    const K = hat([0, 0.6, 0.8])
    close(mul3(K, mul3(K, K)), scale3(K, -1))
  })
  it('Euler round trip and gimbal blow up', () => {
    const e = toEuler(fromEuler(0.5, 0.3, -0.2))
    expect(e.yaw).toBeCloseTo(0.5)
    expect(e.pitch).toBeCloseTo(0.3)
    expect(e.roll).toBeCloseTo(-0.2)
    const g0 = eulerGain(0.5, 0, 0.3)
    const g89 = eulerGain(0.5, (89 * Math.PI) / 180, 0.3)
    expect(g0).toBeLessThan(1.5)
    expect(g89).toBeGreaterThan(20)
  })
  it('solve3', () => {
    close(solve3([2, 0, 0, 0, 3, 0, 1, 0, 1], [2, 6, 3]), [1, 2, 2])
  })
  it('Gauss-Newton on SO(3): Exp stays orthogonal and converges, additive drifts', () => {
    const Rtrue = Exp([0.5, -0.4, 0.9])
    const P: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [-1, 0.5, 1], [0.3, -1, 0.6]]
    const Q = P.map((p) => [Rtrue[0] * p[0] + Rtrue[1] * p[1] + Rtrue[2] * p[2], Rtrue[3] * p[0] + Rtrue[4] * p[1] + Rtrue[5] * p[2], Rtrue[6] * p[0] + Rtrue[7] * p[1] + Rtrue[8] * p[2]] as V3)
    const t = fit(I3, P, Q, Rtrue, 6, 'exp')
    expect(t.orth.every((o) => o < 1e-13)).toBe(true)
    expect(t.angErr[6]).toBeLessThan(1e-10)
    expect(t.cost[6]).toBeLessThan(t.cost[0])
    const a = fit(I3, P, Q, Rtrue, 6, 'add')
    expect(Math.max(...a.orth)).toBeGreaterThan(1e-3)
    expect(transpose3(I3)).toEqual(I3)
  })
  it('expm2 of a skew matrix is a rotation and of a diagonal is exp', () => {
    close(expm2([0, -1, 1, 0], Math.PI / 2), [0, -1, 1, 0], 10)
    close(expm2([1, 0, 0, 2], 1), [Math.E, 0, 0, Math.E ** 2], 9)
    const M: M3 = Exp([0, 0, 1])
    expect(M[0]).toBeCloseTo(Math.cos(1))
  })
})
