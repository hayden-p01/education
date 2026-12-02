import { gaussian, rng } from '../../../../components'

/** Matrices are stored as an array of columns (each a Float64Array), which keeps A x, A^T y and QR cache friendly. */
export type Cols = Float64Array<ArrayBufferLike>[]

export const dot = (a: Float64Array, b: Float64Array) => {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}
export const nrm = (a: Float64Array) => Math.sqrt(dot(a, a))

export function gaussCols(len: number, count: number, r: () => number): Cols {
  return Array.from({ length: count }, () => Float64Array.from({ length: len }, () => gaussian(r)))
}

/** y = A x, with A given by its columns. */
export function applyA(A: Cols, x: Float64Array, m: number): Float64Array {
  const y = new Float64Array(m)
  for (let j = 0; j < A.length; j++) {
    const c = A[j]
    const xj = x[j]
    for (let i = 0; i < m; i++) y[i] += xj * c[i]
  }
  return y
}

/** x = A^T y. */
export function applyAt(A: Cols, y: Float64Array): Float64Array {
  const x = new Float64Array(A.length)
  for (let j = 0; j < A.length; j++) x[j] = dot(A[j], y)
  return x
}

/** Thin QR by modified Gram-Schmidt, run twice per column so that Q stays orthonormal to machine precision. Returns Q only. */
export function orth(Y: Cols, r: () => number = rng(7)): Cols {
  const Q: Cols = []
  for (const col of Y) {
    let v = Float64Array.from(col)
    const n0 = nrm(v)
    for (let pass = 0; pass < 2; pass++) {
      for (const q of Q) {
        const c = dot(q, v)
        for (let i = 0; i < v.length; i++) v[i] -= c * q[i]
      }
    }
    let n1 = nrm(v)
    if (!(n1 > 1e-300) || n1 < 1e-14 * n0) {
      // a column that is numerically dependent: replace it by a random direction orthogonal to the others
      v = Float64Array.from({ length: v.length }, () => gaussian(r))
      for (let pass = 0; pass < 2; pass++)
        for (const q of Q) {
          const c = dot(q, v)
          for (let i = 0; i < v.length; i++) v[i] -= c * q[i]
        }
      n1 = nrm(v)
    }
    for (let i = 0; i < v.length; i++) v[i] /= n1
    Q.push(v)
  }
  return Q
}

/** Symmetric eigen-decomposition by cyclic Jacobi. Returns eigenvalues descending and eigenvectors as columns of V (V[i][j] is entry i of vector j). */
export function symEig(S: number[][]): { values: number[]; vectors: number[][] } {
  const n = S.length
  const a: number[][] = S.map((row) => row.slice())
  const v: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q]
    if (off < 1e-26) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-300) continue
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q])
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const akp = a[k][p]
          const akq = a[k][q]
          a[k][p] = c * akp - s * akq
          a[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p][k]
          const aqk = a[q][k]
          a[p][k] = c * apk - s * aqk
          a[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k][p]
          const vkq = v[k][q]
          v[k][p] = c * vkp - s * vkq
          v[k][q] = s * vkp + c * vkq
        }
      }
    }
  }
  const idx = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[j][j] - a[i][i])
  return { values: idx.map((i) => a[i][i]), vectors: v.map((row) => idx.map((j) => row[j])) }
}

/** A matrix with the given singular values: A = U diag(spec) V^T with random orthonormal U (m x r) and V (n x r). Columns of A returned. */
export function matrixWithSpectrum(spec: number[], m: number, n: number, seed: number): Cols {
  const r = spec.length
  const g = rng(seed)
  const U = orth(gaussCols(m, r, g), g)
  const V = orth(gaussCols(n, r, g), g)
  return Array.from({ length: n }, (_, j) => {
    const col = new Float64Array(m)
    for (let i = 0; i < r; i++) {
      const w = spec[i] * V[i][j]
      for (let t = 0; t < m; t++) col[t] += w * U[i][t]
    }
    return col
  })
}

/** Spectral norm of (I - Q Q^T) A by power iteration on A^T (I - Q Q^T) A. Q has orthonormal columns. */
export function residualNorm(A: Cols, Q: Cols, m: number, iters = 30): number {
  const n = A.length
  const g = rng(99)
  let x: Float64Array = Float64Array.from({ length: n }, () => gaussian(g))
  let lam = 0
  const project = (y: Float64Array) => {
    for (const q of Q) {
      const c = dot(q, y)
      for (let i = 0; i < m; i++) y[i] -= c * q[i]
    }
  }
  for (let it = 0; it < iters; it++) {
    const y = applyA(A, x, m)
    project(y)
    lam = nrm(y)
    if (lam === 0) return 0
    x = applyAt(A, y)
    const nx = nrm(x)
    if (nx === 0) return 0
    for (let i = 0; i < n; i++) x[i] /= nx
  }
  return lam
}

export type RsvdOptions = { k: number; p: number; q: number; stable: boolean; seed: number }
export type RsvdResult = { Q: Cols; Qk: Cols; sing: number[] }

