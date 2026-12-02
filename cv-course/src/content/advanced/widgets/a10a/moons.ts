import { gaussian, rng } from '../../../../components'

/**
 * Two-moons toy with a closed-form score. The data density is a Gaussian-mixture approximation of two moons
 * (K components along each arc), so the score of every noised version has an exact formula. A trained network
 * would only approximate it.
 */

export type Pt = [number, number]
/** `lab[k]` is the probability that component k carries class 1 (label noise makes the classes overlap). */
export type Mixture = { mu: Pt[]; lab: number[]; s0: number }
export type ScheduleKind = 'linear' | 'cosine' | 've'

const K_PER_MOON = 30

/** Class 1 is mostly the upper moon, class 0 mostly the lower moon; `purity` of each moon carries its own label. */
export function makeMoons(s0 = 0.13, purity = 0.85): Mixture {
  const mu: Pt[] = []
  const lab: number[] = []
  for (let j = 0; j < K_PER_MOON; j++) {
    const th = (Math.PI * (j + 0.5)) / K_PER_MOON
    mu.push([(Math.cos(th) - 0.5) * 1.5, (Math.sin(th) - 0.25) * 1.5])
    lab.push(purity)
  }
  for (let j = 0; j < K_PER_MOON; j++) {
    const th = (Math.PI * (j + 0.5)) / K_PER_MOON
    mu.push([(1 - Math.cos(th) - 0.5) * 1.5, (0.5 - Math.sin(th) - 0.25) * 1.5])
    lab.push(1 - purity)
  }
  return { mu, lab, s0 }
}

export function sampleMixture(m: Mixture, n: number, seed: number): Pt[] {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const k = Math.floor(r() * m.mu.length)
    return [m.mu[k][0] + m.s0 * gaussian(r), m.mu[k][1] + m.s0 * gaussian(r)] as Pt
  })
}

export const SIGMA_MIN_VE = 0.02
export const SIGMA_MAX_VE = 3

/** (alpha_t, sigma_t) for x_t = alpha_t x_0 + sigma_t eps. t = 0 is data, t = 1 is noise. */
export function schedule(kind: ScheduleKind, t: number): { alpha: number; sigma: number } {
  const u = Math.min(1, Math.max(0, t))
  if (kind === 'linear') return { alpha: 1 - u, sigma: u }
  if (kind === 'cosine') return { alpha: Math.cos((Math.PI / 2) * u), sigma: Math.sin((Math.PI / 2) * u) }
  return { alpha: 1, sigma: SIGMA_MIN_VE * Math.pow(SIGMA_MAX_VE / SIGMA_MIN_VE, u) }
}

/** log10 SNR = log10(alpha^2 / sigma^2). */
export const logSnr = (alpha: number, sigma: number) => Math.log10((alpha * alpha) / (sigma * sigma))

/**
 * Score of p_t where x_t = alpha x_0 + sigma eps and x_0 ~ mixture restricted to components `ks` (equal weights).
 * p_t is a mixture of N(alpha mu_k, alpha^2 s0^2 + sigma^2 I). Also returns the posterior mean E[x_0 | x_t].
 */
export function scoreAndMean(m: Mixture, alpha: number, sigma: number, x: Pt, cls?: number): { score: Pt; mean: Pt } {
  const v = alpha * alpha * m.s0 * m.s0 + sigma * sigma
  let mx = -Infinity
  const K = m.mu.length
  const lw = new Float64Array(K)
  for (let k = 0; k < K; k++) {
    const pk = cls === undefined ? 1 : cls === 1 ? m.lab[k] : 1 - m.lab[k]
    if (pk <= 0) {
      lw[k] = -Infinity
      continue
    }
    const dx = x[0] - alpha * m.mu[k][0]
    const dy = x[1] - alpha * m.mu[k][1]
    lw[k] = (-0.5 * (dx * dx + dy * dy)) / v + Math.log(pk)
    if (lw[k] > mx) mx = lw[k]
  }
  let z = 0
  let gx = 0
  let gy = 0
  let mxm = 0
  let mym = 0
  const gain = (alpha * m.s0 * m.s0) / v
  for (let k = 0; k < K; k++) {
    if (lw[k] === -Infinity) continue
    const w = Math.exp(lw[k] - mx)
    const dx = x[0] - alpha * m.mu[k][0]
    const dy = x[1] - alpha * m.mu[k][1]
    z += w
    gx += w * dx
    gy += w * dy
    mxm += w * (m.mu[k][0] + gain * dx)
    mym += w * (m.mu[k][1] + gain * dy)
  }
  return { score: [-gx / (z * v), -gy / (z * v)], mean: [mxm / z, mym / z] }
}

