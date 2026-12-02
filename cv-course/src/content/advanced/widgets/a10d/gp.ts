import { gaussian, rng } from '../../../../components/geom'

/** A 1D stand-in for a scene: a function on [0, 1] seen through a few observed points. */
export const NG = 60
export const grid: number[] = Array.from({ length: NG }, (_, i) => i / (NG - 1))
/** The hidden scene value, used only to generate the observations. */
export const truth = (x: number): number => 0.9 * Math.sin(2 * Math.PI * x) + 0.3 * Math.cos(5 * x)
/** Order in which viewpoints are added. */
export const OBS_ORDER = [0.1, 0.9, 0.5, 0.3, 0.7, 0.2, 0.8, 0.4]

const rbf = (a: number, b: number, ell: number) => Math.exp(-0.5 * ((a - b) / ell) ** 2)

function solve(A: number[][], B: number[][]): number[][] {
  // Gauss-Jordan for small SPD systems (n <= 8): returns A^{-1} B.
  const n = A.length
  const M = A.map((r, i) => [...r, ...B[i]])
  for (let i = 0; i < n; i++) {
    let p = i
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r
    ;[M[i], M[p]] = [M[p], M[i]]
    const d = M[i][i]
    for (let j = 0; j < M[i].length; j++) M[i][j] /= d
    for (let r = 0; r < n; r++) {
      if (r === i) continue
      const f = M[r][i]
      for (let j = 0; j < M[r].length; j++) M[r][j] -= f * M[i][j]
    }
  }
  return M.map((r) => r.slice(n))
}

function cholesky(S: number[][]): number[][] {
  const n = S.length
  const L = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = S[i][j]
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j]
    }
  }
  return L
}

export type Posterior = { mean: number[]; sd: number[]; samples: number[][]; obsX: number[]; obsY: number[] }

/** GP posterior with an RBF kernel (prior variance 1, length scale ell) after observing the first n points. */
export function posterior(n: number, ell: number, nSamples = 3, seed = 3): Posterior {
  const obsX = OBS_ORDER.slice(0, n)
  const obsY = obsX.map(truth)
  const noise = 1e-4
  const K = obsX.map((a, i) => obsX.map((b, j) => rbf(a, b, ell) + (i === j ? noise : 0)))
  const Ks = grid.map((g) => obsX.map((b) => rbf(g, b, ell))) // (NG, n)
  const KinvKsT = solve(K, Ks[0].map((_, j) => Ks.map((r) => r[j]))) // (n, NG)
  const Kinvy = solve(K, obsY.map((v) => [v])).map((r) => r[0])
  const mean = Ks.map((r) => r.reduce((a, v, j) => a + v * Kinvy[j], 0))
  const cov = grid.map((a, i) =>
    grid.map((b, j) => {
      let c = rbf(a, b, ell)
      for (let k = 0; k < n; k++) c -= Ks[i][k] * KinvKsT[k][j]
      return c + (i === j ? 1e-6 : 0)
    }),
  )
  const sd = cov.map((r, i) => Math.sqrt(Math.max(r[i], 0)))
  const L = cholesky(cov)
  const r = rng(seed)
  const samples = Array.from({ length: nSamples }, () => {
    const z = grid.map(() => gaussian(r))
    return mean.map((m, i) => m + L[i].reduce((a, v, k) => a + v * z[k], 0))
  })
  return { mean, sd, samples, obsX, obsY }
}
