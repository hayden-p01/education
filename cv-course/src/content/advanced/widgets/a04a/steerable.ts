/** Circular-harmonic steerable filters on a (2h+1)^2 patch. Image axes: x right, y down. */
export const H = 7
export const M = 2 * H + 1
export const SIGMA = 2.2
export type Pair = { c: Float64Array; s: Float64Array }

const g = (x: number, y: number) => Math.exp(-(x * x + y * y) / (2 * SIGMA * SIGMA))
const norm = (k: number) => 1 / SIGMA ** (k + 2)

/** Re and Im of (x + i y)^k times a Gaussian. For k = 1 these are the Gaussian derivatives Gx and Gy (up to scale). */
export function basis(k: number): Pair {
  const c = new Float64Array(M * M)
  const s = new Float64Array(M * M)
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = i - H
    const y = j - H
    const r = Math.hypot(x, y)
    const th = Math.atan2(y, x)
    c[j * M + i] = r ** k * Math.cos(k * th) * g(x, y) * norm(k)
    s[j * M + i] = r ** k * Math.sin(k * th) * g(x, y) * norm(k)
  }
  return { c, s }
}

/** The filter rotated by alpha, built from the two basis filters: cos(k alpha) c + sin(k alpha) s. */
export function steer(b: Pair, k: number, alpha: number): Float64Array {
  const a = Math.cos(k * alpha)
  const bb = Math.sin(k * alpha)
  return b.c.map((v, i) => a * v + bb * b.s[i])
}

/** The same rotated filter written down directly: Re((x' + i y')^k) g with (x', y') the point rotated by -alpha. */
export function direct(k: number, alpha: number): Float64Array {
  const o = new Float64Array(M * M)
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = i - H
    const y = j - H
    const xr = x * Math.cos(alpha) + y * Math.sin(alpha)
    const yr = -x * Math.sin(alpha) + y * Math.cos(alpha)
    o[j * M + i] = Math.hypot(xr, yr) ** k * Math.cos(k * Math.atan2(yr, xr)) * g(x, y) * norm(k)
  }
  return o
}

/** Test patch: a step edge (odd k) or a thin line (even k) whose normal points at theta. Pixel centers, 4x4 supersampling. */
export function patch(k: number, theta: number): Float64Array {
  const o = new Float64Array(M * M)
  const n = [Math.cos(theta), Math.sin(theta)]
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    let acc = 0
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const d = (i - H - 0.5 + (a + 0.5) / 4) * n[0] + (j - H - 0.5 + (b + 0.5) / 4) * n[1]
      acc += k % 2 === 1 ? (d > 0 ? 1 : 0) : Math.abs(d) < 0.75 ? 1 : 0
    }
    o[j * M + i] = acc / 16
  }
  return o
}

export const dot = (a: ArrayLike<number>, b: ArrayLike<number>): number => Array.from(a).reduce((s, v, i) => s + v * b[i], 0)

/** Filter response at the patch center for alpha, via the two basis responses. */
export function responseCurve(k: number, theta: number, alphas: number[]): { rc: number; rs: number; values: number[] } {
  const b = basis(k)
  const p = patch(k, theta)
  const rc = dot(b.c, p)
  const rs = dot(b.s, p)
  return { rc, rs, values: alphas.map((a) => Math.cos(k * a) * rc + Math.sin(k * a) * rs) }
}
