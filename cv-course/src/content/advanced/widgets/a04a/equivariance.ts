/** Pure math for the equivariance checker. Grids are square number[][]; all padding is circular. */
export type Grid = number[][]
export type Layer = 'plain' | 'lift' | 'liftmax'
export type Transform = { kind: 'shift'; s: number } | { kind: 'rot'; q: number }

export const N = 16
export const KERNEL: Grid = [
  [-1, -1, 0],
  [-1, 0, 1],
  [0, 1, 1],
]

const mod = (a: number, n: number) => ((a % n) + n) % n

/** Cross-correlation with a centered odd kernel and circular padding. */
export function conv2d(x: Grid, k: Grid): Grid {
  const n = x.length
  const h = (k.length - 1) / 2
  return x.map((_, i) =>
    x.map((_, j) => {
      let s = 0
      for (let u = 0; u < k.length; u++) for (let v = 0; v < k.length; v++) s += x[mod(i + u - h, n)][mod(j + v - h, n)] * k[u][v]
      return s
    }),
  )
}

/** Quarter turn: out[i][j] = a[m-1-j][i]. Applied q times. */
export function rot90(a: Grid, q = 1): Grid {
  const m = a.length
  let g = a
  for (let t = 0; t < mod(q, 4); t++) g = g.map((_, i) => g.map((_, j) => g[m - 1 - j][i]))
  return g
}

/** Circular horizontal shift by s columns (positive moves content right). */
export function shift(a: Grid, s: number): Grid {
  const n = a.length
  return a.map((row) => row.map((_, j) => row[mod(j - s, n)]))
}

/** C4 lifting: the same kernel rotated 0, 90, 180, 270 degrees gives four orientation maps. */
export function lift(x: Grid, k: Grid = KERNEL): Grid[] {
  return [0, 1, 2, 3].map((r) => conv2d(x, rot90(k, r)))
}

export const maxOver = (maps: Grid[]): Grid => maps[0].map((row, i) => row.map((_, j) => Math.max(...maps.map((m) => m[i][j]))))

export function applyT(a: Grid, t: Transform): Grid {
  return t.kind === 'shift' ? shift(a, t.s) : rot90(a, t.q)
}

export function layer(l: Layer, x: Grid, k: Grid = KERNEL): Grid[] {
  if (l === 'plain') return [conv2d(x, k)]
  const m = lift(x, k)
  return l === 'lift' ? m : [maxOver(m)]
}

/** transform(layer(x)). Under a rotation by q the lifting layer also shifts its channels: out[r] = rot^q(maps[r - q]). */
export function transformOutput(l: Layer, maps: Grid[], t: Transform): Grid[] {
  const moved = maps.map((m) => applyT(m, t))
  if (l !== 'lift' || t.kind !== 'rot') return moved
  return moved.map((_, r) => moved[mod(r - t.q, 4)])
}

export const maxAbsDiff = (a: Grid[], b: Grid[]): number => Math.max(...a.flatMap((m, c) => m.flatMap((row, i) => row.map((v, j) => Math.abs(v - b[c][i][j])))))
export const globalMax = (maps: Grid[]): number => Math.max(...maps.flatMap((m) => m.flat()))

/** Deterministic asymmetric input: an L, a half-bright dot and a short tail. */
export function makeInput(): Grid {
  const g: Grid = Array.from({ length: N }, () => Array<number>(N).fill(0))
  for (let i = 3; i <= 11; i++) g[i][3] = 1
  for (let j = 3; j <= 8; j++) g[11][j] = 1
  g[5][6] = 0.5
  g[5][7] = 0.5
  g[8][9] = 0.75
  return g
}