/** Randomized range finder with q power iterations, then the direct SVD of B = Q^T A (Algorithm 5.1), reduced to rank k. */
export function rsvd(A: Cols, m: number, { k, p, q, stable, seed }: RsvdOptions): RsvdResult {
  const n = A.length
  const l = Math.min(k + p, n, m)
  const g = rng(seed)
  const Om = gaussCols(n, l, g)
  let Y: Cols = Om.map((w) => applyA(A, w, m))
  for (let it = 0; it < q; it++) {
    if (stable) {
      const Qi = orth(Y, g)
      const Z = orth(Qi.map((c) => applyAt(A, c)), g)
      Y = Z.map((z) => applyA(A, z, m))
    } else {
      Y = Y.map((y) => applyA(A, applyAt(A, y), m))
    }
  }
  const Q = orth(Y, g)
  // B B^T is l x l with entries (Q_i^T A)(Q_j^T A)^T
  const Bt = Q.map((qi) => applyAt(A, qi)) // rows of B
  const BBt = Q.map((_, i) => Q.map((__, j) => dot(Bt[i], Bt[j])))
  const { values, vectors } = symEig(BBt)
  const kk = Math.min(k, l)
  const Qk: Cols = []
  for (let c = 0; c < kk; c++) {
    const v = new Float64Array(m)
    for (let i = 0; i < l; i++) {
      const w = vectors[i][c]
      for (let t = 0; t < m; t++) v[t] += w * Q[i][t]
    }
    Qk.push(v)
  }
  return { Q, Qk, sing: values.slice(0, kk).map((x) => Math.sqrt(Math.max(0, x))) }
}

/** Ratio of the rank-k randomized error to the optimum sigma_{k+1}. */
export function errorRatio(A: Cols, m: number, spec: number[], o: RsvdOptions): number {
  const { Qk } = rsvd(A, m, o)
  return residualNorm(A, Qk, m, 40) / spec[o.k]
}

export const SPECTRA = {
  fast: { label: 'fast decay (0.55^i)', f: (i: number) => 0.55 ** i },
  slow: { label: 'slow decay (1/sqrt(i+1))', f: (i: number) => 1 / Math.sqrt(i + 1) },
  plateau: { label: 'strong top, noisy plateau', f: (i: number) => (i < 5 ? 1 - 0.1 * i : 0.35 * (1 - 0.01 * i)) },
  wide: { label: 'wide range (10^(-i/1.5))', f: (i: number) => 10 ** (-i / 1.5) },
} as const
export type SpecId = keyof typeof SPECTRA
export const specOf = (id: SpecId, n: number) => Array.from({ length: n }, (_, i) => SPECTRA[id].f(i))

export const M_ROWS = 50
export const N_COLS = 30

/** Error ratios for `draws` random sketches. */
export function ratios(spec: SpecId, o: Omit<RsvdOptions, 'seed'>, draws: number): number[] {
  const s = specOf(spec, N_COLS)
  const A = matrixWithSpectrum(s, M_ROWS, N_COLS, 5)
  return Array.from({ length: draws }, (_, d) => errorRatio(A, M_ROWS, s, { ...o, seed: 100 + d }))
}

// ---------- the 3D point-cloud demo (A is 3 x n, one point per column) ----------

export type V3 = [number, number, number]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const d3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: V3): V3 => scale(a, 1 / Math.sqrt(d3(a, a)))

export const CLOUD_N = 36

export type Cloud = { pts: V3[]; A: Cols; plane: [V3, V3]; sig: [number, number, number] }

/** Points near a tilted plane: spread 3 and 1.5 inside, `noise` across. Returns the exact top-2 plane and singular values. */
export function makeCloud(noise: number): Cloud {
  const e1: V3 = unit([1, 0.35, 0.2])
  const e2: V3 = unit(sub([-0.3, 1, 0.1], scale(e1, d3([-0.3, 1, 0.1], e1))))
  const e3 = cross(e1, e2)
  const g = rng(21)
  const pts: V3[] = []
  for (let i = 0; i < CLOUD_N; i++) {
    const a = 3 * gaussian(g)
    const b = 1.5 * gaussian(g)
    const c = noise * gaussian(g)
    pts.push([a * e1[0] + b * e2[0] + c * e3[0], a * e1[1] + b * e2[1] + c * e3[1], a * e1[2] + b * e2[2] + c * e3[2]])
  }
  const A: Cols = pts.map((p) => Float64Array.from(p))
  const S = [0, 1, 2].map((i) => [0, 1, 2].map((j) => A.reduce((s, c) => s + c[i] * c[j], 0)))
  const { values, vectors } = symEig(S)
  const col = (j: number): V3 => [vectors[0][j], vectors[1][j], vectors[2][j]]
  return { pts, A, plane: [col(0), col(1)], sig: [Math.sqrt(values[0]), Math.sqrt(values[1]), Math.sqrt(Math.max(0, values[2]))] }
}

