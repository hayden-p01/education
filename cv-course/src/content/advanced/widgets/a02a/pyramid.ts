/** Gaussian and Laplacian pyramids on square images (row-major Float64Array), binomial [1 4 6 4 1] / 16 as in cv2.pyrDown. */
export type Level = { n: number; v: Float64Array }
const K5 = [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16]
const refl = (i: number, n: number): number => (i < 0 ? -i : i >= n ? 2 * n - 2 - i : i)

function blur(a: Float64Array, n: number): Float64Array {
  const t = new Float64Array(n * n)
  const o = new Float64Array(n * n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let s = 0
    for (let k = -2; k <= 2; k++) s += K5[k + 2] * a[y * n + refl(x + k, n)]
    t[y * n + x] = s
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let s = 0
    for (let k = -2; k <= 2; k++) s += K5[k + 2] * t[refl(y + k, n) * n + x]
    o[y * n + x] = s
  }
  return o
}

/** Blur, then keep every second pixel. */
export function down(a: Level): Level {
  const b = blur(a.v, a.n)
  const m = a.n / 2
  const v = new Float64Array(m * m)
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) v[y * m + x] = b[2 * y * a.n + 2 * x]
  return { n: m, v }
}

/** Insert zeros between pixels, blur, and multiply by 4 so a flat image stays flat. */
export function up(a: Level): Level {
  const m = a.n * 2
  const z = new Float64Array(m * m)
  for (let y = 0; y < a.n; y++) for (let x = 0; x < a.n; x++) z[2 * y * m + 2 * x] = a.v[y * a.n + x]
  return { n: m, v: blur(z, m).map((s) => 4 * s) }
}

export const gaussianPyramid = (img: Float64Array, n: number, levels: number): Level[] => {
  const out: Level[] = [{ n, v: img }]
  for (let i = 0; i < levels; i++) out.push(down(out[out.length - 1]))
  return out
}

/** Laplacian bands L_i = G_i - up(G_{i+1}) for i < last; the last entry is the coarsest Gaussian level. */
export function laplacianPyramid(g: Level[]): Level[] {
  const out: Level[] = []
  for (let i = 0; i < g.length - 1; i++) {
    const u = up(g[i + 1])
    out.push({ n: g[i].n, v: g[i].v.map((s, j) => s - u.v[j]) })
  }
  out.push(g[g.length - 1])
  return out
}

/** Collapse a Laplacian pyramid, optionally multiplying each band by a gain (the last gain scales the coarsest level). */
export function reconstruct(lap: Level[], gains: number[] = []): Level {
  const last = lap.length - 1
  let cur: Level = { n: lap[last].n, v: lap[last].v.map((s) => s * (gains[last] ?? 1)) }
  for (let i = last - 1; i >= 0; i--) {
    const u = up(cur)
    const g = gains[i] ?? 1
    cur = { n: lap[i].n, v: u.v.map((s, j) => s + g * lap[i].v[j]) }
  }
  return cur
}

export const std = (a: Float64Array): number => {
  const m = a.reduce((s, v) => s + v, 0) / a.length
  return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length)
}
