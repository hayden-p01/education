import { gaussian, rng } from '../../../../components'

export type Mat2 = [number, number, number, number]
export type Splat3 = { x: number; z: number; s: number; yaw: number; f: number }

/** Camera-frame covariance of a Gaussian with scales (s, s/2, 2 s) rotated by yaw about the y axis. Returns the 3x3 row-major matrix. */
export function cov3(s: number, yaw: number): number[] {
  const a = (yaw * Math.PI) / 180
  const c = Math.cos(a)
  const sn = Math.sin(a)
  const R = [c, 0, sn, 0, 1, 0, -sn, 0, c]
  const S = [s, s / 2, 2 * s]
  const out = new Array(9).fill(0) as number[]
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) out[3 * i + j] += R[3 * i + k] * S[k] * S[k] * R[3 * j + k]
  return out
}

/** Sigma' = J Sigma J^T with J the Jacobian of the perspective projection at the mean (camera frame, so W = I). */
export function projectCov(mu: [number, number, number], Sigma: number[], f: number): Mat2 {
  const [x, y, z] = mu
  const J = [f / z, 0, (-f * x) / (z * z), 0, f / z, (-f * y) / (z * z)]
  const JS = [0, 0, 0, 0, 0, 0]
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) JS[3 * i + j] += J[3 * i + k] * Sigma[3 * k + j]
  const o: Mat2 = [0, 0, 0, 0]
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) o[2 * i + j] += JS[3 * i + k] * J[3 * j + k]
  return o
}

/** Eigen decomposition of a symmetric 2x2: standard deviations along the principal axes and the angle of the first. */
export function ellipse(S: Mat2): { sa: number; sb: number; angle: number } {
  const [a, b, , d] = S
  const tr = a + d
  const det = a * d - b * b
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det))
  const l1 = tr / 2 + disc
  const l2 = Math.max(0, tr / 2 - disc)
  return { sa: Math.sqrt(l1), sb: Math.sqrt(l2), angle: 0.5 * Math.atan2(2 * b, a - d) }
}

/** Project 3D point (camera frame) to pixel offsets from the principal point. */
export const proj = (P: [number, number, number], f: number): [number, number] => [(f * P[0]) / P[2], (f * P[1]) / P[2]]

/** Exact samples from the 3D Gaussian, projected one by one. Returns the pixel offsets (u, v) from the principal point. */
export function sampleProjected(q: Splat3, n: number, seed = 3): [number, number][] {
  const r = rng(seed)
  const a = (q.yaw * Math.PI) / 180
  const c = Math.cos(a)
  const sn = Math.sin(a)
  const out: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const e = [gaussian(r) * q.s, gaussian(r) * (q.s / 2), gaussian(r) * (2 * q.s)]
    const P: [number, number, number] = [q.x + c * e[0] + sn * e[2], e[1], q.z - sn * e[0] + c * e[2]]
    if (P[2] > 0.05) out.push(proj(P, q.f))
  }
  return out
}

/** Fraction of the exact samples that fall inside the 2-sigma ellipse of the linearised projection (the exact Gaussian gives 1 - e^-2 = 0.865). */
export function coverage2(q: Splat3, pts: [number, number][]): number {
  const S = projectCov([q.x, 0, q.z], cov3(q.s, q.yaw), q.f)
  const m = proj([q.x, 0, q.z], q.f)
  const det = S[0] * S[3] - S[1] * S[2]
  let inside = 0
  for (const [u, v] of pts) {
    const du = u - m[0]
    const dv = v - m[1]
    const md = (S[3] * du * du - 2 * S[1] * du * dv + S[0] * dv * dv) / det
    if (md <= 4) inside++
  }
  return inside / pts.length
}

/** Front-to-back compositing of splats at one pixel. order lists splat indices from nearest to farthest. */
export function compositeSplats(alpha: number[], color: number[], order: number[]) {
  const a = order.map((i) => alpha[i])
  const c = order.map((i) => color[i])
  let T = 1
  const Ts: number[] = []
  let C = 0
  a.forEach((v, k) => {
    Ts.push(T)
    C += T * v * c[k]
    T *= 1 - v
  })
  const g = order.map((_, k) => {
    let behind = 0
    let tb = 1
    for (let m = k + 1; m < order.length; m++) {
      behind += c[m] * a[m] * tb
      tb *= 1 - a[m]
    }
    return Ts[k] * (c[k] - behind)
  })
  // map back to splat identity
  const grad = new Array(alpha.length).fill(0) as number[]
  const Tin = new Array(alpha.length).fill(0) as number[]
  order.forEach((i, k) => {
    grad[i] = g[k]
    Tin[i] = Ts[k]
  })
  return { C, Tend: T, grad, Tin }
}