export type Stages = { Om: Cols; Y: V3[]; Q: [V3, V3]; B: number[][]; angleDeg: number; err: number }

/** The two-stage scheme with l = 2 samples on the cloud. */
export function twoStage(c: Cloud, seed: number): Stages {
  const g = rng(1000 + seed)
  const Om = gaussCols(CLOUD_N, 2, g)
  const Yc = Om.map((w) => applyA(c.A, w, 3))
  const Qc = orth(Yc, g)
  const Y = Yc.map((y) => [y[0], y[1], y[2]] as V3)
  const Q: [V3, V3] = [Array.from(Qc[0]) as V3, Array.from(Qc[1]) as V3]
  const B = Q.map((q) => c.pts.map((p) => d3(q, p)))
  // largest principal angle between span(Q) and the true plane: smallest singular value of the 2x2 matrix U2^T Q
  const M = c.plane.map((u) => Q.map((q) => d3(u, q)))
  const MtM = [0, 1].map((i) => [0, 1].map((j) => M[0][i] * M[0][j] + M[1][i] * M[1][j]))
  const lo = Math.sqrt(Math.max(0, symEig(MtM).values[1]))
  const angleDeg = (Math.acos(Math.min(1, lo)) * 180) / Math.PI
  const nrm3 = unit(cross(Q[0], Q[1]))
  const err = Math.sqrt(c.pts.reduce((s, p) => s + d3(nrm3, p) ** 2, 0))
  return { Om, Y, Q, B, angleDeg, err }
}

// ---------- sketching least squares: fit y = c0 + c1 x ----------

export type LsData = { x: Float64Array; b: Float64Array; exact: [number, number]; exactRes: number }
export const LS_M = 2000

export function lsData(): LsData {
  const g = rng(5)
  const x = new Float64Array(LS_M)
  const b = new Float64Array(LS_M)
  for (let i = 0; i < LS_M; i++) {
    x[i] = 2 * g() - 1
    b[i] = 0.5 + 1.2 * x[i] + 0.5 * gaussian(g)
  }
  const exact = solve3(x, b)
  return { x, b, exact, exactRes: residual(x, b, exact) }
}

const residual = (x: Float64Array, b: Float64Array, c: [number, number]) => {
  let s = 0
  for (let i = 0; i < x.length; i++) s += (b[i] - c[0] - c[1] * x[i]) ** 2
  return Math.sqrt(s)
}

/** Least squares for the rows (1, x_i | b_i), by the 2x2 normal equations. */
function solve3(x: ArrayLike<number>, b: ArrayLike<number>): [number, number] {
  let s = 0, sx = 0, sxx = 0, sb = 0, sxb = 0
  for (let i = 0; i < x.length; i++) {
    s += 1
    sx += x[i]
    sxx += x[i] * x[i]
    sb += b[i]
    sxb += x[i] * b[i]
  }
  return normal2(s, sx, sxx, sb, sxb)
}
const normal2 = (s: number, sx: number, sxx: number, sb: number, sxb: number): [number, number] => {
  const det = s * sxx - sx * sx
  return [(sxx * sb - sx * sxb) / det, (s * sxb - sx * sb) / det]
}

export type SketchKind = 'gaussian' | 'sparse'

/** Sketch the rows (1, x_i | b_i) down to s rows, solve the small problem, and return the coefficients and the residual ratio. */
export function sketchSolve(d: LsData, s: number, kind: SketchKind, seed: number): { c: [number, number]; ratio: number } {
  const g = rng(seed * 7919 + s)
  let t0 = 0, t1 = 0, t2 = 0, tb0 = 0, tb1 = 0
  // normal-equation sums of the sketched rows: sum_r (SA)_r^T (SA)_r, which only needs each sketched row
  if (kind === 'gaussian') {
    const sc = 1 / Math.sqrt(s)
    for (let r = 0; r < s; r++) {
      let a0 = 0, a1 = 0, ab = 0
      for (let i = 0; i < LS_M; i++) {
        const w = gaussian(g) * sc
        a0 += w
        a1 += w * d.x[i]
        ab += w * d.b[i]
      }
      t0 += a0 * a0
      t1 += a0 * a1
      t2 += a1 * a1
      tb0 += a0 * ab
      tb1 += a1 * ab
    }
  } else {
    const R0 = new Float64Array(s), R1 = new Float64Array(s), Rb = new Float64Array(s)
    for (let i = 0; i < LS_M; i++) {
      const row = Math.floor(g() * s)
      const sg = g() < 0.5 ? -1 : 1
      R0[row] += sg
      R1[row] += sg * d.x[i]
      Rb[row] += sg * d.b[i]
    }
    for (let r = 0; r < s; r++) {
      t0 += R0[r] * R0[r]
      t1 += R0[r] * R1[r]
      t2 += R1[r] * R1[r]
      tb0 += R0[r] * Rb[r]
      tb1 += R1[r] * Rb[r]
    }
  }
  const c = normal2(t0, t1, t2, tb0, tb1)
  return { c, ratio: residual(d.x, d.b, c) / d.exactRes }
}
