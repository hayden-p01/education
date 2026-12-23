// The square chart: 10 by 10 grid squares of 36 units each. The margins above and to the right of the plot
// hold the handles of the upright and flat lines, so a handle never covers a fruit.
import { fromUnit, unit, type Judge, type Line, type Point } from '../logic/fruit'

export const VIEW_W = 456
export const VIEW_H = 464
export const LEFT = 52
export const TOP = 48
export const SIZE = 360
/** How far outside the plot the single-line handles sit. */
export const OUT = 22

export const toXY = (p: Point): [number, number] => {
  const [u, v] = unit(p)
  return [LEFT + u * (SIZE / 10), TOP + SIZE - v * (SIZE / 10)]
}

export const translateTo = (p: Point): string => {
  const [x, y] = toXY(p)
  return `translate(${x} ${y})`
}

/** Chart coordinates of a position inside the element that holds the chart, clamped to the plot. */
export function pointAt(rect: { left: number; top: number; width: number }, clientX: number, clientY: number): Point {
  const k = VIEW_W / (rect.width || VIEW_W)
  const clamp = (v: number) => Math.min(10, Math.max(0, v))
  return fromUnit([clamp(((clientX - rect.left) * k - LEFT) / (SIZE / 10)), clamp((TOP + SIZE - (clientY - rect.top) * k) / (SIZE / 10))])
}

/** The part of the plot on one side of the line, as SVG polygon points. */
export function sidePolygon(judge: Judge, side: 1 | -1): string {
  const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]]
  const s = (c: [number, number]) => side * judge.score(fromUnit(c))
  const out: [number, number][] = []
  square.forEach((p, i) => {
    const q = square[(i + 1) % square.length]
    const [sp, sq] = [s(p), s(q)]
    if (sp >= 0) out.push(p)
    if (sp * sq < 0) {
      const t = sp / (sp - sq)
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])])
    }
  })
  return out.map((c) => toXY(fromUnit(c)).map((n) => n.toFixed(1)).join(',')).join(' ')
}

/** Where the handle of an upright or flat line sits. */
export function outsideHandle(mode: 'length' | 'yellow', line: Line): [number, number] {
  const [x, y] = toXY(line[0])
  return mode === 'length' ? [x, TOP - OUT] : [LEFT + SIZE + OUT, y]
}
