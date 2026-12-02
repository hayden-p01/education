import { describe, expect, it } from 'vitest'
import { apply, mul } from '../../../../components/linalg'
import type { Mat2 } from '../../../../components/linalg'
import { charPoly, crossAv, eigenBasis, lineAngle, stageMatrix, trace, turnDeg, zeroCrossings } from './eigenMath'

const A: Mat2 = [4, 1, 2, 3]
const close = (a: number, b: number, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(tol)

describe('eigen math for the lesson matrix [4 1; 2 3]', () => {
  it('has eigenvalues 5 and 2 along (1,1) and (-1,2)', () => {
    const b = eigenBasis(A)!
    expect(b.values.map((x) => Math.round(x * 1e9) / 1e9)).toEqual([5, 2])
    expect(b.P).toEqual([1, -1, 1, 2])
    close(b.Pinv[0], 2 / 3)
    close(b.Pinv[1], 1 / 3)
  })
  it('turn angle is zero on the eigen direction and nonzero on e1', () => {
    close(turnDeg(A, 45), 0)
    expect(Math.abs(turnDeg(A, 0))).toBeGreaterThan(20)
    close(Math.abs(turnDeg(A, 225)), 0)
  })
  it('zero crossings of v x Av match the eigen lines, folded by 180 degrees', () => {
    const z = zeroCrossings(A)
    expect(z.length).toBe(4)
    const lines = z.map((d) => Math.round(lineAngle([Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]) * 100) / 100)
    expect(new Set(lines).size).toBe(2)
    expect(lines.some((l) => Math.abs(l - 45) < 0.01)).toBe(true)
    expect(lines.some((l) => Math.abs(l - 116.57) < 0.01)).toBe(true)
  })
  it('rotation by 90 degrees never has a zero crossing, and cross is constant 1', () => {
    expect(zeroCrossings([0, -1, 1, 0])).toEqual([])
    close(crossAv([0, -1, 1, 0], 37), 1)
  })
  it('char poly is lambda^2 - tr lambda + det and vanishes at 5 and 2', () => {
    close(charPoly(A, 5), 0)
    close(charPoly(A, 2), 0)
    close(charPoly(A, 0), 10)
    close(trace(A), 7)
    close(charPoly(A, 1), 1 - 7 + 10)
  })
  it('stage matrix runs from the identity to A through P^-1 and D P^-1', () => {
    const b = eigenBasis(A)!
    expect(stageMatrix(0, b, A)).toEqual([1, 0, 0, 1])
    stageMatrix(1, b, A).forEach((x, i) => close(x, b.Pinv[i]))
    stageMatrix(3, b, A).forEach((x, i) => close(x, A[i]))
    stageMatrix(2, b, A).forEach((x, i) => close(x, mul(b.D, b.Pinv)[i]))
    const c = apply(stageMatrix(2, b, A), [1, 0.5])
    close(c[0], 25 / 6)
    close(c[1], -1 / 3)
  })
  it('a shear and a rotation have no eigenbasis', () => {
    expect(eigenBasis([1, 1, 0, 1])).toBeNull()
    expect(eigenBasis([0, -1, 1, 0])).toBeNull()
  })
})
