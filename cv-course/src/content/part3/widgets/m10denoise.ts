import { gaussian, rng } from '../../../components'

/** Toy 2D diffusion with an exact score. A trained network would approximate `epsExact`. */

export type DatasetKind = 'ring' | 'moons'
export type Mixture = { mu: [number, number][]; s0: number }
export type Pt = [number, number]

export const T_STEPS = 50
export const N_POINTS = 300

/** Cosine schedule (Nichol and Dhariwal), abar[0] = 1, clipped away from 0 at t = T. */
export function alphaBar(T: number): number[] {
  const f = (u: number) => Math.cos(((u + 0.008) / 1.008) * (Math.PI / 2)) ** 2
  const f0 = f(0)
  return Array.from({ length: T + 1 }, (_, t) => Math.min(1, Math.max(1e-4, f(t / T) / f0)))
}

/** Signal-to-noise ratio abar / (1 - abar). Infinite at t = 0. */
export const snr = (a: number): number => (a >= 1 ? Infinity : a / (1 - a))

/** 8 Gaussians on a ring, or two moons as a 300-component mixture with a narrow kernel. */
export function makeMixture(kind: DatasetKind): Mixture {
  if (kind === 'ring') {
    const mu: Pt[] = Array.from({ length: 8 }, (_, k) => [1.5 * Math.cos((2 * Math.PI * k) / 8), 1.5 * Math.sin((2 * Math.PI * k) / 8)])
    return { mu, s0: 0.12 }
  }
  const r = rng(11)
  const mu: Pt[] = []
  for (let i = 0; i < N_POINTS; i++) {
    const th = Math.PI * r()
    const top = i % 2 === 0
    const x = top ? Math.cos(th) : 1 - Math.cos(th)
    const y = top ? Math.sin(th) : 0.5 - Math.sin(th)
    mu.push([(x - 0.5) * 1.5, (y - 0.25) * 1.5])
  }
  return { mu, s0: 0.06 }
}

/** Draw n samples from the mixture (seeded). */
export function sampleData(m: Mixture, n: number, seed: number): Pt[] {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const c = m.mu[Math.floor(r() * m.mu.length)]
    return [c[0] + m.s0 * gaussian(r), c[1] + m.s0 * gaussian(r)] as Pt
  })
}

/** Exact score of p_t when p_0 is the mixture: a mixture of N(sqrt(abar) mu_k, (abar s0^2 + 1 - abar) I). */
export function scoreExact(m: Mixture, abar: number, x: Pt): Pt {
  const v = abar * m.s0 * m.s0 + (1 - abar)
  const sa = Math.sqrt(abar)
  const K = m.mu.length
  const logw = new Array<number>(K)
  let mx = -Infinity
  for (let k = 0; k < K; k++) {
    const dx = x[0] - sa * m.mu[k][0]
    const dy = x[1] - sa * m.mu[k][1]
    logw[k] = (-0.5 * (dx * dx + dy * dy)) / v
    if (logw[k] > mx) mx = logw[k]
  }
  let z = 0
  let gx = 0
  let gy = 0
  for (let k = 0; k < K; k++) {
    const w = Math.exp(logw[k] - mx)
    z += w
    gx += w * (x[0] - sa * m.mu[k][0])
    gy += w * (x[1] - sa * m.mu[k][1])
  }
  return [-gx / (z * v), -gy / (z * v)]
}

/** Stand-in for the learned network: eps = -sqrt(1 - abar) * score. */
export function epsExact(m: Mixture, abar: number, x: Pt): Pt {
  const s = scoreExact(m, abar, x)
  const c = Math.sqrt(1 - abar)
  return [-c * s[0], -c * s[1]]
}

/** Forward noising: x_t = sqrt(abar_t) x0 + sqrt(1 - abar_t) eps. */
export function forwardNoise(x0: Pt, eps: Pt, abar: number): Pt {
  const a = Math.sqrt(abar)
  const b = Math.sqrt(1 - abar)
  return [a * x0[0] + b * eps[0], a * x0[1] + b * eps[1]]
}

/** One deterministic DDIM step from t to t-1. */
export function ddimStep(m: Mixture, ab: number[], t: number, x: Pt): Pt {
  const e = epsExact(m, ab[t], x)
  const sa = Math.sqrt(ab[t])
  const sb = Math.sqrt(1 - ab[t])
  const x0x = (x[0] - sb * e[0]) / sa
  const x0y = (x[1] - sb * e[1]) / sa
  const pa = Math.sqrt(ab[t - 1])
  const pb = Math.sqrt(1 - ab[t - 1])
  return [pa * x0x + pb * e[0], pa * x0y + pb * e[1]]
}

export type Traj = {
  /** forward[t][i] is x_t of sample i, t = 0..T (forward[0] is the data) */
  forward: Pt[][]
  /** reverse[t][i] is the DDIM state at time t, t = T..0 (reverse[T] is the starting noise) */
  reverse: Pt[][]
}

/** Precompute both directions for a fixed set of data points and fixed noise. */
export function buildTraj(kind: DatasetKind, T = T_STEPS, n = N_POINTS): Traj {
  const m = makeMixture(kind)
  const ab = alphaBar(T)
  const data = sampleData(m, n, 3)
  const r = rng(5)
  const eps: Pt[] = data.map(() => [gaussian(r), gaussian(r)])
  const forward: Pt[][] = []
  for (let t = 0; t <= T; t++) forward.push(data.map((p, i) => forwardNoise(p, eps[i], ab[t])))
  // Sampling starts from fresh noise z ~ N(0, I). Using the noise from the forward pass would
  // only retrace x0, so the reverse run uses its own seed.
  const r2 = rng(17)
  const z: Pt[] = data.map(() => [gaussian(r2), gaussian(r2)])
  const reverse: Pt[][] = new Array<Pt[]>(T + 1)
  reverse[T] = z
  for (let t = T; t >= 1; t--) reverse[t - 1] = reverse[t].map((p) => ddimStep(m, ab, t, p))
  return { forward, reverse }
}
