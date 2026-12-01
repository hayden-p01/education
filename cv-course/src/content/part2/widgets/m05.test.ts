import { describe, expect, it } from 'vitest'
import { iou } from '../../../components/geom'
import { greedyNms, makeScene, mostOverlapping } from './m05nms'
import { DET_COUNT, GT_COUNT, atThreshold, cocoAP, envelope, makeDetections, prCurve } from './m05pr'

describe('greedy NMS', () => {
  it('keeps one box per well separated object and no kept pair overlaps above tau', () => {
    const boxes = makeScene('spread')
    const tr = greedyNms(boxes, 0.5, 0.3)
    expect(tr.keep.length).toBeGreaterThanOrEqual(3)
    for (const a of tr.keep)
      for (const b of tr.keep) if (a < b) expect(iou(boxes[a].box, boxes[b].box)).toBeLessThanOrEqual(0.5)
  })
  it('score threshold removes background boxes', () => {
    const boxes = makeScene('spread')
    expect(greedyNms(boxes, 0.5, 0.5).below.length).toBe(3)
  })
  it('a lower tau keeps fewer boxes in the crowded scene', () => {
    const boxes = makeScene('crowded')
    expect(greedyNms(boxes, 0.2, 0.3).keep.length).toBeLessThanOrEqual(greedyNms(boxes, 0.7, 0.3).keep.length)
  })
  it('is deterministic', () => {
    expect(makeScene('spread')).toEqual(makeScene('spread'))
    expect(mostOverlapping(makeScene('spread'), 0)).not.toBeNull()
  })
})

describe('PR curve and AP', () => {
  const dets = makeDetections()
  it('is sorted and has the stated size', () => {
    expect(dets.length).toBe(DET_COUNT)
    for (let i = 1; i < dets.length; i++) expect(dets[i - 1].score).toBeGreaterThanOrEqual(dets[i].score)
    expect(dets.filter((d) => d.tp).length).toBeLessThanOrEqual(GT_COUNT)
  })
  it('envelope is non increasing', () => {
    const env = envelope(prCurve(dets, GT_COUNT).precision)
    for (let i = 1; i < env.length; i++) expect(env[i]).toBeLessThanOrEqual(env[i - 1] + 1e-12)
  })
  it('perfect detector gives AP 1 and empty gives 0', () => {
    const perfect = Array.from({ length: 5 }, (_, i) => ({ score: 0.9 - i * 0.1, tp: true }))
    expect(cocoAP(perfect, 5)).toBeCloseTo(1, 10)
    expect(cocoAP([{ score: 0.5, tp: false }], 5)).toBe(0)
  })
  it('half recall at precision 1 gives about 0.5', () => {
    const half = Array.from({ length: 5 }, (_, i) => ({ score: 0.9 - i * 0.1, tp: true }))
    expect(cocoAP(half, 10)).toBeCloseTo(51 / 101, 10)
  })
  it('threshold counts add up', () => {
    const a = atThreshold(dets, GT_COUNT, 0.5)
    expect(a.tp + a.fp).toBe(a.kept)
    expect(a.tp + a.fn).toBe(GT_COUNT)
    const all = atThreshold(dets, GT_COUNT, 0)
    expect(all.kept).toBe(DET_COUNT)
  })
})
