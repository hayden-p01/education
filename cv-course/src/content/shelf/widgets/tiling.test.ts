import { describe, expect, it } from 'vitest'
import { classifyBox, planTiles, REF_H, REF_W, shelfBoxes, tilingStats } from './tiling'

describe('tiling', () => {
  it('covers the image and counts tiles', () => {
    const t = planTiles(4032, 3024, 1280, 256)
    expect(t[0]).toEqual({ x1: 0, y1: 0, x2: 1280, y2: 1280 })
    expect(Math.max(...t.map((x) => x.x2))).toBe(4032)
    expect(Math.max(...t.map((x) => x.y2))).toBe(3024)
    expect(planTiles(1000, 800, 1280, 0).length).toBe(1)
  })
  it('flags a box straddling a seam with no overlap as lost', () => {
    const tiles = planTiles(2560, 1280, 1280, 0)
    expect(classifyBox({ x1: 1200, y1: 100, x2: 1360, y2: 400 }, tiles).status).toBe('lost')
    const ov = planTiles(2560, 1280, 1280, 256)
    expect(classifyBox({ x1: 1200, y1: 100, x2: 1360, y2: 400 }, ov).status).not.toBe('lost')
  })
  it('has no lost boxes once overlap exceeds the largest facing in both axes', () => {
    const s = tilingStats(REF_W, REF_H, 1280, 448, 640, shelfBoxes())
    expect(s.counts.lost).toBe(0)
    expect(s.downscale).toBe(2)
    expect(s.compute).toBe(s.tiles)
  })
  it('reports the single-pass pixel width', () => {
    const s = tilingStats(REF_W, REF_H, 1280, 0, 640, shelfBoxes())
    expect(s.singlePassMinWidth).toBeLessThan(s.minWidthModel)
  })
})
