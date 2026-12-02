// Pure math for the A7 widgets: sparsity patterns, symbolic elimination, 2 x 2 Schur complement, bundle adjustment cost model.

/** Cell codes of a block spy plot: 0 empty, 1 camera or pose block, 2 point block, 3 coupling block. */
export type Code = 0 | 1 | 2 | 3
export type Spy = { n: number; sizes: number[]; cells: Code[] }

export type Vis = 'all' | 'local'

/** Which cameras see point p. 'local': a window of three consecutive cameras, sliding along the sequence. */
export function camerasSeeing(p: number, C: number, P: number, vis: Vis): number[] {
  if (vis === 'all') return Array.from({ length: C }, (_, c) => c)
  const w = Math.min(3, C)
  const first = Math.min(Math.floor((p * C) / P), C - w)
  return Array.from({ length: w }, (_, k) => first + k)
}

/** The block pattern of J^T J for bundle adjustment: C cameras (6 parameters), then P points (3 parameters). */
export function baSpy(C: number, P: number, vis: Vis): Spy {
  const n = C + P
  const cells: Code[] = new Array(n * n).fill(0)
  const sizes = [...Array(C).fill(6), ...Array(P).fill(3)]
  for (let c = 0; c < C; c++) cells[c * n + c] = 1
  for (let p = 0; p < P; p++) {
    cells[(C + p) * n + C + p] = 2
    for (const c of camerasSeeing(p, C, P, vis)) {
      cells[c * n + C + p] = 3
      cells[(C + p) * n + c] = 3
    }
  }
  return { n, sizes, cells }
}

/** A chain of n poses, each linked to the next, with an optional loop closure between the first and the last. */
export function chainSpy(n: number, loop: boolean): Spy {
  const cells: Code[] = new Array(n * n).fill(0)
  for (let i = 0; i < n; i++) {
    cells[i * n + i] = 1
    if (i + 1 < n) {
      cells[i * n + i + 1] = 3
      cells[(i + 1) * n + i] = 3
    }
  }
  if (loop && n > 2) {
    cells[n - 1] = 3
    cells[(n - 1) * n] = 3
  }
  return { n, sizes: new Array(n).fill(6), cells }
}

/** The graph Laplacian of a k x k grid (5-point stencil), row-major numbering. */
export function gridSpy(k: number): Spy {
  const n = k * k
  const cells: Code[] = new Array(n * n).fill(0)
  for (let r = 0; r < k; r++)
    for (let c = 0; c < k; c++) {
      const i = r * k + c
      cells[i * n + i] = 1
      if (c + 1 < k) {
        cells[i * n + i + 1] = 3
        cells[(i + 1) * n + i] = 3
      }
      if (r + 1 < k) {
        cells[i * n + i + k] = 3
        cells[(i + k) * n + i] = 3
      }
    }
  return { n, sizes: new Array(n).fill(1), cells }
}

/** Number of non-zero scalar entries, counting each non-zero block at its full size. */
export function scalarNnz(s: Spy): number {
  let t = 0
  for (let i = 0; i < s.n; i++) for (let j = 0; j < s.n; j++) if (s.cells[i * s.n + j]) t += s.sizes[i] * s.sizes[j]
  return t
}
export const scalarDim = (s: Spy) => s.sizes.reduce((a, b) => a + b, 0)

// ---------------------------------------------------------------- symbolic elimination (fill-in)

export type Adj = boolean[][]
export type Preset = 'arrowhead' | 'grid'
export type Ordering = 'natural' | 'reversed' | 'mindegree'

export function presetAdj(p: Preset): Adj {
  if (p === 'arrowhead') {
    const n = 9
    const a: Adj = Array.from({ length: n }, () => new Array(n).fill(false))
    for (let i = 0; i < n; i++) a[i][i] = true
    for (let i = 1; i < n; i++) a[0][i] = a[i][0] = true // hub is variable 0
    return a
  }
  const k = 4
  const n = k * k
  const a: Adj = Array.from({ length: n }, () => new Array(n).fill(false))
  for (let r = 0; r < k; r++)
    for (let c = 0; c < k; c++) {
      const i = r * k + c
      a[i][i] = true
      if (c + 1 < k) a[i][i + 1] = a[i + 1][i] = true
      if (r + 1 < k) a[i][i + k] = a[i + k][i] = true
    }
  return a
}

/** Eliminate variables greedily by smallest current degree (ties by lowest index), tracking fill symbolically. */
export function minDegreeOrder(adj: Adj): number[] {
  const n = adj.length
  const g = adj.map((row) => row.slice())
  const done = new Array(n).fill(false)
  const order: number[] = []
  for (let k = 0; k < n; k++) {
    let best = -1
    let bd = Infinity
    for (let i = 0; i < n; i++) {
      if (done[i]) continue
      let d = 0
      for (let j = 0; j < n; j++) if (j !== i && !done[j] && g[i][j]) d++
      if (d < bd) {
        bd = d
        best = i
      }
    }
    const nb = []
    for (let j = 0; j < n; j++) if (j !== best && !done[j] && g[best][j]) nb.push(j)
    for (const a of nb) for (const b of nb) g[a][b] = true
    done[best] = true
    order.push(best)
  }
  return order
}

export function orderOf(adj: Adj, o: Ordering): number[] {
  const n = adj.length
  const nat = Array.from({ length: n }, (_, i) => i)
  if (o === 'natural') return nat
  if (o === 'reversed') return nat.reverse()
  return minDegreeOrder(adj)
}

