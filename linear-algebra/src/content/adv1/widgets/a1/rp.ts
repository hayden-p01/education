import { gaussian, rng } from '../../../../components'

export type Kind = 'gaussian' | 'sign'
export type V3 = [number, number, number]

/** Dasgupta-Gupta (2.1), truncated like sklearn.random_projection.johnson_lindenstrauss_min_dim. */
export function jlMinDim(n: number, eps: number): number {
  return Math.floor((4 * Math.log(n)) / ((eps * eps) / 2 - (eps * eps * eps) / 3))
}

const kReal = (n: number, e: number) => (4 * Math.log(n)) / ((e * e) / 2 - (e * e * e) / 3)

/** Inverse of (2.1): the distortion the bound promises at k dimensions (bisection, clamped to 0.001 to 0.999). */
export function jlEps(n: number, k: number): number {
  let lo = 0.001
  let hi = 0.999
  if (k >= kReal(n, lo)) return lo
  if (k <= kReal(n, hi)) return hi
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (kReal(n, mid) > k) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** One entry of a projection matrix, before the 1/sqrt(k) scale. */
export function entry(r: () => number, kind: Kind): number {
  return kind === 'sign' ? (r() < 0.5 ? -1 : 1) : gaussian(r)
}

/** kmax rows of length d, row-major. Rows are nested: the first k rows are a valid k-row matrix. */
export function makeRows(kmax: number, d: number, seed: number, kind: Kind): Float64Array {
  const r = rng(seed)
  const G = new Float64Array(kmax * d)
  for (let i = 0; i < G.length; i++) G[i] = entry(r, kind)
  return G
}

/** n points in d dimensions: six clusters with different spreads, so pair distances vary. Row-major n*d. */
export function clusterCloud(n: number, d: number, seed: number): Float64Array {
  const r = rng(seed)
  const centers = Array.from({ length: 6 }, () => Float64Array.from({ length: d }, () => gaussian(r)))
  const spread = [0.3, 0.5, 0.7, 0.9, 1.1, 1.3]
  const X = new Float64Array(n * d)
  for (let i = 0; i < n; i++) {
    const c = i % 6
    for (let j = 0; j < d; j++) X[i * d + j] = centers[c][j] + spread[c] * gaussian(r)
  }
  return X
}

export const pairCount = (n: number) => (n * (n - 1)) / 2

/** Squared distances of all pairs (a<b), pair index in lexicographic order. */
export function sqDists(X: Float64Array, n: number, d: number): Float64Array {
  const out = new Float64Array(pairCount(n))
  let p = 0
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      let s = 0
      for (let j = 0; j < d; j++) {
        const t = X[a * d + j] - X[b * d + j]
        s += t * t
      }
      out[p++] = s
    }
  return out
}

/** proj[i*n + a] = (row i of G) . (point a). */
export function rowProjections(X: Float64Array, n: number, d: number, G: Float64Array, kmax: number): Float64Array {
  const proj = new Float64Array(kmax * n)
  for (let i = 0; i < kmax; i++)
    for (let a = 0; a < n; a++) {
      let s = 0
      for (let j = 0; j < d; j++) s += G[i * d + j] * X[a * d + j]
      proj[i * n + a] = s
    }
  return proj
}

/** cum[(k-1)*P + p] = sum over the first k rows of (projected difference)^2 for pair p. */
export function cumulative(proj: Float64Array, n: number, kmax: number): Float64Array {
  const P = pairCount(n)
  const cum = new Float64Array(kmax * P)
  const run = new Float64Array(P)
  for (let i = 0; i < kmax; i++) {
    let p = 0
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b < n; b++) {
        const t = proj[i * n + a] - proj[i * n + b]
        run[p] += t * t
        cum[i * P + p] = run[p]
        p++
      }
  }
  return cum
}

/** Squared-distance ratios ||f(x)-f(z)||^2 / ||x-z||^2 at k rows, with the 1/sqrt(k) scale applied. */
export function ratiosAt(cum: Float64Array, orig: Float64Array, k: number): Float64Array {
  const P = orig.length
  const out = new Float64Array(P)
  for (let p = 0; p < P; p++) out[p] = cum[(k - 1) * P + p] / (k * orig[p])
  return out
}

export function summarize(ratios: Float64Array, eps = 0.1) {
  let mn = Infinity
  let mx = -Infinity
  let out = 0
  for (const r of ratios) {
    if (r < mn) mn = r
    if (r > mx) mx = r
    if (Math.abs(r - 1) > eps) out++
  }
  return { min: mn, max: mx, worst: Math.max(Math.abs(mn - 1), Math.abs(mx - 1)), outside: out / ratios.length }
}

/** worst[k-1] = largest |ratio - 1| over all pairs when the first k rows are used. */
export function worstByK(proj: Float64Array, n: number, kmax: number, orig: Float64Array): Float64Array {
  const P = orig.length
  const run = new Float64Array(P)
  const worst = new Float64Array(kmax)
  for (let i = 0; i < kmax; i++) {
    let p = 0
    let w = 0
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b < n; b++) {
        const t = proj[i * n + a] - proj[i * n + b]
        run[p] += t * t
        const dev = Math.abs(run[p] / ((i + 1) * orig[p]) - 1)
        if (dev > w) w = dev
        p++
      }
    worst[i] = w
  }
  return worst
}

/** Smallest k (1-based) whose worst distortion is at most eps, or null. */
export function firstKBelow(worst: Float64Array, eps: number): number | null {
  for (let k = 0; k < worst.length; k++) if (worst[k] <= eps) return k + 1
  return null
}

