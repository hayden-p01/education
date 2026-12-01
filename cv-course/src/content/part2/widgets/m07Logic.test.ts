import { describe, expect, it } from 'vitest'
import { kfPredict, kfUpdate, kfInit, makeScenario, N_FRAMES, runTracker } from './m07Logic'

describe('m07 tracker', () => {
  const frames = makeScenario()
  const sort = runTracker(frames, false)
  const byte = runTracker(frames, true)
  it('scenario has the planned events', () => {
    expect(frames).toHaveLength(N_FRAMES)
    expect(frames[12].gt[2].occluded).toBe(true)
    expect(frames[12].dets[2].score).toBeLessThan(0.5)
    expect(frames.some((f) => f.dets.some((d) => d.gt === -1))).toBe(true)
  })
  it('kalman learns the velocity', () => {
    let k = kfInit(0)
    for (let i = 1; i <= 10; i++) k = kfUpdate(kfPredict(k), 5 * i)
    expect(k.v).toBeGreaterThan(4.2)
    expect(k.v).toBeLessThan(5.8)
  })
  it('ByteTrack has fewer ID switches and no lost tracks', () => {
    const s = sort[N_FRAMES - 1].stats
    const b = byte[N_FRAMES - 1].stats
    console.log('SORT', JSON.stringify(s), 'BYTE', JSON.stringify(b))
    expect(b.idsw).toBeLessThan(s.idsw)
    expect(b.created).toBe(3)
    expect(s.created).toBeGreaterThan(3)
    expect(b.mota).toBeGreaterThan(s.mota)
  })
})
