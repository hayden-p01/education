/** Pure math for the m05a widgets: small 3D helpers, projection onto a span, null vectors, dimension counting. */
export type V3 = [number, number, number]

export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale3 = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s]
export const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const norm3 = (a: V3) => Math.sqrt(dot3(a, a))

/** Oblique view of a 3D point: azimuth in degrees, fixed 25 degree elevation. Returns [right, up] in world units. */
export function view3(p: V3, azDeg: number): [number, number] {
  const az = (azDeg * Math.PI) / 180
  const el = (25 * Math.PI) / 180
  const right = p[0] * Math.cos(az) - p[1] * Math.sin(az)
  const depth = p[0] * Math.sin(az) + p[1] * Math.cos(az)
  return [right, p[2] * Math.cos(el) + depth * Math.sin(el)]
}

/** Orthonormal basis of the span of the given vectors (Gram-Schmidt, dropping near-dependent ones). */
export function orthoBasis(cols: V3[], tol = 1e-9): V3[] {
  const out: V3[] = []
  for (const c of cols) {
    let v = c
    for (const q of out) v = sub3(v, scale3(q, dot3(v, q)))
    const n = norm3(v)
    if (n > tol * Math.max(1, norm3(c))) out.push(scale3(v, 1 / n))
  }
  return out
}

export type Nearest = { p: V3; dist: number; rank: number }

/** Closest point of C(A) to b (A has the given columns), its distance, and the rank. */
export function nearestInSpan(cols: V3[], b: V3): Nearest {
  const Q = orthoBasis(cols)
  let p: V3 = [0, 0, 0]
  for (const q of Q) p = add3(p, scale3(q, dot3(b, q)))
  return { p, dist: norm3(sub3(b, p)), rank: Q.length }
}

/** One x with A x = p for a 3x2 matrix (columns a1, a2). If the columns are dependent, x2 is set to 0. */
export function coefficients(a1: V3, a2: V3, p: V3): [number, number] {
  const g11 = dot3(a1, a1)
  const g12 = dot3(a1, a2)
  const g22 = dot3(a2, a2)
  const d = g11 * g22 - g12 * g12
  if (d > 1e-9) {
    const r1 = dot3(a1, p)
    const r2 = dot3(a2, p)
    return [(r1 * g22 - r2 * g12) / d, (g11 * r2 - g12 * r1) / d]
  }
  return [dot3(a1, p) / g11, 0]
}

export type Preset3x2 = { value: string; label: string; a1: V3; a2: V3 }
export const REACH_PRESETS: Preset3x2[] = [
  { value: 'plane', label: 'Independent columns (a plane)', a1: [1, 0, 1], a2: [0, 1, 1] },
  { value: 'line', label: 'Dependent columns (a line)', a1: [1, 2, 1], a2: [2, 4, 2] },
]

// ---- collapse explorer ----
export type Mat = number[][]
export const matVec = (A: Mat, x: number[]) => A.map((row) => row.reduce((s, a, j) => s + a * x[j], 0))

export type CollapsePreset = { value: string; label: string; A: Mat; null: number[] }
const unit = (v: number[]) => {
  const n = Math.hypot(...v)
  return v.map((x) => x / n)
}
export const PRESETS_2: CollapsePreset[] = [
  { value: 'flat', label: 'Second column = 2 x first', A: [[1, 2], [0.5, 1]], null: unit([-2, 1]) },
  { value: 'proj', label: 'Projection onto y = x', A: [[0.5, 0.5], [0.5, 0.5]], null: unit([1, -1]) },
  { value: 'rowcol', label: 'Rows are multiples', A: [[2, -1], [-2, 1]], null: unit([1, 2]) },
]
export const PRESETS_3: CollapsePreset[] = [
  { value: 'sum', label: 'Column 3 = column 1 + column 2', A: [[1, 0, 1], [0, 1, 1], [1, 1, 2]], null: unit([1, 1, -1]) },
  { value: 'dbl', label: 'Column 2 = 2 x column 1', A: [[1, 2, 0], [0, 0, 1], [1, 2, 1]], null: unit([-2, 1, 0]) },
]

// ---- dimension counter ----
export function dims(m: number, n: number, r: number) {
  const rr = Math.max(0, Math.min(r, m, n))
  return { r: rr, nullity: n - rr, leftNullity: m - rr, everyB: rr === m, unique: rr === n }
}
