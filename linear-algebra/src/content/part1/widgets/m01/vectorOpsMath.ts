import type { Vec2 } from '../../../../components'

export type OpMode = 'add' | 'scale' | 'subtract'

/** The two fixed arrows of the widget. */
export const U: Vec2 = [2, 1]
export const V: Vec2 = [1, 2]

/** Plane drawn from -RANGE to RANGE on both axes, 40 svg units per step. */
export const VIEW = 400
export const RANGE = 5
export const PX = VIEW / (2 * RANGE)

export const toSvg = (p: Vec2): Vec2 => [VIEW / 2 + p[0] * PX, VIEW / 2 - p[1] * PX]

export type Arrow = { from: Vec2; to: Vec2; kind: 'u' | 'v' | 'result' | 'ghost'; label: string }

export type OpScene = { arrows: Arrow[]; result: Vec2; text: string[] }

const add = (a: Vec2, b: Vec2): Vec2 => [a[0] + b[0], a[1] + b[1]]
const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]]
const mulS = (c: number, a: Vec2): Vec2 => [c * a[0], c * a[1]]
const r = (x: number) => String(Math.round(x * 100) / 100 + 0)
const pair = (p: Vec2) => `(${r(p[0])}, ${r(p[1])})`

/** The scale factor used in scale mode: t in 0..1 maps to c in -2..2. */
export const scaleFactor = (t: number) => Math.round((-2 + 4 * t) * 100) / 100

/**
 * One frame of the widget. `t` runs 0..1. In add mode the second arrow slides from the origin to the tip of
 * the first. In subtract mode the arrow u - v slides from the tip of v to the origin. In scale mode t sets c.
 */
export function opScene(mode: OpMode, t: number, swap: boolean): OpScene {
  if (mode === 'add') {
    const first = swap ? V : U
    const second = swap ? U : V
    const s = add(U, V)
    const start = mulS(t, first)
    return {
      arrows: [
        { from: [0, 0], to: first, kind: swap ? 'v' : 'u', label: swap ? 'v' : 'u' },
        { from: start, to: add(start, second), kind: swap ? 'u' : 'v', label: swap ? 'u' : 'v' },
        { from: [0, 0], to: s, kind: 'result', label: 'u+v' },
      ],
      result: s,
      text: [`u = ${pair(U)}   v = ${pair(V)}`, `u + v = ${pair(s)}`, swap ? 'walked v first, then u' : 'walked u first, then v'],
    }
  }
  if (mode === 'subtract') {
    const d = sub(U, V)
    const start = mulS(1 - t, V)
    return {
      arrows: [
        { from: [0, 0], to: U, kind: 'u', label: 'u' },
        { from: [0, 0], to: V, kind: 'v', label: 'v' },
        { from: start, to: add(start, d), kind: 'result', label: 'u-v' },
      ],
      result: d,
      text: [`u = ${pair(U)}   v = ${pair(V)}`, `u - v = ${pair(d)}`, 'the arrow from the tip of v to the tip of u'],
    }
  }
  const c = scaleFactor(t)
  const s = mulS(c, U)
  return {
    arrows: [
      { from: [0, 0], to: U, kind: 'ghost', label: 'u' },
      { from: [0, 0], to: s, kind: 'result', label: 'c u' },
    ],
    result: s,
    text: [`u = ${pair(U)}   c = ${r(c)}`, `c u = ${pair(s)}`, c < 0 ? 'negative c flips the arrow' : c > 1 ? 'c above 1 stretches it' : 'c below 1 shrinks it'],
  }
}
