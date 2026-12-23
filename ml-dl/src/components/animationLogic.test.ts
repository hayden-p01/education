import { describe, expect, it } from 'vitest'
import { clampFrame, initialFrame, nextTick, playStart, stepBack, stepForward } from './animationLogic'

describe('animation logic', () => {
  it('clamps frames to 0..total', () => {
    expect(clampFrame(-3, 8)).toBe(0)
    expect(clampFrame(12, 8)).toBe(8)
    expect(clampFrame(4, 8)).toBe(4)
  })
  it('steps forward and wraps after the last frame', () => {
    expect(stepForward(0, 8)).toBe(1)
    expect(stepForward(7, 8)).toBe(8)
    expect(stepForward(8, 8)).toBe(0)
  })
  it('steps back and stops at 0', () => {
    expect(stepBack(5)).toBe(4)
    expect(stepBack(0)).toBe(0)
  })
  it('play ticks hold on the last frame then loop', () => {
    const total = 3
    const hold = 2
    const seq: number[] = []
    let t = 0
    for (let i = 0; i < 8; i++) {
      t = nextTick(t, total, hold)
      seq.push(t)
    }
    expect(seq).toEqual([1, 2, 3, 4, 5, 0, 1, 2])
  })
  it('play restarts from 0 when at the end', () => {
    expect(playStart(8, 8)).toBe(0)
    expect(playStart(3, 8)).toBe(3)
  })
  it('initial frame defaults to the finished picture', () => {
    expect(initialFrame(undefined, 8)).toBe(8)
    expect(initialFrame('end', 8)).toBe(8)
    expect(initialFrame(2, 8)).toBe(2)
    expect(initialFrame(99, 8)).toBe(8)
  })
})
