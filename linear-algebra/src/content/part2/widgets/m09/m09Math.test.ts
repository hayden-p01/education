import { describe, expect, it } from 'vitest'
import { apply } from '../../../../components/linalg'
import { apply3, basisMatrix, blendedBasis, cameraCenter, changeMatrix, coordsIn, eigenAngles, frameFromWorld, mapMatrix, mul3, similar, trace, worldFromFrame } from './m09Math'
import { det } from '../../../../components/linalg'

describe('coordinates', () => {
  it('skew basis: x=(3,2) has coordinates (0.5, 2)', () => {
    const c = coordsIn(basisMatrix('skew'), [3, 2])!
    expect(c[0]).toBeCloseTo(0.5)
    expect(c[1]).toBeCloseTo(2)
  })
  it('B to C goes through the standard coordinates', () => {
    const B = basisMatrix('skew')
    const C = basisMatrix('rotated')
    const cB: [number, number] = [0.5, 2]
    const direct = apply(changeMatrix(B, C)!, cB)
    expect(direct[0]).toBeCloseTo(3.5981, 3)
    expect(direct[1]).toBeCloseTo(0.2321, 3)
  })
  it('nearly parallel basis blows up coordinates', () => {
    const c = coordsIn([1, 1, 0, 0.01], [0, 1])!
    expect(c[0]).toBeCloseTo(-100)
    expect(c[1]).toBeCloseTo(100)
  })
})

describe('same map', () => {
  it('eigenbasis of [[2,1],[1,2]] gives diag(3,1)', () => {
    const A = mapMatrix('stretch')
    const M = similar(A, blendedBasis(A, 1, 0))!
    expect(M[0]).toBeCloseTo(3)
    expect(M[3]).toBeCloseTo(1)
    expect(Math.abs(M[1])).toBeLessThan(1e-9)
    expect(Math.abs(M[2])).toBeLessThan(1e-9)
  })
  it('det and trace are invariant for any blend', () => {
    const A = mapMatrix('asym')
    for (const s of [0, 0.3, 0.7, 1]) {
      const M = similar(A, blendedBasis(A, s, 10))!
      expect(det(M)).toBeCloseTo(det(A))
      expect(trace(M)).toBeCloseTo(trace(A))
    }
  })
  it('rotation and shear have no eigenbasis', () => {
    expect(eigenAngles(mapMatrix('rotation'))).toBeNull()
    expect(eigenAngles(mapMatrix('shear'))).toBeNull()
  })
})

describe('frames', () => {
  const cam = { origin: [3, -3] as [number, number], theta: 2.3 }
  it('camera center is the frame origin and is -R^T t', () => {
    const T = frameFromWorld(cam)
    const C = cameraCenter(T)
    expect(C[0]).toBeCloseTo(3)
    expect(C[1]).toBeCloseTo(-3)
    const o = apply3(T, C)
    expect(Math.abs(o[0]) + Math.abs(o[1])).toBeLessThan(1e-9)
  })
  it('chain cam<-world times world<-obj equals mapping through the object frame', () => {
    const obj = { origin: [-2, 1] as [number, number], theta: 0.4 }
    const Tco = mul3(frameFromWorld(cam), worldFromFrame(obj))
    const pw: [number, number] = [-1, 2]
    const viaObj = apply3(Tco, apply3(frameFromWorld(obj), pw))
    const direct = apply3(frameFromWorld(cam), pw)
    expect(viaObj[0]).toBeCloseTo(direct[0])
    expect(viaObj[1]).toBeCloseTo(direct[1])
  })
})