/** Tweedie: E[x_0 | x_t] = (x_t + sigma^2 score) / alpha. */
export const tweedie = (alpha: number, sigma: number, x: Pt, score: Pt): Pt => [(x[0] + sigma * sigma * score[0]) / alpha, (x[1] + sigma * sigma * score[1]) / alpha]

/** Karras-style sigma ladder from SIGMA_MAX_VE down to SIGMA_MIN_VE, then 0. Length n + 1. */
export function sigmaLadder(n: number, rho = 7): number[] {
  const a = Math.pow(SIGMA_MAX_VE, 1 / rho)
  const b = Math.pow(SIGMA_MIN_VE, 1 / rho)
  const s = Array.from({ length: n }, (_, i) => Math.pow(a + ((b - a) * i) / Math.max(1, n - 1), rho))
  s.push(0)
  return s
}

export type SamplerOpts = { n: number; steps: number; sde: boolean; seed: number; w?: number; cond?: number }

/**
 * Sample in the variance-exploding form x_t = x_0 + sigma eps (alpha = 1).
 * ODE (Euler, EDM): x' = x - (sigma' - sigma) sigma score. SDE (Euler-Maruyama): x' = x + (sigma^2 - sigma'^2) score + sqrt(sigma^2 - sigma'^2) z.
 * With `cond` and `w`, the score is the classifier-free-guided one: s_u + w (s_c - s_u).
 * Returns frames[step][point]; frame 0 is noise, the last frame is the output.
 */
export function sample(m: Mixture, o: SamplerOpts): Pt[][] {
  const r = rng(o.seed)
  const sig = sigmaLadder(o.steps)
  let x: Pt[] = Array.from({ length: o.n }, () => [SIGMA_MAX_VE * gaussian(r), SIGMA_MAX_VE * gaussian(r)] as Pt)
  const frames: Pt[][] = [x]
  const guided = o.cond !== undefined && o.w !== undefined
  for (let i = 0; i < o.steps; i++) {
    const s = sig[i]
    const s2 = sig[i + 1]
    const last = i === o.steps - 1
    x = x.map((p) => {
      let sc: Pt
      if (guided) {
        const su = scoreAndMean(m, 1, s, p).score
        const scd = scoreAndMean(m, 1, s, p, o.cond).score
        sc = [su[0] + o.w! * (scd[0] - su[0]), su[1] + o.w! * (scd[1] - su[1])]
      } else sc = scoreAndMean(m, 1, s, p).score
      if (o.sde) {
        const d = s * s - s2 * s2
        const nz = last ? 0 : Math.sqrt(d)
        return [p[0] + d * sc[0] + nz * gaussian(r), p[1] + d * sc[1] + nz * gaussian(r)] as Pt
      }
      return [p[0] - (s2 - s) * s * sc[0], p[1] - (s2 - s) * s * sc[1]] as Pt
    })
    frames.push(x)
  }
  return frames
}

/** Distance from a point to the nearest mixture mean. */
export const nearestMode = (m: Mixture, p: Pt): number => Math.sqrt(Math.min(...m.mu.map((c) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2)))

/** Fraction of points within `tol` of a mixture mean (about two data standard deviations on the moon). */
export const onMoonFraction = (m: Mixture, pts: Pt[], tol = 0.3): number => pts.filter((p) => nearestMode(m, p) < tol).length / pts.length

