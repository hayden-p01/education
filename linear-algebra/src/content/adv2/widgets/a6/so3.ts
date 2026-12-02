// Pure 3D rotation math for the A6 widgets. Matrices are row-major 9-tuples, vectors are 3-tuples.
// Conventions follow docs/CONVENTIONS.md: columns are vectors, R acts on the left, R <- R Exp(delta).

export type V3 = readonly [number, number, number]
export type M3 = readonly [number, number, number, number, number, number, number, number, number]

export const I3: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1]

export const mul3 = (a: M3, b: M3): M3 => {
  const o = new Array<number>(9).fill(0)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) o[3 * i + j] += a[3 * i + k] * b[3 * k + j]
  return o as unknown as M3
}
export const apply3 = (m: M3, v: V3): V3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
]
export const transpose3 = (m: M3): M3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
export const add3 = (a: M3, b: M3): M3 => a.map((x, i) => x + b[i]) as unknown as M3
export const scale3 = (a: M3, s: number): M3 => a.map((x) => x * s) as unknown as M3
export const det3 = (m: M3): number => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6])
export const fro = (m: readonly number[]): number => Math.sqrt(m.reduce((s, x) => s + x * x, 0))
export const norm3 = (v: V3): number => Math.hypot(v[0], v[1], v[2])
export const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** The hat map: [w]x v = w x v. */
export const hat = (w: V3): M3 => [0, -w[2], w[1], w[2], 0, -w[0], -w[1], w[0], 0]
/** The vee map, the inverse of hat (reads the skew part of a matrix). */
export const vee = (m: M3): V3 => [(m[7] - m[5]) / 2, (m[2] - m[6]) / 2, (m[3] - m[1]) / 2]

/** Orthogonality error ||R^T R - I||_F. */
export const orthErr = (R: M3): number => fro(add3(mul3(transpose3(R), R), scale3(I3, -1)))

/** Rodrigues' formula: Exp(w) = I + sin(t) K + (1 - cos(t)) K^2 with K = [w/t]x and t = |w|. */
export function Exp(w: V3): M3 {
  const t = norm3(w)
  const K = hat(w)
  const K2 = mul3(K, K)
  // coefficients of [w]x and [w]x^2, with Taylor forms near t = 0
  const a = t < 1e-6 ? 1 - (t * t) / 6 : Math.sin(t) / t
  const b = t < 1e-4 ? 0.5 - (t * t) / 24 : (1 - Math.cos(t)) / (t * t)
  return add3(add3(I3, scale3(K, a)), scale3(K2, b))
}

/** Log: the axis-angle vector with angle in [0, pi]. Near pi it reads the axis from the symmetric part. */
export function Log(R: M3): V3 {
  const c = Math.min(1, Math.max(-1, (R[0] + R[4] + R[8] - 1) / 2))
  const th = Math.acos(c)
  if (th < 1e-8) return vee(R)
  if (Math.PI - th < 1e-3) {
    // R = 2 n n^T - I near pi: take the largest diagonal entry of (R + I) / 2
    const B = scale3(add3(R, I3), 0.5)
    const d = [B[0], B[4], B[8]]
    const k = d.indexOf(Math.max(...d))
    const col: V3 = [B[k], B[3 + k], B[6 + k]]
    const n = norm3(col)
    const u: V3 = [col[0] / n, col[1] / n, col[2] / n]
    // sign from the skew part when it is not exactly zero
    const s = vee(R)
    const sign = u[0] * s[0] + u[1] * s[1] + u[2] * s[2] < 0 ? -1 : 1
    return [sign * u[0] * th, sign * u[1] * th, sign * u[2] * th]
  }
  const s = vee(R) // = sin(th) * n
  const f = th / Math.sin(th)
  return [s[0] * f, s[1] * f, s[2] * f]
}

export const rotZ = (a: number): M3 => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1]
export const rotY = (a: number): M3 => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)]
export const rotX = (a: number): M3 => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)]

/** Euler angles in the ZYX convention: R = Rz(yaw) Ry(pitch) Rx(roll). */
export const fromEuler = (yaw: number, pitch: number, roll: number): M3 => mul3(rotZ(yaw), mul3(rotY(pitch), rotX(roll)))
export function toEuler(R: M3): { yaw: number; pitch: number; roll: number } {
  const pitch = Math.asin(Math.min(1, Math.max(-1, -R[6])))
  if (Math.abs(R[6]) > 1 - 1e-12) return { yaw: Math.atan2(-R[1], R[4]), pitch, roll: 0 } // locked: roll folded into yaw
  return { yaw: Math.atan2(R[3], R[0]), pitch, roll: Math.atan2(R[7], R[8]) }
}
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * Euler-angle sensitivity: nudge the orientation by a small body rotation of `eps` radians about its x axis
 * and about its y axis, convert back to Euler angles, and return the largest angle change as a ratio to eps.
 * Near pitch = 90 degrees this blows up like 1 / cos(pitch).
 */
