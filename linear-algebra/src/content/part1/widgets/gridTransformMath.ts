import { apply, det, fromColumns, rotation, type Mat2, type Vec2 } from '../../../components/linalg'

/** Plane window: x in [-4, 4], y in [-3, 3]; one unit is UNIT svg pixels. */
export const UNIT = 50
export const XMAX = 4
export const YMAX = 3
export const VIEW_W = 2 * XMAX * UNIT
export const VIEW_H = 2 * YMAX * UNIT
export const MORPH_STEPS = 24

/** Round to the 0.1 grid, never returning -0. */
export const snap = (v: number, step = 0.1): number => {
  const r = Math.round(v / step) * step
  return Math.abs(r) < 1e-9 ? 0 : Math.round(r * 1e6) / 1e6
}

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

/** Math point to svg point (y flips). */
export const toSvg = (p: Vec2): Vec2 => [(p[0] + XMAX) * UNIT, (YMAX - p[1]) * UNIT]
/** Svg point to math point. */
export const fromSvg = (p: Vec2): Vec2 => [p[0] / UNIT - XMAX, YMAX - p[1] / UNIT]

/** The letter F as a polygon inside the unit square (counter-clockwise, asymmetric). */
export const F_SHAPE: Vec2[] = [
  [0.15, 0.05], [0.4, 0.05], [0.4, 0.4], [0.7, 0.4], [0.7, 0.6], [0.4, 0.6], [0.4, 0.8], [0.85, 0.8], [0.85, 0.98], [0.15, 0.98],
]
export const UNIT_SQUARE: Vec2[] = [[0, 0], [1, 0], [1, 1], [0, 1]]

export const mapPoly = (m: Mat2, pts: readonly Vec2[]): Vec2[] => pts.map((p) => apply(m, p))

/** Svg `points` attribute for a polygon given in math coordinates. */
export const polyPoints = (pts: readonly Vec2[]): string =>
  pts.map((p) => toSvg(p)).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')

export type GridLine = { x1: number; y1: number; x2: number; y2: number; axis: boolean; kind: 'v' | 'h' }

/** Images of the integer grid lines x = k and y = k (k in -n..n), each drawn out to +-n, in math coordinates. */
export function gridLines(m: Mat2, n = 10): GridLine[] {
  const out: GridLine[] = []
  for (let k = -n; k <= n; k++) {
    const a = apply(m, [k, -n])
    const b = apply(m, [k, n])
    out.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], axis: k === 0, kind: 'v' })
    const c = apply(m, [-n, k])
    const d = apply(m, [n, k])
    out.push({ x1: c[0], y1: c[1], x2: d[0], y2: d[1], axis: k === 0, kind: 'h' })
  }
  return out
}

/** Entry-wise interpolation from the identity to `a`, frame t of `steps`. */
export const morphMatrix = (a: Mat2, t: number, steps: number): Mat2 => {
  const s = clamp(t / Math.max(1, steps), 0, 1)
  return [1 + (a[0] - 1) * s, a[1] * s + 0, a[2] * s + 0, 1 + (a[3] - 1) * s]
}

/** Replace column `col` (0 or 1) with a new vector. */
export const setColumn = (m: Mat2, col: 0 | 1, v: Vec2): Mat2 =>
  col === 0 ? fromColumns(v, [m[1], m[3]]) : fromColumns([m[0], m[2]], v)

/** Keep a handle position inside the visible window. */
export const clampToView = (v: Vec2): Vec2 => [clamp(v[0], -XMAX, XMAX), clamp(v[1], -YMAX, YMAX)]

