/** Gaussian elimination recorded as a list of frames, for the elimination stepper. Pure and deterministic. */

export type Sys = { key: string; label: string; A: number[][]; b: number[] }

export const SYSTEMS: Sys[] = [
  { key: 'two', label: '2×2, one solution', A: [[2, 1], [1, 3]], b: [5, 10] },
  { key: 'three', label: '3×3, one solution', A: [[2, 1, 1], [4, 3, 3], [8, 7, 9]], b: [7, 19, 49] },
  { key: 'swap', label: '3×3, needs a row swap', A: [[0, 2, 1], [1, 1, 1], [2, 1, 3]], b: [4, 4, 9] },
  { key: 'free', label: '3×3, rank 2, many solutions', A: [[1, 1, 2], [2, 3, 5], [3, 4, 7]], b: [3, 8, 11] },
  { key: 'none', label: '3×3, rank 2, no solution', A: [[1, 1, 2], [2, 3, 5], [3, 4, 7]], b: [3, 8, 12] },
]

export type Mult = { i: number; j: number; v: number }

export type Frame = {
  phase: 'start' | 'swap' | 'eliminate' | 'free' | 'echelon' | 'back'
  /** augmented matrix, m rows of n + 1 numbers */
  m: number[][]
  note: string
  /** pivot columns found so far, and free columns found so far */
  pivots: number[]
  free: number[]
  /** multipliers used so far */
  mults: Mult[]
  /** the pivot cell (row, col) used by this step, if any */
  hot: [number, number] | null
  /** row permutation so far: row k of the current matrix is row perm[k] of the original */
  perm: number[]
  /** unknowns found so far during back-substitution, null when not yet known */
  x: (number | null)[] | null
}

const EPS = 1e-9
export const num = (v: number): string => {
  const r = Math.round(v * 1000) / 1000
  return String(Object.is(r, -0) ? 0 : r)
}
const clean = (v: number) => (Math.abs(v) < EPS ? 0 : v)

export type Summary = { rank: number; pivots: number[]; free: number[]; consistent: boolean; inconsistentRow: number | null }

export function eliminate(sys: Sys, t = 0): { frames: Frame[]; summary: Summary } {
  const m = sys.A.length
  const n = sys.A[0].length
  const M = sys.A.map((r, i) => [...r, sys.b[i]])
  const perm = sys.A.map((_, i) => i)
  const pivots: number[] = []
  const free: number[] = []
  const mults: Mult[] = []
  const frames: Frame[] = []
  const push = (phase: Frame['phase'], note: string, hot: [number, number] | null = null, x: (number | null)[] | null = null) =>
    frames.push({ phase, m: M.map((r) => [...r]), note, pivots: [...pivots], free: [...free], mults: mults.map((u) => ({ ...u })), hot, perm: [...perm], x })
  push('start', 'The augmented matrix [A | b]. Eliminate below each pivot, one column at a time.')
  let row = 0
  for (let col = 0; col < n; col++) {
    let p = -1
    if (row < m) for (let i = row; i < m; i++) if (Math.abs(M[i][col]) > EPS) { p = i; break }
    if (p < 0) {
      free.push(col)
      if (row < m) push('free', `No nonzero entry at or below row ${row + 1} in column ${col + 1}: no pivot, so column ${col + 1} is a free column.`)
      continue
    }
    if (p !== row) {
      ;[M[p], M[row]] = [M[row], M[p]]
      ;[perm[p], perm[row]] = [perm[row], perm[p]]
      push('swap', `The entry at (${row + 1}, ${col + 1}) is 0, so swap R${row + 1} and R${p + 1} to bring up a nonzero pivot.`, [row, col])
    }
    pivots.push(col)
    for (let r = row + 1; r < m; r++) {
      if (Math.abs(M[r][col]) <= EPS) continue
      const f = M[r][col] / M[row][col]
      for (let c = 0; c <= n; c++) M[r][c] = clean(M[r][c] - f * M[row][c])
      M[r][col] = 0
      mults.push({ i: r, j: row, v: f })
      push('eliminate', `R${r + 1} ← R${r + 1} − ${num(f)}·R${row + 1}. Multiplier ℓ${r + 1}${row + 1} = ${num(f)}, pivot ${num(M[row][col])}.`, [row, col])
    }
    row++
  }
  const rank = pivots.length
  let bad: number | null = null
  for (let i = rank; i < m; i++) if (Math.abs(M[i][n]) > EPS) { bad = i; break }
  const summary: Summary = { rank, pivots: [...pivots], free: [...free], consistent: bad === null, inconsistentRow: bad }
  const fcols = free.map((c) => `x${c + 1}`).join(', ')
  let tail: string
  if (bad !== null) tail = `Row ${bad + 1} now reads 0 = ${num(M[bad][n])}, which no x can satisfy: no solution.`
  else if (free.length) tail = `${free.length} free variable${free.length > 1 ? 's' : ''} (${fcols}): set ${free.length > 1 ? 'each' : 'it'} to t and back-substitute.`
  else tail = 'Now back-substitute from the last unknown up.'
  push('echelon', `Elimination is finished: ${rank} pivot${rank === 1 ? '' : 's'}, so rank ${rank}. ${tail}`)
  if (bad === null) {
    const x: (number | null)[] = Array(n).fill(null)
    free.forEach((c) => (x[c] = t))
    for (let k = rank - 1; k >= 0; k--) {
      const pc = pivots[k]
      let rhs = M[k][n]
      const terms: string[] = []
      for (let j = pc + 1; j < n; j++) {
        if (Math.abs(M[k][j]) > EPS) {
          rhs -= M[k][j] * (x[j] as number)
          terms.push(`${num(M[k][j])}·${num(x[j] as number)}`)
        }
      }
      x[pc] = clean(rhs / M[k][pc])
      const top = terms.length ? `(${num(M[k][n])} − ${terms.join(' − ')})` : num(M[k][n])
      push('back', `Row ${k + 1}: x${pc + 1} = ${top} / ${num(M[k][pc])} = ${num(x[pc] as number)}.`, [k, pc], [...x])
    }
  }
  return { frames, summary }
}

/** L from the recorded multipliers (unit diagonal), for a square system. */
export function lowerFromMults(n: number, mults: Mult[]): number[][] {
  const L: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j): number => (i === j ? 1 : 0)))
  for (const u of mults) L[u.i][u.j] = u.v
  return L
}

export const matMul = (A: number[][], B: number[][]): number[][] =>
  A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)))

/** The coefficient part (without b) of an augmented matrix. */
export const coeffs = (aug: number[][]): number[][] => aug.map((r) => r.slice(0, r.length - 1))
