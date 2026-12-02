// Pure math for the D1 widgets. Matrices are arrays of rows. Conventions: OpenCV camera axes, X_c = R X + t, C = -R^T t.
export type V3 = [number, number, number]
export type Mat = number[][]

export const D2R = Math.PI / 180

export const matMul = (a: Mat, b: Mat): Mat => a.map((row) => b[0].map((_, j) => row.reduce((s, v, k) => s + v * b[k][j], 0)))
export const transpose = (a: Mat): Mat => a[0].map((_, j) => a.map((r) => r[j]))
export const matVec = (a: Mat, v: number[]): number[] => a.map((r) => r.reduce((s, x, k) => s + x * v[k], 0))
export const eye = (n: number): Mat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
export const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const det3 = (m: Mat) =>
  m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
export const maxAbsDiff = (a: number[][], b: number[][]) => Math.max(...a.flatMap((r, i) => r.map((v, j) => Math.abs(v - b[i][j]))))

/** Rotation matrix of the rotation vector omega (radians), Rodrigues' formula. */
export function rodrigues(w: V3): Mat {
  const th = Math.hypot(w[0], w[1], w[2])
  if (th < 1e-12) return eye(3)
  const [x, y, z] = [w[0] / th, w[1] / th, w[2] / th]
  const c = Math.cos(th)
  const s = Math.sin(th)
  const k = 1 - c
  return [
    [c + x * x * k, x * y * k - z * s, x * z * k + y * s],
    [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
    [z * x * k - y * s, z * y * k + x * s, c + z * z * k],
  ]
}

export const intrinsics = (fx: number, fy: number, cx: number, cy: number, skew = 0): Mat => [
  [fx, skew, cx],
  [0, fy, cy],
  [0, 0, 1],
]

/** P = K [R | t], 3 by 4. */
export const projectionMatrix = (K: Mat, R: Mat, t: V3): Mat => {
  const KR = matMul(K, R)
  const Kt = matVec(K, t)
  return KR.map((r, i) => [...r, Kt[i]])
}

/** Camera that stands at C and turns by `yaw` degrees about the world Y axis (Y points down). Returns R and t = -R C. */
export function yawCamera(C: V3, yawDeg: number): { R: Mat; t: V3 } {
  const a = yawDeg * D2R
  const R: Mat = [
    [Math.cos(a), 0, -Math.sin(a)],
    [0, 1, 0],
    [Math.sin(a), 0, Math.cos(a)],
  ]
  const Rc = matVec(R, C)
  return { R, t: [-Rc[0], -Rc[1], -Rc[2]] }
}

export type Projected = { u: number; v: number; depth: number; front: boolean }
/** x ~ P X, then divide by the last entry. */
export function project(P: Mat, X: V3): Projected {
  const h = matVec(P, [X[0], X[1], X[2], 1])
  const depth = h[2]
  return { u: h[0] / depth, v: h[1] / depth, depth, front: depth > 1e-9 }
}

/** The camera center as the null vector of P, by signed 3 by 3 minors: C~_i = (-1)^i det(P without column i). */
export function nullVector(P: Mat): number[] {
  const cols = (skip: number) => P.map((r) => r.filter((_, j) => j !== skip))
  return [0, 1, 2, 3].map((i) => (i % 2 === 0 ? 1 : -1) * det3(cols(i)))
}

/** RQ factorization M = K R by Givens rotations on the columns: K upper triangular, R orthogonal. Signs are not fixed here. */
export function rq3(M: Mat): { K: Mat; R: Mat } {
  let A = M.map((r) => [...r])
  let Q = eye(3)
  const zero = (r: number, c: number, j: number) => {
    const a = A[r][c]
    const b = A[r][j]
    const h = Math.hypot(a, b)
    if (h < 1e-300) return
    const G = eye(3)
    G[c][c] = b / h
    G[j][c] = -a / h
    G[c][j] = a / h
    G[j][j] = b / h
    A = matMul(A, G)
    Q = matMul(Q, G)
  }
  zero(2, 1, 2)
  zero(2, 0, 2)
  zero(1, 0, 1)
  return { K: A, R: transpose(Q) }
}

export type Decomposition = { sign: 1 | -1; scale: number; C: V3; K: Mat; R: Mat; t: V3 }

/** Back substitution for an upper-triangular system K t = b. */
export function solveUpper(K: Mat, b: number[]): number[] {
  const x = [0, 0, 0]
  for (let i = 2; i >= 0; i--) {
    let s = b[i]
    for (let j = i + 1; j < 3; j++) s -= K[i][j] * x[j]
    x[i] = s / K[i][i]
  }
  return x
}

/** Full recovery: C from the null vector, K and R from RQ of the left block, t from a triangular solve. */
export function decompose(P: Mat): Decomposition {
  const Ct = nullVector(P)
  const C: V3 = [Ct[0] / Ct[3], Ct[1] / Ct[3], Ct[2] / Ct[3]]
  const M = P.map((r) => r.slice(0, 3))
  const sign: 1 | -1 = det3(M) < 0 ? -1 : 1 // make det R = +1
  const Ms = M.map((r) => r.map((v) => v * sign))
  const p4 = P.map((r) => r[3] * sign)
  let { K, R } = rq3(Ms)
  const d = [0, 1, 2].map((i) => (K[i][i] < 0 ? -1 : 1))
  K = K.map((r) => r.map((v, j) => v * d[j]))
  R = R.map((r, i) => r.map((v) => v * d[i]))
  const t = solveUpper(K, p4) as V3
  const scale = K[2][2]
  K = K.map((r) => r.map((v) => v / scale))
  return { sign, scale, C, K, R, t }
}

/** Clip the line p + s d to the box, returning two end points or null. */
export function clipLine(p: [number, number], d: [number, number], box: { x0: number; y0: number; x1: number; y1: number }): [[number, number], [number, number]] | null {
  let lo = -1e9
  let hi = 1e9
  const slab = (p0: number, d0: number, a: number, b: number) => {
    if (Math.abs(d0) < 1e-12) return p0 >= a && p0 <= b
    const s1 = (a - p0) / d0
    const s2 = (b - p0) / d0
    lo = Math.max(lo, Math.min(s1, s2))
    hi = Math.min(hi, Math.max(s1, s2))
    return true
  }
  if (!slab(p[0], d[0], box.x0, box.x1) || !slab(p[1], d[1], box.y0, box.y1) || lo > hi) return null
  return [
    [p[0] + lo * d[0], p[1] + lo * d[1]],
    [p[0] + hi * d[0], p[1] + hi * d[1]],
  ]
}

/** The ray of pixel (u, v) in world coordinates: the point at camera depth Z. */
export function rayPoint(K: Mat, R: Mat, C: V3, u: number, v: number, Z: number): V3 {
  const fx = K[0][0]
  const fy = K[1][1]
  const xc: V3 = [((u - K[0][2]) / fx) * Z, ((v - K[1][2]) / fy) * Z, Z]
  const w = matVec(transpose(R), xc)
  return [C[0] + w[0], C[1] + w[1], C[2] + w[2]]
}

// ---- DLT ----

/** One-sided Jacobi SVD of an m by n matrix (m >= n). Returns singular values (descending) and V as an n by n matrix with the right singular vectors as columns. */
export function jacobiSvd(A: Mat): { s: number[]; V: Mat } {
  const n = A[0].length
  const U = A.map((r) => [...r])
  const V = eye(n)
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        let a = 0
        let b = 0
        let g = 0
        for (const r of U) {
          a += r[p] * r[p]
          b += r[q] * r[q]
          g += r[p] * r[q]
        }
        if (Math.abs(g) <= 1e-15 * Math.sqrt(a * b) || g === 0) continue
        off = Math.max(off, Math.abs(g) / Math.sqrt(a * b))
        const zeta = (b - a) / (2 * g)
        const tt = Math.sign(zeta || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta))
        const c = 1 / Math.sqrt(1 + tt * tt)
        const s = c * tt
        for (const r of U) {
          const x = r[p]
          r[p] = c * x - s * r[q]
          r[q] = s * x + c * r[q]
        }
        for (const r of V) {
          const x = r[p]
          r[p] = c * x - s * r[q]
          r[q] = s * x + c * r[q]
        }
      }
    }
    if (off < 1e-14) break
  }
  const norms = Array.from({ length: n }, (_, j) => Math.sqrt(U.reduce((s, r) => s + r[j] * r[j], 0)))
  const order = norms.map((_, j) => j).sort((i, j) => norms[j] - norms[i])
  return { s: order.map((j) => norms[j]), V: V.map((r) => order.map((j) => r[j])) }
}