const r3 = (x: number) => Math.round(x * 1000) / 1000
export const PRESETS: { value: string; label: string; m: Mat2 }[] = [
  { value: 'identity', label: 'Identity', m: [1, 0, 0, 1] },
  { value: 'rot30', label: 'Rotate 30°', m: [r3(rotation(Math.PI / 6)[0]), r3(rotation(Math.PI / 6)[1]), r3(rotation(Math.PI / 6)[2]), r3(rotation(Math.PI / 6)[3])] },
  { value: 'rot90', label: 'Rotate 90°', m: [0, -1, 1, 0] },
  { value: 'shear', label: 'Shear', m: [1, 1, 0, 1] },
  { value: 'stretch', label: 'Stretch', m: [2, 0, 0, 0.5] },
  { value: 'reflect', label: 'Reflect across y = x', m: [0, 1, 1, 0] },
  { value: 'project', label: 'Project onto y = x (singular)', m: [0.5, 0.5, 0.5, 0.5] },
  { value: 'reflectx', label: 'Reflect across the x-axis', m: [1, 0, 0, -1] },
  { value: 'projectx', label: 'Project onto the x-axis (singular)', m: [1, 0, 0, 0] },
]

/** Value for the preset Select: the matching preset, else "custom". */
export function presetOf(m: Mat2): string {
  const hit = PRESETS.find((p) => p.m.every((x, i) => Math.abs(x - m[i]) < 1e-9))
  return hit ? hit.value : 'custom'
}

export const SINGULAR_EPS = 0.01

/** Plain-language description of what det does. */
export function detNote(m: Mat2): string {
  const d = det(m)
  if (Math.abs(d) < SINGULAR_EPS) return 'squashed onto a line: not invertible'
  const area = `area × ${Math.abs(d).toFixed(2)}`
  return d < 0 ? `${area}, orientation flipped` : area
}

export type LabelPos = { x: number; y: number; anchor: 'start' | 'middle' | 'end' }

/**
 * Place the "A e1" and "A e2" labels just past each arrow tip, along the arrow (away from the origin and
 * the unit square), keep them inside the view, and push the second one away when the two would overlap.
 * Inputs and outputs are SVG coordinates.
 */
export function placeLabels(origin: Vec2, tip1: Vec2, tip2: Vec2, gap = 16, w = VIEW_W, h = VIEW_H, textW = 38, textH = 14): [LabelPos, LabelPos] {
  const one = (tip: Vec2, fallback: Vec2): LabelPos => {
    let dx = tip[0] - origin[0]
    let dy = tip[1] - origin[1]
    const len = Math.hypot(dx, dy)
    if (len < 4) [dx, dy] = fallback
    else [dx, dy] = [dx / len, dy / len]
    let x = tip[0] + dx * gap
    let y = tip[1] + dy * gap
    let anchor: LabelPos['anchor'] = dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle'
    // baseline: below the tip when the arrow points down (screen y grows downward), above when it points up
    y += dy > 0.35 ? textH * 0.8 : dy < -0.35 ? 0 : textH * 0.35
    // keep inside the view
    const left = anchor === 'start' ? x : anchor === 'end' ? x - textW : x - textW / 2
    if (left < 4) [x, anchor] = [4, 'start']
    else if (left + textW > w - 4) [x, anchor] = [w - 4, 'end']
    y = clamp(y, textH + 2, h - 4)
    return { x, y, anchor }
  }
  const a = one(tip1, [Math.SQRT1_2, -Math.SQRT1_2])
  const b = one(tip2, [-Math.SQRT1_2, -Math.SQRT1_2])
  const box = (p: LabelPos) => {
    const left = p.anchor === 'start' ? p.x : p.anchor === 'end' ? p.x - textW : p.x - textW / 2
    return { l: left, r: left + textW, t: p.y - textH, b: p.y }
  }
  const A = box(a)
  const B = box(b)
  const overlap = A.l < B.r && B.l < A.r && A.t < B.b && B.t < A.b
  if (overlap) {
    // stack the second label just below (or above, near the bottom edge) the first
    const down = A.b + textH + 4 <= h - 4
    b.y = down ? A.b + textH + 4 : A.t - 4
    b.x = a.x
    b.anchor = a.anchor
  }
  return [a, b]
}