export type ElimState = {
  /** matrix in elimination order: entry [a][b] is variable order[a] versus order[b] */
  orig: boolean[][]
  fill: boolean[][]
  eliminated: number
  /** fill entries created by the most recent step, as pairs (a, b) with a < b */
  fresh: [number, number][]
  /** number of off-diagonal fill pairs so far (counting each symmetric pair once) */
  fillCount: number
  origCount: number
}

/** The state after `t` elimination steps. Each step links every pair of remaining neighbours of the pivot. */
export function eliminate(adj: Adj, order: number[], t: number): ElimState {
  const n = adj.length
  const orig: boolean[][] = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => adj[order[a]][order[b]]))
  const cur = orig.map((r) => r.slice())
  const fill: boolean[][] = Array.from({ length: n }, () => new Array(n).fill(false))
  let fresh: [number, number][] = []
  let fillCount = 0
  const steps = Math.min(t, n)
  for (let k = 0; k < steps; k++) {
    fresh = []
    const nb: number[] = []
    for (let j = k + 1; j < n; j++) if (cur[k][j]) nb.push(j)
    for (const a of nb)
      for (const b of nb) {
        if (!cur[a][b]) {
          cur[a][b] = true
          fill[a][b] = true
          if (a < b) {
            fresh.push([a, b])
            fillCount++
          }
        }
      }
  }
  let origCount = 0
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (orig[a][b]) origCount++
  return { orig, fill, eliminated: steps, fresh, fillCount, origCount }
}

// ---------------------------------------------------------------- 2 x 2 symmetric block system

export type Schur2 = { S: number; rhs: number; x: number; y: number; ok: boolean }

/** Solve [[a, b], [b, d]] (x, y) = (f, g) by eliminating y: S = a - b^2 / d, S x = f - b g / d, then back-substitute. */
export function schur2(a: number, b: number, d: number, f: number, g: number): Schur2 {
  if (Math.abs(d) < 1e-9) return { S: NaN, rhs: NaN, x: NaN, y: NaN, ok: false }
  const S = a - (b * b) / d
  const rhs = f - (b * g) / d
  if (Math.abs(S) < 1e-9) return { S, rhs, x: NaN, y: NaN, ok: false }
  const x = rhs / S
  const y = (g - b * x) / d
  return { S, rhs, x, y, ok: true }
}

export type Gauss2 = { pd: boolean; sxx: number; sxy: number; syy: number; margVar: number; condVar: number }

/** Treat [[a, b], [b, d]] as the precision matrix of a zero-mean Gaussian in (x, y). */
export function gauss2(a: number, b: number, d: number): Gauss2 {
  const det = a * d - b * b
  const pd = a > 0 && d > 0 && det > 1e-9
  if (!pd) return { pd, sxx: NaN, sxy: NaN, syy: NaN, margVar: NaN, condVar: NaN }
  const sxx = d / det
  const sxy = -b / det
  const syy = a / det
  return { pd, sxx, sxy, syy, margVar: 1 / (a - (b * b) / d), condVar: 1 / a }
}

// ---------------------------------------------------------------- bundle adjustment cost model

export type BaCost = {
  nCam: number
  nPt: number
  nFull: number
  nnzFull: number
  nnzU: number
  nnzV: number
  nnzW: number
  nnzS: number
  denseFlops: number
  schurFlops: number
  /** camera pairs (i < j) that share a point, i.e. off-diagonal blocks of S */
  coupled: [number, number][]
}

export function baCost(C: number, P: number, vis: Vis): BaCost {
  let sightings = 0
  const pair = new Set<number>()
  let perPoint = 0
  for (let p = 0; p < P; p++) {
    const cams = camerasSeeing(p, C, P, vis)
    const m = cams.length
    sightings += m
    perPoint += 216 * m * m + 108 * m
    for (const a of cams) for (const b of cams) if (a < b) pair.add(a * C + b)
  }
  const nCam = 6 * C
  const nPt = 3 * P
  const nFull = nCam + nPt
  const nnzU = C * 36
  const nnzV = P * 9
  const nnzW = sightings * 18
  const coupled = [...pair].map((k) => [Math.floor(k / C), k % C] as [number, number])
  return {
    nCam,
    nPt,
    nFull,
    nnzFull: nnzU + nnzV + 2 * nnzW,
    nnzU,
    nnzV,
    nnzW,
    nnzS: nnzU + coupled.length * 2 * 36,
    denseFlops: (nFull * nFull * nFull) / 3,
    schurFlops: perPoint + (nCam * nCam * nCam) / 3,
    coupled,
  }
}

/** The 2 cameras, 3 points, scalar-block example worked by hand in the lesson. */
export const HAND = {
  U: [
    [3, 0],
    [0, 3],
  ],
  W: [
    [1, 1, 0],
    [1, 0, 1],
  ],
  V: [2, 1, 1],
  ec: [3, 1],
  ep: [2, 1, 2],
}

/** Solve the hand example by the reduced camera system. Returns S, reduced rhs, camera step, point step. */
export function handSolve() {
  const { U, W, V, ec, ep } = HAND
  const S = [0, 1].map((i) => [0, 1].map((j) => U[i][j] - [0, 1, 2].reduce((s, p) => s + (W[i][p] * W[j][p]) / V[p], 0)))
  const r = [0, 1].map((i) => ec[i] - [0, 1, 2].reduce((s, p) => s + (W[i][p] * ep[p]) / V[p], 0))
  const det = S[0][0] * S[1][1] - S[0][1] * S[1][0]
  const dc = [(S[1][1] * r[0] - S[0][1] * r[1]) / det, (-S[1][0] * r[0] + S[0][0] * r[1]) / det]
  const dp = [0, 1, 2].map((p) => (ep[p] - W[0][p] * dc[0] - W[1][p] * dc[1]) / V[p])
  return { S, r, dc, dp }
}
