import { describe, expect, it } from 'vitest'
import { baselineAt, depthInterval, flowPx, indexOfBaseline, maxBaseline, searchRange, sigmaZ } from './baseline'

describe('baseline versus precision', () => {
  it('2 cm at 2 m with f = 1000 gives 10 px of flow and 20 mm of depth error for 0.1 px noise', () => {
    expect(flowPx(1000, 0.02, 2)).toBeCloseTo(10, 9)
    expect(sigmaZ(1000, 0.02, 2, 0.1)).toBeCloseTo(0.02, 9)
  })
  it('20 cm gives 100 px, 2 mm, and ten times the search range', () => {
    expect(flowPx(1000, 0.2, 2)).toBeCloseTo(100, 9)
    expect(sigmaZ(1000, 0.2, 2, 0.1)).toBeCloseTo(0.002, 9)
    expect(searchRange(1000, 0.2, 2) / searchRange(1000, 0.02, 2)).toBeCloseTo(10, 9)
  })
  it('error grows with the square of depth and shrinks with baseline', () => {
    expect(sigmaZ(1000, 0.1, 4, 0.1) / sigmaZ(1000, 0.1, 2, 0.1)).toBeCloseTo(4, 9)
    expect(sigmaZ(1000, 0.2, 2, 0.1) / sigmaZ(1000, 0.1, 2, 0.1)).toBeCloseTo(0.5, 9)
  })
  it('the exact interval matches the linear one for small noise and blows up when noise exceeds the flow', () => {
    const [lo, hi] = depthInterval(1000, 0.2, 2, 0.1)
    expect((hi - lo) / 2).toBeCloseTo(0.002, 4)
    expect(depthInterval(1000, 0.0005, 2, 0.5)[1]).toBe(Infinity)
  })
  it('window limit and log slider are consistent', () => {
    expect(maxBaseline(1000, 2, 64)).toBeCloseTo(0.128, 9)
    expect(baselineAt(0)).toBeCloseTo(0.005, 9)
    expect(baselineAt(100)).toBeCloseTo(2, 9)
    expect(indexOfBaseline(baselineAt(37))).toBeCloseTo(37, 9)
  })
})