/** Fraction of random hyperplane normals (angles phi) that put x = (1,0) and z = (cos t, sin t) on opposite sides. */
export function separatingMask(theta: number, phis: ArrayLike<number>, m: number): boolean[] {
  const out: boolean[] = []
  for (let i = 0; i < m; i++) {
    const a = Math.cos(phis[i])
    const b = Math.cos(phis[i] - theta)
    out.push(a >= 0 !== b >= 0)
  }
  return out
}

export function randomAngles(count: number, seed: number): Float64Array {
  const r = rng(seed)
  return Float64Array.from({ length: count }, () => 2 * Math.PI * r())
}

/* ---------- 3D cloud, PCA and random subspace ---------- */

const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const norm3 = (a: V3) => Math.hypot(a[0], a[1], a[2])
const unit3 = (a: V3): V3 => {
  const n = norm3(a)
  return [a[0] / n, a[1] / n, a[2] / n]
}

/** A cloud near a tilted plane (structured) or a round ball (isotropic), centred. Same total variance in both cases. */
export function planeCloud(n: number, seed: number, isotropic: boolean): { pts: V3[]; along: number[] } {
  const r = rng(seed)
  const u1 = unit3([0.8, 0.36, 0.48])
  let t: V3 = [0, 0, 1]
  const c = dot3(t, u1)
  t = [t[0] - c * u1[0], t[1] - c * u1[1], t[2] - c * u1[2]]
  const u2 = unit3(t)
  const pts: V3[] = []
  const along: number[] = []
  for (let i = 0; i < n; i++) {
    const a = gaussian(r)
    const b = 0.55 * gaussian(r)
    const e: V3 = [gaussian(r), gaussian(r), gaussian(r)]
    const s = isotropic ? 0.67 : 0.12
    const p: V3 = isotropic
      ? [s * e[0], s * e[1], s * e[2]]
      : [a * u1[0] + b * u2[0] + s * e[0], a * u1[1] + b * u2[1] + s * e[1], a * u1[2] + b * u2[2] + s * e[2]]
    pts.push(p)
    along.push(isotropic ? p[0] : a)
  }
  const m: V3 = [0, 0, 0]
  for (const p of pts) for (let j = 0; j < 3; j++) m[j] += p[j] / n
  return { pts: pts.map((p) => [p[0] - m[0], p[1] - m[1], p[2] - m[2]] as V3), along }
}

/** Eigenvectors of a symmetric 3x3 matrix by Jacobi rotations, sorted by decreasing eigenvalue. */
export function eigSym3(A: number[][]): { values: number[]; vectors: V3[] } {
  const a = A.map((r) => r.slice())
  const v = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  for (let sweep = 0; sweep < 40; sweep++) {
    let off = 0
    for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) off += a[p][q] * a[p][q]
    if (off < 1e-22) break
    for (let p = 0; p < 3; p++)
      for (let q = p + 1; q < 3; q++) {
        if (Math.abs(a[p][q]) < 1e-300) continue
        const th = (a[q][q] - a[p][p]) / (2 * a[p][q])
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < 3; k++) {
          const akp = a[k][p]
          const akq = a[k][q]
          a[k][p] = c * akp - s * akq
          a[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < 3; k++) {
          const apk = a[p][k]
          const aqk = a[q][k]
          a[p][k] = c * apk - s * aqk
          a[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < 3; k++) {
          const vkp = v[k][p]
          const vkq = v[k][q]
          v[k][p] = c * vkp - s * vkq
          v[k][q] = s * vkp + c * vkq
        }
      }
  }
  const idx = [0, 1, 2].sort((i, j) => a[j][j] - a[i][i])
  return { values: idx.map((i) => a[i][i]), vectors: idx.map((i) => [v[0][i], v[1][i], v[2][i]] as V3) }
}

export function pcaRows(pts: V3[], k: number): V3[] {
  const n = pts.length
  const C = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (const p of pts) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += (p[i] * p[j]) / n
  return eigSym3(C).vectors.slice(0, k)
}

/** k orthonormal random directions in R^3 (Gram-Schmidt on Gaussian vectors): a random k-dimensional subspace. */
export function randomSubspaceRows(k: number, seed: number): V3[] {
  const r = rng(seed * 7919 + 13)
  const rows: V3[] = []
  while (rows.length < k) {
    let g: V3 = [gaussian(r), gaussian(r), gaussian(r)]
    for (const q of rows) {
      const c = dot3(g, q)
      g = [g[0] - c * q[0], g[1] - c * q[1], g[2] - c * q[2]]
    }
    if (norm3(g) > 1e-6) rows.push(unit3(g))
  }
  return rows
}

export function applyRows(rows: V3[], p: V3, scale: number): number[] {
  return rows.map((q) => scale * dot3(q, p))
}

export type ProjStats = { kept: number; recon: number; minRatio: number; maxRatio: number; worst: number }

/** Quality of the map x -> scale * Q x. kept = variance fraction, recon = RMS distance to the subspace, ratios = distance ratios. */
export function projStats(pts: V3[], rows: V3[], scale: number): ProjStats {
  const n = pts.length
  let tot = 0
  let keep = 0
  for (const p of pts) {
    tot += dot3(p, p)
    for (const q of rows) keep += dot3(q, p) ** 2
  }
  let mn = Infinity
  let mx = -Infinity
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      const dlt: V3 = [pts[a][0] - pts[b][0], pts[a][1] - pts[b][1], pts[a][2] - pts[b][2]]
      let s = 0
      for (const q of rows) s += dot3(q, dlt) ** 2
      const ratio = (scale * Math.sqrt(s)) / norm3(dlt)
      if (ratio < mn) mn = ratio
      if (ratio > mx) mx = ratio
    }
  return { kept: keep / tot, recon: Math.sqrt((tot - keep) / n), minRatio: mn, maxRatio: mx, worst: Math.max(Math.abs(mn - 1), Math.abs(mx - 1)) }
}
