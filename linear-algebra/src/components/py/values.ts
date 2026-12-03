// JS-side values converted from Python variables, and the pure helpers that decide how to draw and format them.
import type { RenderHint } from './notebook'

export type NdArrayValue = {
  kind: 'ndarray'
  shape: number[]
  dtype: string
  /** Row-major values of the (possibly strided or truncated) array. null stands for NaN. */
  data: (number | null)[]
  /** Shape of `data`: equals `shape` unless the array was downsampled for display. */
  dataShape: number[]
  /** Total number of elements of the original array. */
  size: number
}
export type ScalarValue = { kind: 'scalar'; type: string; value: number | boolean | string | null; dtype?: string }
export type ReprValue = { kind: 'repr'; type: string; text: string; len?: number }
export type PyValue = NdArrayValue | ScalarValue | ReprValue

export type NamedValue = { name: string; value: PyValue }

const INF = 1e308

/** Format a number for display: integers as-is, floats to 4 significant digits, no trailing zeros. */
export function fmtNum(x: number | null): string {
  if (x === null || Number.isNaN(x)) return 'NaN'
  if (x >= INF) return '∞'
  if (x <= -INF) return '-∞'
  if (Number.isInteger(x) && Math.abs(x) < 1e9) return String(x)
  if (x === 0) return '0'
  const a = Math.abs(x)
  if (a >= 1e6 || a < 1e-3) return x.toExponential(2).replace(/\.?0+e/, 'e').replace('e+', 'e')
  return String(Number(x.toPrecision(4)))
}

export const shapeLabel = (shape: number[]): string => (shape.length === 1 ? `(${shape[0]},)` : `(${shape.join(', ')})`)

export const isBoolDtype = (dtype: string): boolean => dtype === 'bool'
export const isIntDtype = (dtype: string): boolean => /^u?int/.test(dtype)

/** Default way to draw a value, from its type and shape. Scalars and reprs have no kind. */
export function defaultKind(v: NdArrayValue): RenderHint | 'nd' {
  const nd = v.shape.length
  const bool = isBoolDtype(v.dtype)
  if (nd === 1) {
    if (!bool && v.shape[0] === 2) return 'arrow'
    if (!bool && v.shape[0] === 3) return 'arrow3'
    return 'vector'
  }
  if (nd === 2) return 'grid'
  if (nd === 3 && v.dtype === 'uint8' && [3, 4].includes(v.shape[2])) return 'image'
  return 'nd'
}

/** Kind to draw, honouring a hint when it fits the array, otherwise the default. */
export function resolveKind(v: NdArrayValue, hint?: RenderHint): RenderHint | 'nd' {
  if (!hint) return defaultKind(v)
  const [r, c] = v.shape
  const nd = v.shape.length
  switch (hint) {
    case 'arrow': return nd === 1 && c === undefined && r === 2 ? 'arrow' : defaultKind(v)
    case 'arrow3': return nd === 1 && r === 3 ? 'arrow3' : defaultKind(v)
    case 'vector': return nd === 1 ? 'vector' : defaultKind(v)
    case 'grid': return nd === 2 ? 'grid' : defaultKind(v)
    case 'heatmap': return nd === 2 ? 'heatmap' : defaultKind(v)
    case 'columns': return nd === 2 && (r === 2 || r === 3) ? 'columns' : defaultKind(v)
    case 'warp': return nd === 2 && r === 2 && c === 2 ? 'warp' : defaultKind(v)
    case 'image': return (nd === 2 || (nd === 3 && [1, 3, 4].includes(v.shape[2]))) ? 'image' : defaultKind(v)
  }
}

/** Largest absolute finite value, at least `floor`. */
export function maxAbs(data: (number | null)[], floor = 1e-12): number {
  let m = 0
  for (const x of data) if (x !== null && Math.abs(x) < INF && Math.abs(x) > m) m = Math.abs(x)
  return Math.max(m, floor)
}

/**
 * Colour intensity of a cell. Positive values use the accent tone, negative the heat tone, zero is the plain
 * surface. `t` is in [0, 1]; the stylesheet turns it into a colour-mix capped for readable text in both themes.
 */
export function cellTone(x: number | null, scale: number): { tone: 'pos' | 'neg' | 'zero'; t: number } {
  if (x === null || Number.isNaN(x) || x === 0) return { tone: 'zero', t: 0 }
  const t = Math.min(1, Math.abs(x) / scale)
  return { tone: x > 0 ? 'pos' : 'neg', t: Math.round(t * 1000) / 1000 }
}

/** Compact one-line description of the axes of an N-D array. */
export function describeAxes(shape: number[]): string {
  const names = ['axis 0', 'axis 1', 'axis 2', 'axis 3', 'axis 4', 'axis 5']
  return shape.map((n, i) => `${names[i] ?? `axis ${i}`}: ${n}`).join(' · ')
}
