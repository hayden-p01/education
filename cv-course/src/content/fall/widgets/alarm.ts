/**
 * Synthetic alarm-tradeoff model. Everything here is illustrative: the distributions and the
 * non-fall rate are assumptions, not measurements.
 *
 * Fall events produce a run of per-window scores. Non-fall "activity episodes" (sitting down hard,
 * bending, lying on the sofa, exercise) also produce runs of scores. An alert needs K of the last N
 * windows at or above the threshold, and then the person must stay down for `inactivity` seconds.
 */
import { gaussian, rng } from '../../../components/geom'

export const STRIDE = 0.5 // seconds between windows
export const LATENCY = 0.3 // pose and model time per window, seconds
export const FIRST_WINDOW_END = 1.0 // seconds from fall onset until the first window that sees the fall is complete

export type Ep = { scores: number[]; still: number }
export type Data = { falls: Ep[]; others: Ep[] }

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))

export function makeData(seed = 11, nFall = 600, nOther = 8000): Data {
  const r = rng(seed)
  const falls: Ep[] = []
  for (let i = 0; i < nFall; i++) {
    const z = 2.5 + 1.0 * gaussian(r)
    const prof = [-0.9, 0, 0.4, 0.4, 0, -0.7] // the first and last windows see only part of the fall
    const scores = prof.map((o) => sigmoid(z + o + 0.7 * gaussian(r)))
    // seconds the person stays down: most stay, some get up quickly
    const still = r() < 0.15 ? 300 : -300 * Math.log(1 - r())
    falls.push({ scores, still })
  }
  const others: Ep[] = []
  for (let i = 0; i < nOther; i++) {
    const hard = r() < 0.2
    const z = (hard ? -0.4 : -2.8) + 1.0 * gaussian(r)
    const len = 3 + Math.floor(r() * 5)
    const scores = Array.from({ length: len }, () => sigmoid(z + 0.7 * gaussian(r)))
    // transient activities (bending, exercise, a quick sit) end in seconds; sofa and bed stay for minutes
    const persistent = hard ? r() < 0.4 : r() < 0.15
    const still = persistent ? 600 + 1200 * r() : -4 * Math.log(1 - r())
    others.push({ scores, still })
  }
  return { falls, others }
}

/** First window index at which K of the last N scores reach thr, or -1. */
export function fireWindow(scores: number[], thr: number, K: number, N: number): number {
  for (let j = 0; j < scores.length; j++) {
    let c = 0
    for (let i = Math.max(0, j - N + 1); i <= j; i++) if (scores[i] >= thr) c++
    if (c >= K) return j
  }
  return -1
}

export type Params = { thr: number; K: number; N: number; inactivity: number; ratePerDay: number }
export type Result = { missedPer100: number; faPerDay: number; medianTta: number; recall: number }

export function evaluate(d: Data, p: Params): Result {
  const K = Math.min(p.K, p.N)
  let hit = 0
  const ttas: number[] = []
  for (const e of d.falls) {
    const j = fireWindow(e.scores, p.thr, K, p.N)
    if (j >= 0 && e.still >= p.inactivity) {
      hit++
      ttas.push(LATENCY + FIRST_WINDOW_END + j * STRIDE + p.inactivity)
    }
  }
  let fa = 0
  for (const e of d.others) if (e.still >= p.inactivity && fireWindow(e.scores, p.thr, K, p.N) >= 0) fa++
  ttas.sort((a, b) => a - b)
  const med = ttas.length ? ttas[Math.floor(ttas.length / 2)] : NaN
  return {
    recall: hit / d.falls.length,
    missedPer100: (100 * (d.falls.length - hit)) / d.falls.length,
    faPerDay: (p.ratePerDay * fa) / d.others.length,
    medianTta: med,
  }
}

/** DET-style curve: sweep the threshold at fixed K, N and inactivity. */
export function curve(d: Data, p: Params, n = 60): { thr: number; fa: number; missed: number }[] {
  const out: { thr: number; fa: number; missed: number }[] = []
  for (let i = 0; i < n; i++) {
    const thr = 0.02 + (0.98 * i) / (n - 1)
    const r = evaluate(d, { ...p, thr })
    out.push({ thr, fa: r.faPerDay, missed: r.missedPer100 })
  }
  return out
}

/** Highest-recall (lowest threshold) point that stays within a false-alarm budget per camera-day. */
export function pickThreshold(d: Data, p: Params, budget: number): number {
  for (let thr = 0.02; thr <= 0.99; thr += 0.01) if (evaluate(d, { ...p, thr }).faPerDay <= budget) return thr
  return 0.99
}

/** Histogram of per-episode peak scores for drawing. */
export function peakHist(eps: Ep[], bins = 20): number[] {
  const h = new Array(bins).fill(0)
  for (const e of eps) {
    const m = Math.max(...e.scores)
    h[Math.min(bins - 1, Math.floor(m * bins))]++
  }
  return h.map((v) => v / eps.length)
}
