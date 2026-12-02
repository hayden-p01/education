import { describe, expect, it } from 'vitest'
import { det, norm, apply } from '../../../../components'
import {
  I3, apply3, axisGap, defect3, det3, eulerNudge, fromEuler, gram2, gramSchmidt, mul3, rigidMatrix, rotX, rotY, rotZ, stageOf, stepperVectors, toEuler, toQuat, transpose3, visibleFaces, camera,
} from './m08Math'

const close = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(tol)

describe('2D rigid maps', () => {
  it('rotation and reflection are orthogonal with det +1 and -1; a slanted map is not', () => {
    for (const a of [0, 30, 95, 210]) {
      const R = rigidMatrix('rotation', a, 0)
      const G = gram2(R)
      close(G[0], 1); close(G[1], 0); close(G[3], 1); close(det(R), 1)
      const H = rigidMatrix('reflection', a, 0)
      close(det(H), -1)
      close(norm(apply(H, [2, 1])), Math.sqrt(5))
    }
    const S = rigidMatrix('slanted', 30, 0.5)
    expect(Math.abs(gram2(S)[1])).toBeGreaterThan(0.1)
  })
  it('the 3-4-5 example from the page', () => {
    const [x, y] = apply(rigidMatrix('rotation', (Math.atan2(4, 3) * 180) / Math.PI, 0), [2, 1])
    close(x, 0.4); close(y, 2.2)
  })
})

describe('Gram-Schmidt', () => {
  it('reproduces the hand example A = [[3,1],[4,3]] = QR with R = [[5,3],[0,1]]', () => {
    const gs = gramSchmidt([[3, 4, 0], [1, 3, 0]])
    close(gs.q[0][0], 0.6); close(gs.q[0][1], 0.8); close(gs.q[1][0], -0.8); close(gs.q[1][1], 0.6)
    close(gs.r[0][0], 5); close(gs.r[0][1], 3); close(gs.r[1][1], 1)
  })
  it('three vectors give orthonormal q and the leftover shrinks as the vectors squash', () => {
    const lens: number[] = []
    for (const t of [0, 0.5, 0.95]) {
      const gs = gramSchmidt(stepperVectors(true, t))
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) close(gs.q[i][0] * gs.q[j][0] + gs.q[i][1] * gs.q[j][1] + gs.q[i][2] * gs.q[j][2], i === j ? 1 : 0, 1e-9)
      lens.push(gs.r[1][1])
      expect(gs.r[2][2]).toBeGreaterThan(1e-3)
    }
    expect(lens[0]).toBeGreaterThan(lens[1])
    expect(lens[1]).toBeGreaterThan(lens[2])
    const p = gramSchmidt(stepperVectors(false, 0.95))
    expect(p.r[1][1]).toBeGreaterThan(1e-3)
  })
  it('stages: 5 frames in the plane, 8 in space', () => {
    expect(stageOf(0).kind).toBe('show')
    expect(stageOf(1)).toEqual({ k: 0, kind: 'normalize' })
    expect(stageOf(2)).toEqual({ k: 1, kind: 'shadow' })
    expect(stageOf(4)).toEqual({ k: 1, kind: 'normalize' })
    expect(stageOf(7)).toEqual({ k: 2, kind: 'normalize' })
  })
})

describe('3D rotations', () => {
  it('order matters: Rz Rx e3 = e1 but Rx Rz e3 = -e2 (90 degrees)', () => {
    const a = apply3(mul3(rotZ(90), rotX(90)), [0, 0, 1])
    const b = apply3(mul3(rotX(90), rotZ(90)), [0, 0, 1])
    close(a[0], 1); close(a[1], 0); close(b[1], -1); close(b[0], 0)
  })
  it('rotations are orthogonal with det 1', () => {
    const r = mul3(rotY(33), mul3(rotX(71), rotZ(-12)))
    close(defect3(r), 0); close(det3(r), 1)
    close(defect3(mul3(transpose3(r), r)), 0)
    close(defect3(I3), 0)
  })
  it('Euler round trip, and gimbal lock at pitch 90: yaw 30 equals roll -30', () => {
    const e = toEuler(fromEuler({ yaw: 20, pitch: 40, roll: -50 }))
    close(e.yaw, 20, 1e-7); close(e.pitch, 40, 1e-7); close(e.roll, -50, 1e-7)
    const a = fromEuler({ yaw: 30, pitch: 90, roll: 0 })
    const b = fromEuler({ yaw: 0, pitch: 90, roll: -30 })
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) close(a[i][j], b[i][j], 1e-12)
  })
  it('a 1 degree nudge moves the Euler angles a lot near pitch 90 but the quaternion barely', () => {
    const far = eulerNudge({ yaw: 30, pitch: 0, roll: 20 })
    const near = eulerNudge({ yaw: 30, pitch: 89, roll: 20 })
    expect(far.euler).toBeLessThan(2)
    expect(near.euler).toBeGreaterThan(20)
    expect(near.dquat).toBeLessThan(0.01)
    close(axisGap({ yaw: 0, pitch: 90, roll: 0 }), 0, 1e-6)
    close(axisGap({ yaw: 0, pitch: 0, roll: 0 }), 90, 1e-6)
  })
  it('quaternion of a 90 degree turn about z', () => {
    const q = toQuat(rotZ(90))
    close(q[2], Math.SQRT1_2); close(q[3], Math.SQRT1_2)
  })
  it('a book shows 3 faces from the camera', () => {
    expect(visibleFaces(I3, camera(-25, 28)).length).toBe(3)
  })
})
