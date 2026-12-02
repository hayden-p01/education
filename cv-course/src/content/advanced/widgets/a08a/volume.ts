import { rng } from '../../../../components'

export type RayParams = { m: number; w: number; peak: number; n: number; jitter: boolean; seed: number }
export const BACK = { m: 0.8, w: 0.05, peak: 5, c: 0.25 }
export const FRONT_C = 0.9

/** Density and brightness at distance s along the ray: a front bump (bright) and a fixed back bump (dark). */
export function field(s: number, p: Pick<RayParams, 'm' | 'w' | 'peak'>): { sigma: number; c: number } {
  const s1 = p.peak * Math.exp(-0.5 * ((s - p.m) / p.w) ** 2)
  const s2 = BACK.peak * Math.exp(-0.5 * ((s - BACK.m) / BACK.w) ** 2)
  const sigma = s1 + s2
  return { sigma, c: sigma > 1e-12 ? (s1 * FRONT_C + s2 * BACK.c) / sigma : 0 }
}

/** The quadrature of the lesson: alpha_i = 1 - exp(-sigma_i delta_i), T_i = prod_{j<i}(1 - alpha_j), C = sum T_i alpha_i c_i. */
export function composite(sigma: number[], delta: number[], color: number[]) {
  const alpha = sigma.map((s, i) => 1 - Math.exp(-s * delta[i]))
  const T: number[] = []
  let t = 1
  for (const a of alpha) {
    T.push(t)
    t *= 1 - a
  }
  const w = alpha.map((a, i) => T[i] * a)
  const C = w.reduce((s, v, i) => s + v * color[i], 0)
  return { alpha, T, w, C, Tend: t }
}

/** d C / d alpha_i = T_i (c_i - colour of everything behind i), where the behind colour is composited without background. */
export function dCdAlpha(alpha: number[], color: number[]): number[] {
  const n = alpha.length
  const out: number[] = []
  let T = 1
  for (let i = 0; i < n; i++) {
    let behind = 0
    let tb = 1
    for (let k = i + 1; k < n; k++) {
      behind += color[k] * alpha[k] * tb
      tb *= 1 - alpha[k]
    }
    out.push(T * (color[i] - behind))
    T *= 1 - alpha[i]
  }
  return out
}

export function renderRay(p: RayParams) {
  const r = rng(p.seed)
  const s: number[] = []
  const sigma: number[] = []
  const color: number[] = []
  for (let i = 0; i < p.n; i++) {
    const u = p.jitter ? r() : 0.5
    const si = (i + u) / p.n
    s.push(si)
    const f = field(si, p)
    sigma.push(f.sigma)
    color.push(f.c)
  }
  const delta = s.map(() => 1 / p.n)
  const out = composite(sigma, delta, color)
  return { s, sigma, color, delta, ...out }
}

/** Reference: 2000 midpoint samples. */
export function reference(p: Pick<RayParams, 'm' | 'w' | 'peak'>): number {
  return renderRay({ ...p, n: 2000, jitter: false, seed: 0 }).C
}

/** Continuous transmittance curve T(s) = exp(-int_0^s sigma) on a fine grid. */
export function transmittanceCurve(p: Pick<RayParams, 'm' | 'w' | 'peak'>, n = 120): { s: number; T: number }[] {
  let tau = 0
  const out = [{ s: 0, T: 1 }]
  for (let i = 1; i <= n; i++) {
    const a = (i - 1) / n
    const b = i / n
    tau += field((a + b) / 2, p).sigma * (b - a)
    out.push({ s: b, T: Math.exp(-tau) })
  }
  return out
}
