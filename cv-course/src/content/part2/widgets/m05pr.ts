import { rng } from '../../../components/geom'

/** One detection after matching to ground truth at IoU 0.5: its score and whether it matched a not-yet-matched GT box. */
export type Det = { score: number; tp: boolean }

/** Ground-truth objects in the toy evaluation set. */
export const GT_COUNT = 24
export const DET_COUNT = 40

/** Seeded toy detections, sorted by score descending. About 21 are TP, the rest FP; 3 or more GT objects stay unmatched. */
export function makeDetections(seed = 5): Det[] {
  const r = rng(seed)
  const scores: number[] = []
  for (let i = 0; i < DET_COUNT; i++) scores.push(0.06 + 0.92 * Math.pow(r(), 0.8))
  scores.sort((a, b) => b - a)
  let tps = 0
  return scores.map((s) => {
    const p = Math.min(0.97, Math.max(0.05, 1.25 * s - 0.12))
    const tp = r() < p && tps < GT_COUNT - 3
    if (tp) tps++
    return { score: Math.round(s * 100) / 100, tp }
  })
}

export type Curve = { tp: number[]; fp: number[]; precision: number[]; recall: number[] }

/** Cumulative TP/FP after each detection (detections must be sorted by score descending). */
export function prCurve(dets: Det[], nGt: number): Curve {
  const tp: number[] = []
  const fp: number[] = []
  const precision: number[] = []
  const recall: number[] = []
  let t = 0
  let f = 0
  for (const d of dets) {
    if (d.tp) t++
    else f++
    tp.push(t)
    fp.push(f)
    precision.push(t / (t + f))
    recall.push(t / nGt)
  }
  return { tp, fp, precision, recall }
}

/** Monotone precision envelope: env[i] = max over j >= i of precision[j]. */
export function envelope(precision: number[]): number[] {
  const env = precision.slice()
  for (let i = env.length - 2; i >= 0; i--) env[i] = Math.max(env[i], env[i + 1])
  return env
}

/** COCO-style AP: precision envelope sampled at 101 recall points 0, 0.01, ..., 1 (precision 0 where recall is never reached). */
export function cocoAP(dets: Det[], nGt: number): number {
  const { precision, recall } = prCurve(dets, nGt)
  const env = envelope(precision)
  let sum = 0
  for (let k = 0; k <= 100; k++) {
    const target = k / 100
    // first detection index whose recall reaches the target (small epsilon for float noise)
    let idx = -1
    for (let i = 0; i < recall.length; i++) {
      if (recall[i] >= target - 1e-12) {
        idx = i
        break
      }
    }
    sum += idx >= 0 ? env[idx] : 0
  }
  return sum / 101
}

export type AtThreshold = { kept: number; tp: number; fp: number; fn: number; precision: number; recall: number }

/** Counts when only detections with score >= thr are kept. Precision is 1 by convention when nothing is kept. */
export function atThreshold(dets: Det[], nGt: number, thr: number): AtThreshold {
  let tp = 0
  let fp = 0
  let kept = 0
  for (const d of dets) {
    if (d.score >= thr) {
      kept++
      if (d.tp) tp++
      else fp++
    }
  }
  return { kept, tp, fp, fn: nGt - tp, precision: kept ? tp / kept : 1, recall: tp / nGt }
}
