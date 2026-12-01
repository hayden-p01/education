import { describe, expect, it } from 'vitest'
import { OBJECTS, RUNGS, boxOf, describeRung, keypointsOf, posAt } from './m00ladder'

describe('task ladder', () => {
  it('has six rungs, each with a shape string', () => {
    expect(RUNGS).toHaveLength(6)
    for (const r of RUNGS) expect(describeRung(r).shape.length).toBeGreaterThan(10)
  })
  it('output sizes grow from label to masks and depth', () => {
    expect(describeRung('label').numbers).toBeLessThan(describeRung('boxes').numbers)
    expect(describeRung('depth').numbers).toBe(640 * 360)
  })
  it('boxes are xyxy with x2 > x1', () => {
    for (const o of OBJECTS) {
      const [x1, y1, x2, y2] = boxOf(o)
      expect(x2).toBeGreaterThan(x1)
      expect(y2).toBeGreaterThan(y1)
      expect(keypointsOf(o).length).toBeGreaterThanOrEqual(4)
    }
  })
  it('the ball moves between frames', () => {
    expect(posAt(OBJECTS[2], 3).cx).toBeLessThan(posAt(OBJECTS[2], 0).cx)
    expect(posAt(OBJECTS[1], 3).cx).toBe(posAt(OBJECTS[1], 0).cx)
  })
})
