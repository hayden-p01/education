import { describe, expect, it } from 'vitest'
import { apply, det, mul } from '../../../../components/linalg'
import {
  armDet, armHand, armJac, dampedPinv, foldMap, gMap, ikTrajectory, kinkMap, linearError, polarMap, shoelace, zoomGap,
} from './m14Math'

const rad = (d: number) => (d * Math.PI) / 180

describe('lesson 14 math', () => {
  it('worked example: J at (1, 1) is [[2,1],[1,2]], det 3, f(1,1) = (2,2)', () => {
    expect(foldMap.f([1, 1])).toEqual([2, 2])
    expect(foldMap.jac([1, 1])).toEqual([2, 1, 1, 2])
    expect(det(foldMap.jac([1, 1]))).toBe(3)
  })
  it('step (0.1, -0.1): exact (2.11, 1.91), linear (2.1, 1.9)', () => {
    const f = foldMap.f([1.1, 0.9])
    expect(f[0]).toBeCloseTo(2.11, 12)
    expect(f[1]).toBeCloseTo(1.91, 12)
    const l = apply(foldMap.jac([1, 1]), [0.1, -0.1])
    expect(l[0]).toBeCloseTo(0.1, 12)
    expect(l[1]).toBeCloseTo(-0.1, 12)
  })
  it('halving the step divides the error by 4 for a smooth map', () => {
    const e1 = linearError(foldMap, [1, 1], [0.1, -0.1])
    const e2 = linearError(foldMap, [1, 1], [0.05, -0.05])
    expect(e1 / e2).toBeCloseTo(4, 6)
    expect(e1).toBeCloseTo(0.1 * Math.SQRT2 * 0.1, 10)
  })
  it('zoom gap shrinks in proportion to s for the smooth map', () => {
    const a = zoomGap(foldMap, [1, 1], 0.5)
    const b = zoomGap(foldMap, [1, 1], 0.25)
    expect(a / b).toBeCloseTo(2, 6)
    expect(a).toBeCloseTo(0.5 * Math.SQRT2, 6)
  })
  it('kink map: the gap does not shrink at the kink, and vanishes once the window clears it', () => {
    const at0 = zoomGap(kinkMap, [0, 0.5], 0.2)
    const at1 = zoomGap(kinkMap, [0, 0.5], 0.05)
    expect(at0).toBeGreaterThan(0.1)
    expect(at1).toBeCloseTo(at0, 6)
    expect(zoomGap(kinkMap, [0.5, 0.5], 0.2)).toBeLessThan(1e-12)
  })
  it('chain rule: J_g(f(p)) J_f(p) = [[6,6],[6,9]], det 18, matches a finite difference of g after f', () => {
    const p: [number, number] = [1, 1]
    const J = mul(gMap.jac(foldMap.f(p)), foldMap.jac(p))
    expect(Array.from(J)).toEqual([6, 6, 6, 9])
    expect(det(J)).toBe(18)
    const h = 1e-6
    const comp = (q: [number, number]) => gMap.f(foldMap.f(q))
    const c0 = comp(p)
    const c1 = comp([p[0] + h, p[1]])
    expect((c1[0] - c0[0]) / h).toBeCloseTo(6, 4)
    expect((c1[1] - c0[1]) / h).toBeCloseTo(6, 4)
  })
  it('polar map: det J = r, and a small patch has area close to r dr dtheta', () => {
    expect(det(polarMap.jac([2, 0.7]))).toBeCloseTo(2, 12)
    const r = 2, t = 0.5, dr = 0.01, dt = 0.01
    const pts = [polarMap.f([r, t]), polarMap.f([r + dr, t]), polarMap.f([r + dr, t + dt]), polarMap.f([r, t + dt])]
    expect(Math.abs(shoelace(pts))).toBeCloseTo(r * dr * dt, 6)
  })
  it('arm: det J = l1 l2 sin(theta2), and a straight arm is singular', () => {
    expect(armDet([rad(30), rad(60)])).toBeCloseTo(0.8 * Math.sin(rad(60)), 12)
    expect(Math.abs(armDet([rad(30), 0]))).toBeLessThan(1e-12)
    const h = armHand([0, 0])
    expect(h[0]).toBeCloseTo(1.8, 12)
  })
  it('damped pinv with lambda = 0 inverts a regular J', () => {
    const J = armJac([rad(30), rad(60)])
    const P = dampedPinv(J, 0)
    const I = mul(P, J)
    expect(I[0]).toBeCloseTo(1, 10)
    expect(I[1]).toBeCloseTo(0, 10)
    expect(I[2]).toBeCloseTo(0, 10)
    expect(I[3]).toBeCloseTo(1, 10)
  })
  it('IK from a bent arm converges; from a near-straight arm the first plain step is much larger than the damped one', () => {
    const good = ikTrajectory([rad(30), rad(60)], [0.3, 1.4], 0, 20)
    expect(good[20].err).toBeLessThan(1e-6)
    const plain = ikTrajectory([rad(30), rad(2)], [0.5, 1.2], 0, 3)
    const damped = ikTrajectory([rad(30), rad(2)], [0.5, 1.2], 0.3, 3)
    expect(plain[1].step).toBeGreaterThan(5 * damped[1].step)
  })
})
