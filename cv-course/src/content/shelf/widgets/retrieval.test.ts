import { describe, expect, it } from 'vitest'
import { SKUS, cosine, decide, makeGallery, pathPoint } from './retrieval'

describe('retrieval', () => {
  const g = makeGallery()
  it('cosine ignores length', () => {
    expect(cosine({ x: 1, y: 1 }, { x: 5, y: 5 })).toBeCloseTo(1)
    expect(cosine({ x: 1, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(0)
  })
  it('finds the SKU at its own cluster and unknown in the empty sector', () => {
    const q = pathPoint(0)
    const d = decide(q, g, 5, 0.95, 0.005)
    expect(SKUS[d.winner].id).toBe('colaz')
    expect(d.verdict).not.toBe('unknown')
    expect(decide(pathPoint(1), g, 5, 0.95, 0.005).verdict).toBe('unknown')
  })
  it('is ambiguous between lookalikes', () => {
    const d = decide({ x: Math.cos((46 * Math.PI) / 180), y: Math.sin((46 * Math.PI) / 180) }, g, 5, 0.9, 0.02)
    expect(d.verdict).toBe('ambiguous')
  })
})
