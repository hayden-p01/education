import { rng } from '../../../../components/geom'

export type DriftParams = {
  /** per-step error magnitude (norm of the injected error) */
  eps: number
  /** gain of the error dynamics: how much one step amplifies the deviation it receives */
  g: number
  /** contraction learned from noised history: the effective gain is g (1 - c) */
  c: number
  /** number of rollout steps */
  T: number
  /** noise always points along the current error (worst case) instead of a random direction */
  aligned: boolean
  seed?: number
}

export type Drift = {
  /** true state on the unit circle, steps 0..T */
  truth: [number, number][]
  /** predicted state = truth + error */
  pred: [number, number][]
  /** error norm per step, 0..T */
  err: number[]
  /** worst-case bound eps * sum_{k<t} gEff^k per step, 0..T */
  bound: number[]
  /** spectral radius of the error map A = gEff R(theta) */
  rho: number
}

export const THETA = 0.25

/** Effective gain on the error: the spectral radius of g(1-c) R(theta), since a rotation has all eigenvalues of modulus 1. */
export const spectralRadius = (g: number, c: number): number => g * (1 - c)

/** Geometric sum eps (L^T - 1)/(L - 1), with the L = 1 case handled. */
export function boundAt(eps: number, L: number, t: number): number {
  if (Math.abs(L - 1) < 1e-9) return eps * t
  return (eps * (L ** t - 1)) / (L - 1)
}

/** Roll out e_{t+1} = gEff R(theta) e_t + eta_t and add e_t to a true rotating state. */
export function simulate(p: DriftParams): Drift {
  const r = rng(p.seed ?? 7)
  const L = spectralRadius(p.g, p.c)
  const ct = Math.cos(THETA)
  const st = Math.sin(THETA)
  let e: [number, number] = [0, 0]
  const truth: [number, number][] = []
  const pred: [number, number][] = []
  const err: number[] = []
  const bound: number[] = []
  for (let t = 0; t <= p.T; t++) {
    const tr: [number, number] = [Math.cos(THETA * t), Math.sin(THETA * t)]
    truth.push(tr)
    pred.push([tr[0] + e[0], tr[1] + e[1]])
    err.push(Math.hypot(e[0], e[1]))
    bound.push(boundAt(p.eps, L, t))
    // next error
    const ae: [number, number] = [L * (ct * e[0] - st * e[1]), L * (st * e[0] + ct * e[1])]
    let phi = r() * 2 * Math.PI
    if (p.aligned) phi = Math.hypot(ae[0], ae[1]) > 1e-12 ? Math.atan2(ae[1], ae[0]) : 0
    e = [ae[0] + p.eps * Math.cos(phi), ae[1] + p.eps * Math.sin(phi)]
  }
  return { truth, pred, err, bound, rho: L }
}
