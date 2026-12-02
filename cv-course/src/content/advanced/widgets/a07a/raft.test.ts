import { describe, expect, it } from 'vitest'
import { G, makeProblem, side } from './raft'

const P = makeProblem(3.6)

describe('toy recurrent flow refinement', () => {
  it('starts from the mean magnitude of the true flow', () => {
    let tot = 0
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) tot += Math.hypot(...P.trueFlow(x, y))
    expect(P.run(2, true)[0].epe).toBeCloseTo(tot / (G * G), 8)
  })
  it('the error falls with iterations and ends well below the start', () => {
    const h = P.run(2, true)
    expect(h[3].epe).toBeLessThan(h[0].epe)
    expect(h[12].epe).toBeLessThan(0.5)
    expect(h[12].epe).toBeLessThanOrEqual(h[6].epe + 0.02)
  })
  it('a larger lookup radius needs fewer iterations, and radius 1 stalls on the fast object', () => {
    const first = (r: number) => P.run(r, true).findIndex((x) => x.epe < 0.3)
    expect(first(3)).toBeGreaterThan(0)
    expect(first(3)).toBeLessThan(first(2))
    expect(first(1)).toBe(-1)
  })
  it('one iteration moves any cell by at most r cells per axis', () => {
    const h = P.run(1, false)
    const d = Math.max(...h[1].flow.map((f, k) => Math.max(Math.abs(f[0] - h[0].flow[k][0]), Math.abs(f[1] - h[0].flow[k][1]))))
    expect(d).toBeLessThanOrEqual(1 + 1e-9)
  })
  it('sharing flow with neighbours helps the textureless blob', () => {
    expect(P.run(2, true)[12].epe).toBeLessThan(P.run(2, false)[12].epe)
  })
  it('an object that moves further than the reach is not recovered', () => {
    expect(makeProblem(9).run(2, true)[12].epe).toBeGreaterThan(P.run(2, true)[12].epe + 0.2)
  })
  it('the lookup window has (4r+1)^2 scores', () => {
    expect(P.lookup(3, 12, 1, 1, 2).length).toBe(side(2) ** 2)
    expect(side(2)).toBe(9)
  })
})
