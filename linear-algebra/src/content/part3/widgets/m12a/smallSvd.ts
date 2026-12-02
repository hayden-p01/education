export type M = number[][]

export const MATS: { id: string; label: string; m: M }[] = [
  // 4x5 of rank 2: B (4x2) times C (2x5)
  { id: 'wide', label: '4×5, rank 2', m: mulM([[1, 0], [0, 1], [1, 1], [2, -1]], [[1, 2, 0, 1, 3], [0, 1, 1, -1, 2]]) },
  { id: 'tall', label: '5×3, rank 3', m: [[2, 0, 1], [0, 1, 1], [1, 1, 0], [3, 1, 1], [0, 2, 1]] },
  { id: 'sq', label: '4×4, rank 3', m: mulM([[1, 2, 0], [0, 1, 1], [2, 0, 1], [1, 1, 1]], [[1, 0, 2, 1], [0, 3, 1, 0], [1, 1, 0, 2]]) },
]

export function mulM(a: M, b: M): M {
  return a.map((row) => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)))
}
export const transposeM = (a: M): M => a[0].map((_, j) => a.map((r) => r[j]))

/** Symmetric eigen-decomposition by cyclic Jacobi. Returns eigenvalues and eigenvectors as columns of V. */
function jacobiEigen(S: M): { w: number[]; V: M } {
  const n = S.length
  const A = S.map((r) => r.slice())
  const V: M = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)))
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q]
    if (off < 1e-26) break
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q])
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const akp = A[k][p]
          const akq = A[k][q]
          A[k][p] = c * akp - s * akq
          A[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k]
          const aqk = A[q][k]
          A[p][k] = c * apk - s * aqk
          A[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k][p]
          const vkq = V[k][q]
          V[k][p] = c * vkp - s * vkq
          V[k][q] = s * vkp + c * vkq
        }
      }
  }
  return { w: A.map((r, i) => r[i]), V }
}

export type SvdSmall = { U: M; s: number[]; V: M; rank: number }

/** Full SVD of a small matrix via eigh(AtA). U is m x n (columns beyond the rank are zero), V is n x n, s has n entries sorted descending. */
export function svdSmall(A: M): SvdSmall {
  const m = A.length
  const n = A[0].length
  const { w, V } = jacobiEigen(mulM(transposeM(A), A))
  const order = w.map((_, i) => i).sort((i, j) => w[j] - w[i])
  const s = order.map((i) => Math.sqrt(Math.max(0, w[i])))
  const Vs = V.map((row) => order.map((i) => row[i]))
  const tol = 1e-7 * Math.max(1, s[0])
  const U: M = Array.from({ length: m }, () => Array(n).fill(0))
  let rank = 0
  for (let j = 0; j < n; j++) {
    if (s[j] <= tol) {
      s[j] = 0
      continue
    }
    rank++
    for (let i = 0; i < m; i++) U[i][j] = A[i].reduce((acc, x, k) => acc + x * Vs[k][j], 0) / s[j]
  }
  return { U, s, V: Vs, rank }
}

/** Sum of the first k rank-1 pieces sigma_i u_i v_i^T. */
export function partialSum(f: SvdSmall, k: number): M {
  const m = f.U.length
  const n = f.V.length
  return Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => f.s.slice(0, k).reduce((acc, sg, t) => acc + sg * f.U[i][t] * f.V[j][t], 0)))
}

export const frob = (a: M): number => Math.sqrt(a.reduce((s, r) => s + r.reduce((t, x) => t + x * x, 0), 0))
export const subM = (a: M, b: M): M => a.map((r, i) => r.map((x, j) => x - b[i][j]))
