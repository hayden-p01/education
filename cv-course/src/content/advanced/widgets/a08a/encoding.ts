/** Number of sample points of the 1D signal on [0, 1]. */
export const NS = 256
export const xs: number[] = Array.from({ length: NS }, (_, i) => i / (NS - 1))

/** Target: three sinusoids at 1, 4 and 16 cycles plus one narrow bump that needs fine detail. */
export const target: number[] = xs.map(
  (x) => 0.6 * Math.sin(2 * Math.PI * x) + 0.35 * Math.sin(2 * Math.PI * 4 * x + 0.5) + 0.25 * Math.sin(2 * Math.PI * 16 * x + 1.2) + 0.8 * Math.exp(-0.5 * ((x - 0.7) / 0.012) ** 2),
)

const rms = (a: number[], b: number[]): number => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length)
export const targetRms = (): number => rms(target, target.map(() => 0))

/** Solve (A + lambda I) w = b by Gaussian elimination with partial pivoting. A is dense, small. */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length
  const M = A.map((r, i) => [...r, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c]
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]
    }
  }
  const w = new Array(n).fill(0) as number[]
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n]
    for (let k = r + 1; k < n; k++) s -= M[r][k] * w[k]
    w[r] = s / M[r][r]
  }
  return w
}

export type FitResult = { fit: number[]; rms: number; params: number; collisions: number; label: string }

/** Positional encoding gamma(x) = (sin(2^k pi x), cos(2^k pi x)), k = 0..L-1, plus a constant; a linear fit on those features. */
export function fitPositional(L: number): FitResult {
  const feats = (x: number): number[] => {
    const f = [1]
    for (let k = 0; k < L; k++) f.push(Math.sin(2 ** k * Math.PI * x), Math.cos(2 ** k * Math.PI * x))
    return f
  }
  const F = xs.map(feats)
  const n = F[0].length
  const A = Array.from({ length: n }, () => new Array(n).fill(0) as number[])
  const b = new Array(n).fill(0) as number[]
  F.forEach((f, s) => {
    for (let i = 0; i < n; i++) {
      b[i] += f[i] * target[s]
      for (let j = 0; j < n; j++) A[i][j] += f[i] * f[j]
    }
  })
  for (let i = 0; i < n; i++) A[i][i] += 1e-8
  const w = solve(A, b)
  const fit = F.map((f) => f.reduce((s, v, i) => s + v * w[i], 0))
  return { fit, rms: rms(fit, target), params: n, collisions: 0, label: `highest frequency ${2 ** (L - 2)} cycles` }
}

export const LEVELS = 5
export const N_MIN = 4
export const BRANCH = 2
export const cells = (level: number): number => Math.floor(N_MIN * BRANCH ** level)
/** Table slot of vertex i at a level: direct when the level fits in the table, hashed otherwise. */
export const slot = (level: number, i: number, T: number): number => (cells(level) + 1 <= T ? i : mix(i + 7919 * level) % T)
/** An integer mixing hash (murmur3 finaliser), so slots are not simply i mod T. */
function mix(i: number): number {
  let h = Math.imul(i ^ (i >>> 16), 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

/** 1D multiresolution hash encoding with one scalar feature per vertex, fitted by conjugate gradients on the normal equations. */
export function fitHash(T: number, iters = 220): FitResult {
  const P = LEVELS * T
  // Each sample touches two vertices per level with linear weights.
  const idx: number[][] = []
  const wt: number[][] = []
  for (const x of xs) {
    const ii: number[] = []
    const ww: number[] = []
    for (let l = 0; l < LEVELS; l++) {
      const g = x * cells(l)
      const i0 = Math.min(Math.floor(g), cells(l) - 1)
      const fr = g - i0
      ii.push(l * T + slot(l, i0, T), l * T + slot(l, i0 + 1, T))
      ww.push(1 - fr, fr)
    }
    idx.push(ii)
    wt.push(ww)
  }
  const Av = (v: number[]): number[] => idx.map((ii, s) => ii.reduce((a, p, k) => a + wt[s][k] * v[p], 0))
  const Atv = (u: number[]): number[] => {
    const o = new Array(P).fill(0) as number[]
    idx.forEach((ii, s) => ii.forEach((p, k) => (o[p] += wt[s][k] * u[s])))
    return o
  }
  const lambda = 1e-6
  const op = (v: number[]): number[] => Atv(Av(v)).map((a, i) => a + lambda * v[i])
  const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0)
  let w = new Array(P).fill(0) as number[]
  let r = Atv(target)
  let d = [...r]
  let rr = dot(r, r)
  for (let it = 0; it < iters && rr > 1e-18; it++) {
    const q = op(d)
    const alpha = rr / dot(d, q)
    w = w.map((v, i) => v + alpha * d[i])
    r = r.map((v, i) => v - alpha * q[i])
    const rn = dot(r, r)
    d = r.map((v, i) => v + (rn / rr) * d[i])
    rr = rn
  }
  const fit = Av(w)
  let collisions = 0
  for (let l = 0; l < LEVELS; l++) {
    const used = new Set<number>()
    for (let i = 0; i <= cells(l); i++) used.add(slot(l, i, T))
    collisions += cells(l) + 1 - used.size
  }
  return { fit, rms: rms(fit, target), params: P, collisions, label: `${LEVELS} levels, ${T} slots each` }
}

/** How many vertices share each table slot, per level (a level that fits in the table has 0 or 1 everywhere). */
export function occupancy(T: number): number[][] {
  return Array.from({ length: LEVELS }, (_, l) => {
    const row = new Array(T).fill(0) as number[]
    for (let i = 0; i <= cells(l); i++) row[slot(l, i, T)]++
    return row
  })
}
