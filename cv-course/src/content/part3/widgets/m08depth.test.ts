import { describe, expect, it } from 'vitest'
import { S0, T0, TRUE_FX, BOX_EDGE, alignScaleShift, anchorPixels, boxEdgeEstimate, buildScene, cloudWorld, relativeDepth } from './m08depth'

describe('m08 depth widget math', () => {
  const scene = buildScene()
  const rel = relativeDepth(scene)
  it('scene has floor, box and sphere pixels', () => {
    for (const k of [1, 2, 3]) expect(scene.id.filter((x) => x === k).length).toBeGreaterThan(20)
  })
  it('least squares recovers s, t from anchors', () => {
    const idx = anchorPixels(scene)
    const { s, t } = alignScaleShift(idx.map((i) => rel[i]), idx.map((i) => scene.Z[i]))
    expect(s).toBeCloseTo(S0, 6)
    expect(t).toBeCloseTo(T0, 6)
  })
  it('true parameters give a box edge close to 0.6 m', () => {
    const e = boxEdgeEstimate(scene, rel, S0, T0, TRUE_FX)!
    expect(Math.abs(e - BOX_EDGE)).toBeLessThan(0.06)
  })
  it('wrong scale scales the box edge', () => {
    const e1 = boxEdgeEstimate(scene, rel, S0, T0, TRUE_FX)!
    const e2 = boxEdgeEstimate(scene, rel, S0 * 1.2, T0 * 1.2, TRUE_FX)!
    expect(e2 / e1).toBeCloseTo(1.2, 2)
  })
  it('cloud has one point per valid pixel and floor lies near z=0 with true params', () => {
    const pts = cloudWorld(scene, rel, S0, T0, TRUE_FX)
    expect(pts.length).toBeGreaterThan(1000)
    const f = pts.filter((p) => p.id === 1)
    expect(Math.max(...f.map((p) => Math.abs(p.Z)))).toBeLessThan(1e-6)
  })
})