/** Shift to zero mean and scale to mean distance sqrt(d): returns the (d+1) by (d+1) similarity T with x_norm = T x. */
export function normalizer(pts: number[][]): Mat {
  const d = pts[0].length
  const c = Array.from({ length: d }, (_, k) => pts.reduce((s, p) => s + p[k], 0) / pts.length)
  const dist = pts.reduce((s, p) => s + Math.hypot(...p.map((x, k) => x - c[k])), 0) / pts.length
  const s = Math.sqrt(d) / dist
  const T = eye(d + 1)
  for (let k = 0; k < d; k++) {
    T[k][k] = s
    T[k][d] = -s * c[k]
  }
  return T
}

const inv3 = (m: Mat): Mat => {
  const dt = det3(m)
  const c = (i: number, j: number) => {
    const r = [0, 1, 2].filter((x) => x !== i)
    const q = [0, 1, 2].filter((x) => x !== j)
    return (((i + j) % 2 === 0 ? 1 : -1) * (m[r[0]][q[0]] * m[r[1]][q[1]] - m[r[0]][q[1]] * m[r[1]][q[0]])) / dt
  }
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => c(j, i)))
}

export type DltResult = { P: Mat; s: number[] }
/** Direct linear transform. X is n by 3, uv is n by 2. Returns P scaled to unit Frobenius norm, and all singular values of A. */
export function dlt(X: number[][], uv: number[][], normalize: boolean): DltResult {
  const n = X.length
  const Tx = normalize ? normalizer(X) : eye(4)
  const Tu = normalize ? normalizer(uv) : eye(3)
  const A: Mat = []
  for (let i = 0; i < n; i++) {
    const xh = matVec(Tx, [...X[i], 1])
    const [u, v, w] = matVec(Tu, [...uv[i], 1])
    A.push([0, 0, 0, 0, ...xh.map((x) => -w * x), ...xh.map((x) => v * x)])
    A.push([...xh.map((x) => w * x), 0, 0, 0, 0, ...xh.map((x) => -u * x)])
  }
  const { s, V } = jacobiSvd(A)
  const p = V.map((r) => r[11])
  const Pn: Mat = [p.slice(0, 4), p.slice(4, 8), p.slice(8, 12)]
  const P = matMul(matMul(inv3(Tu), Pn), Tx)
  const f = Math.sqrt(P.flat().reduce((a, b) => a + b * b, 0))
  return { P: P.map((r) => r.map((v) => v / f)), s }
}

export const rmsReprojection = (P: Mat, X: number[][], uv: number[][]) => {
  let s = 0
  X.forEach((x, i) => {
    const q = project(P, x as V3)
    s += (q.u - uv[i][0]) ** 2 + (q.v - uv[i][1]) ** 2
  })
  return Math.sqrt(s / X.length)
}

export const centerOf = (P: Mat): V3 => {
  const c = nullVector(P)
  return [c[0] / c[3], c[1] / c[3], c[2] / c[3]]
}