export function eulerGain(yaw: number, pitch: number, roll: number, eps = 0.01): number {
  const R = fromEuler(yaw, pitch, roll)
  const e0 = toEuler(R)
  let worst = 0
  for (const w of [[eps, 0, 0], [0, 0, eps]] as V3[]) {
    const e1 = toEuler(mul3(R, Exp(w)))
    worst = Math.max(worst, Math.abs(wrap(e1.yaw - e0.yaw)), Math.abs(wrap(e1.roll - e0.roll)), Math.abs(e1.pitch - e0.pitch))
  }
  return worst / eps
}

/** Solve the 3x3 system A x = b by Gaussian elimination with partial pivoting. */
export function solve3(A: M3, b: V3): V3 {
  const m = [
    [A[0], A[1], A[2], b[0]],
    [A[3], A[4], A[5], b[1]],
    [A[6], A[7], A[8], b[2]],
  ]
  for (let c = 0; c < 3; c++) {
    let p = c
    for (let r = c + 1; r < 3; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r
    ;[m[c], m[p]] = [m[p], m[c]]
    for (let r = c + 1; r < 3; r++) {
      const f = m[r][c] / m[c][c]
      for (let k = c; k < 4; k++) m[r][k] -= f * m[c][k]
    }
  }
  const x = [0, 0, 0]
  for (let r = 2; r >= 0; r--) {
    let s = m[r][3]
    for (let k = r + 1; k < 3; k++) s -= m[r][k] * x[k]
    x[r] = s / m[r][r]
  }
  return x as unknown as V3
}

/** Rotation angle of R in radians. */
export const angleOf = (R: M3): number => norm3(Log(R))

/** Cost 1/2 sum |R p_i - q_i|^2. */
export const cost = (R: M3, P: readonly V3[], Q: readonly V3[]): number =>
  P.reduce((s, p, i) => {
    const r = apply3(R, p)
    return s + 0.5 * ((r[0] - Q[i][0]) ** 2 + (r[1] - Q[i][1]) ** 2 + (r[2] - Q[i][2]) ** 2)
  }, 0)

/**
 * One Gauss-Newton step with the right perturbation R <- R Exp(delta).
 * Residual r_i(delta) = R Exp(delta) p_i - q_i, so r_i ~ r_i0 - R [p_i]x delta and the Jacobian block is J_i = -R [p_i]x (3 x 3).
 * Returns delta from (J^T J) delta = -J^T r, where J is (3N, 3).
 */
export function gnStep(R: M3, P: readonly V3[], Q: readonly V3[]): V3 {
  let H: M3 = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  let g: V3 = [0, 0, 0]
  for (let i = 0; i < P.length; i++) {
    const Ji = scale3(mul3(R, hat(P[i])), -1)
    const Jt = transpose3(Ji)
    const rp = apply3(R, P[i])
    const r: V3 = [rp[0] - Q[i][0], rp[1] - Q[i][1], rp[2] - Q[i][2]]
    H = add3(H, mul3(Jt, Ji))
    const gi = apply3(Jt, r)
    g = [g[0] + gi[0], g[1] + gi[1], g[2] + gi[2]]
  }
  return solve3(H, [-g[0], -g[1], -g[2]])
}

export type FitTrace = { R: M3[]; cost: number[]; orth: number[]; angErr: number[] }
/**
 * Run `n` iterations from R0. retract = 'exp' updates R <- R Exp(delta); 'add' updates R <- R + R [delta]x
 * (the first-order, additive move that leaves the manifold).
 */
export function fit(R0: M3, P: readonly V3[], Q: readonly V3[], Rtrue: M3, n: number, retract: 'exp' | 'add'): FitTrace {
  const R: M3[] = [R0]
  let cur = R0
  for (let k = 0; k < n; k++) {
    const d = gnStep(cur, P, Q)
    cur = retract === 'exp' ? mul3(cur, Exp(d)) : add3(cur, mul3(cur, hat(d)))
    R.push(cur)
  }
  return {
    R,
    cost: R.map((r) => cost(r, P, Q)),
    orth: R.map(orthErr),
    angErr: R.map((r) => angleOf(mul3(transpose3(Rtrue), r))),
  }
}

/** Matrix exponential of a 2x2 matrix (row-major a, b, c, d) by scaling and squaring of the Taylor series. */
export type Mat2t = readonly [number, number, number, number]
const m2mul = (p: Mat2t, q: Mat2t): Mat2t => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]]
export function expm2(A: Mat2t, t = 1): Mat2t {
  const nrm = Math.max(Math.abs(A[0]) + Math.abs(A[1]), Math.abs(A[2]) + Math.abs(A[3])) * Math.abs(t)
  const s = Math.max(0, Math.ceil(Math.log2(Math.max(nrm, 1e-12))) + 1)
  const sc = t / 2 ** s
  const B: Mat2t = [A[0] * sc, A[1] * sc, A[2] * sc, A[3] * sc]
  let term: Mat2t = [1, 0, 0, 1]
  let sum: [number, number, number, number] = [1, 0, 0, 1]
  for (let k = 1; k <= 18; k++) {
    term = m2mul(term, B).map((x) => x / k) as unknown as Mat2t
    sum = sum.map((x, i) => x + term[i]) as [number, number, number, number]
  }
  let E: Mat2t = sum
  for (let i = 0; i < s; i++) E = m2mul(E, E)
  return E
}
