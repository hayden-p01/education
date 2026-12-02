export type V3 = readonly [number, number, number]
export type V2 = readonly [number, number]
/** Row-major 3x2 matrix [[a, b], [c, d], [e, f]]. */
export type Mat32 = readonly [number, number, number, number, number, number]
/** Row-major 2x3 matrix [[a, b, c], [d, e, f]]. */
export type Mat23 = readonly [number, number, number, number, number, number]

export const LIM = 2

export const apply32 = (m: Mat32, [u, v]: V2): V3 => [m[0] * u + m[1] * v, m[2] * u + m[3] * v, m[4] * u + m[5] * v]
export const apply23 = (m: Mat23, [x, y, z]: V3): V2 => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z]

export const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2])

/** Columns of a 3x2 matrix, in R^3. */
export const cols32 = (m: Mat32): [V3, V3] => [[m[0], m[2], m[4]], [m[1], m[3], m[5]]]
/** Columns of a 2x3 matrix, in R^2. */
export const cols23 = (m: Mat23): [V2, V2, V2] => [[m[0], m[3]], [m[1], m[4]], [m[2], m[5]]]
/** Rows of a 2x3 matrix, in R^3. */
export const rows23 = (m: Mat23): [V3, V3] => [[m[0], m[1], m[2]], [m[3], m[4], m[5]]]

const EPS = 1e-9

/** Rank of a 3x2 matrix: 2 when the columns are independent, 1 when parallel, 0 when both are zero. */
export function rank32(m: Mat32): number {
  const [a, b] = cols32(m)
  if (len3(cross3(a, b)) > EPS) return 2
  return len3(a) > EPS || len3(b) > EPS ? 1 : 0
}

/** Rank of a 2x3 matrix, from its rows. */
export function rank23(m: Mat23): number {
  const [r, s] = rows23(m)
  if (len3(cross3(r, s)) > EPS) return 2
  return len3(r) > EPS || len3(s) > EPS ? 1 : 0
}

/** Unit normal of the sheet the columns of a 3x2 matrix span, or null when they are parallel. */
export function sheetNormal(m: Mat32): V3 | null {
  const [a, b] = cols32(m)
  const n = cross3(a, b)
  const l = len3(n)
  return l > EPS ? [n[0] / l, n[1] / l, n[2] / l] : null
}

/** Unit direction that a 2x3 matrix of rank 2 sends to zero (the cross product of its rows), else null. */
export function squashedDirection(m: Mat23): V3 | null {
  const [r, s] = rows23(m)
  const n = cross3(r, s)
  const l = len3(n)
  return l > EPS ? [n[0] / l, n[1] / l, n[2] / l] : null
}

/** Orthographic view with z up: spin by `yaw` about the vertical axis, then look down by `pitch`. Result is x right, y up. */
export function project(p: V3, yaw: number, pitch = 0.5): V2 {
  const c = Math.cos(yaw)
  const s = Math.sin(yaw)
  const x = p[0] * c - p[1] * s
  const depth = p[0] * s + p[1] * c
  return [x, p[2] * Math.cos(pitch) + depth * Math.sin(pitch)]
}

export const CUBE_CORNERS: V3[] = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z] as V3)))
/** Index pairs of cube corners that differ in exactly one coordinate. */
export const CUBE_EDGES: [number, number][] = CUBE_CORNERS.flatMap((a, i) =>
  CUBE_CORNERS.slice(i + 1).flatMap((b, k) => (a.filter((v, j) => v !== b[j]).length === 1 ? [[i, i + 1 + k] as [number, number]] : [])),
)

export const clampEntry = (v: number): number => Math.max(-LIM, Math.min(LIM, v))

/** Keep a centred label inside a w x h view; `halfW` is half the label width. */
export function fitLabel(x: number, y: number, w: number, h: number, halfW = 14, textH = 14): [number, number] {
  return [Math.max(halfW + 2, Math.min(w - halfW - 2, x)), Math.max(textH + 2, Math.min(h - 4, y))]
}

export const LIFT_PRESETS: { value: string; label: string; m: Mat32 }[] = [
  { value: 'tilted', label: 'Tilted sheet', m: [1, 0, 0, 1, 0.5, 0.5] },
  { value: 'flat', label: 'Flat sheet (z = 0)', m: [1, 0, 0, 1, 0, 0] },
  { value: 'parallel', label: 'Parallel columns', m: [1, 2, 0.5, 1, 0.5, 1] },
]
export const FLAT_PRESETS: { value: string; label: string; m: Mat23 }[] = [
  { value: 'drop', label: 'Drop z', m: [1, 0, 0, 0, 1, 0] },
  { value: 'fold', label: 'Fold z into x and y', m: [1, 0, 1, 0, 1, 1] },
  { value: 'rank1', label: 'Parallel rows', m: [1, 0.5, 0, 2, 1, 0] },
]