/** Posterior class probability p(c = 1 | x) at the clean-data level. */
export function classProb(m: Mixture, x: Pt): number {
  let up = 0
  let all = 0
  const v = m.s0 * m.s0
  for (let k = 0; k < m.mu.length; k++) {
    const w = Math.exp((-0.5 * ((x[0] - m.mu[k][0]) ** 2 + (x[1] - m.mu[k][1]) ** 2)) / v)
    all += w
    up += w * m.lab[k]
  }
  return all > 1e-300 ? up / all : 0.5
}

/* ---------- flow matching mode ---------- */

export type Pair = { x0: Pt; eps: Pt }

/** Independent coupling: data and noise drawn separately. */
export function independentPairs(m: Mixture, n: number, seed: number): Pair[] {
  const r = rng(seed + 1)
  const data = sampleMixture(m, n, seed)
  return data.map((x0) => ({ x0, eps: [gaussian(r), gaussian(r)] as Pt }))
}

/** Reflowed coupling: keep each noise sample, replace its partner by where the ODE of the first model sends it. */
export function reflowedPairs(m: Mixture, ind: Pair[], steps = 30): Pair[] {
  const sig = sigmaLadder(steps)
  return ind.map(({ eps }) => {
    let x: Pt = [SIGMA_MAX_VE * eps[0], SIGMA_MAX_VE * eps[1]]
    for (let i = 0; i < steps; i++) {
      const sc = scoreAndMean(m, 1, sig[i], x).score
      x = [x[0] - (sig[i + 1] - sig[i]) * sig[i] * sc[0], x[1] - (sig[i + 1] - sig[i]) * sig[i] * sc[1]]
    }
    return { x0: x, eps }
  })
}

const ccw = (a: Pt, b: Pt, c: Pt) => (c[1] - a[1]) * (b[0] - a[0]) > (b[1] - a[1]) * (c[0] - a[0])
const segCross = (a: Pt, b: Pt, c: Pt, d: Pt) => ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d)

/** Number of crossing segment pairs among the straight lines x_0 to eps, per 100 segments. */
export function crossingsPer100(pairs: Pair[]): number {
  let c = 0
  for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) if (segCross(pairs[i].x0, pairs[i].eps, pairs[j].x0, pairs[j].eps)) c++
  return (c * 100) / pairs.length
}

/**
 * Empirical marginal velocity: kernel-weighted average of the per-pair targets (eps - x0) over pairs whose x_t is near x.
 * This is the finite-sample optimum of the flow-matching regression, with a smoothing bandwidth standing in for the network's smoothness.
 */
export function velocity(pairs: Pair[], t: number, x: Pt, h = 0.2): Pt {
  const hh = h * h
  let mx = -Infinity
  const lw = new Float64Array(pairs.length)
  for (let i = 0; i < pairs.length; i++) {
    const p = pairs[i]
    const dx = x[0] - ((1 - t) * p.x0[0] + t * p.eps[0])
    const dy = x[1] - ((1 - t) * p.x0[1] + t * p.eps[1])
    lw[i] = (-0.5 * (dx * dx + dy * dy)) / hh
    if (lw[i] > mx) mx = lw[i]
  }
  let z = 0
  let vx = 0
  let vy = 0
  for (let i = 0; i < pairs.length; i++) {
    const w = Math.exp(lw[i] - mx)
    z += w
    vx += w * (pairs[i].eps[0] - pairs[i].x0[0])
    vy += w * (pairs[i].eps[1] - pairs[i].x0[1])
  }
  return [vx / z, vy / z]
}

/** Euler from t = 1 (noise) to t = 0 (data) with N steps, for fresh noise points. */
export function eulerFlow(pairs: Pair[], noise: Pt[], steps: number, h = 0.2): Pt[] {
  return noise.map((e) => {
    let x: Pt = [e[0], e[1]]
    const dt = 1 / steps
    for (let i = 0; i < steps; i++) {
      const t = 1 - i * dt
      const v = velocity(pairs, t, x, h)
      x = [x[0] - dt * v[0], x[1] - dt * v[1]]
    }
    return x
  })
}

export function freshNoise(n: number, seed: number): Pt[] {
  const r = rng(seed)
  return Array.from({ length: n }, () => [gaussian(r), gaussian(r)] as Pt)
}
