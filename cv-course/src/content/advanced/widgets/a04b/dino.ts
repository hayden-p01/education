import { gaussian, rng, symEig } from '../../../../components'

export type DinoConfig = {
  center: boolean
  sharpen: boolean
  stopGrad: boolean
  /** EMA momentum of the teacher weights. */
  momentum: number
}

export type DinoFrame = {
  step: number
  /** Mean over samples of the teacher entropy H(p_t(x)). Low means confident targets. */
  perSample: number
  /** Entropy of the batch-mean teacher distribution. High means the output dimensions are all in use. */
  marginal: number
  /** Normalised singular values of the centred teacher logits, descending. */
  spectrum: number[]
  /** Mean teacher distribution per cluster, rows = clusters, columns = output dimensions. */
  clusterProbs: number[][]
  /** Effective rank: exp of the entropy of the normalised singular values. */
  effRank: number
}

export const K = 8 // output dimensions
export const CLUSTERS = 3
const D = 4
const PER = 16
const TS = 0.1
const TT_SHARP = 0.04
const TT_FLAT = 1
const LR = 0.3
const WD = 0.003
const M_CENTER = 0.9
export const TOTAL_STEPS = 600
export const RECORD_EVERY = 10

const softmaxT = (z: number[], t: number): number[] => {
  const m = Math.max(...z)
  const e = z.map((v) => Math.exp((v - m) / t))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map((v) => v / s)
}
const ent = (p: number[]) => -p.reduce((a, v) => a + (v > 1e-12 ? v * Math.log(v) : 0), 0)

/** Run the toy self-distillation: a linear student, an EMA teacher, 3 Gaussian clusters, 2 noisy views per step. */
export function runDino(cfg: DinoConfig, seed = 11): DinoFrame[] {
  const r = rng(seed)
  const g = () => gaussian(r)
  // data
  const centers = Array.from({ length: CLUSTERS }, (_, ci) => Array.from({ length: D }, (_, d) => (d === ci ? 3 : 0)))
  const X: number[][] = []
  const lab: number[] = []
  centers.forEach((c, ci) => {
    for (let i = 0; i < PER; i++) {
      X.push(c.map((v) => v + 0.3 * g()))
      lab.push(ci)
    }
  })
  const n = X.length
  const feat = (x: number[]) => [...x, 1]
  // weights (D+1) x K, a small bias head start for output 0
  const W = Array.from({ length: D + 1 }, () => Array.from({ length: K }, () => 0.05 * g()))
  W[D][0] += 0.5
  const Wt = W.map((row) => [...row])
  const c = new Array(K).fill(0)
  const tt = cfg.sharpen ? TT_SHARP : TT_FLAT
  const logits = (Wm: number[][], f: number[]) => Array.from({ length: K }, (_, k) => f.reduce((a, v, d) => a + v * Wm[d][k], 0))

  const frames: DinoFrame[] = []
  const record = (step: number) => {
    const Wm = cfg.stopGrad ? Wt : W
    const Z = X.map((x) => logits(Wm, feat(x)))
    const P = Z.map((z) => softmaxT(z.map((v, k) => v - (cfg.center ? c[k] : 0)), tt))
    const perSample = P.reduce((a, p) => a + ent(p), 0) / n
    const pm = Array.from({ length: K }, (_, k) => P.reduce((a, p) => a + p[k], 0) / n)
    const mean = Array.from({ length: K }, (_, k) => Z.reduce((a, z) => a + z[k], 0) / n)
    const cov = Array.from({ length: K }, (_, i) => Array.from({ length: K }, (_, j) => Z.reduce((a, z) => a + (z[i] - mean[i]) * (z[j] - mean[j]), 0)))
    const sv = symEig(cov).values.map((v) => Math.sqrt(Math.max(0, v))).reverse()
    const tot = sv.reduce((a, b) => a + b, 0) || 1
    const spec = sv.map((v) => v / tot)
    const cp = Array.from({ length: CLUSTERS }, (_, ci) => {
      const rows = P.filter((_, i) => lab[i] === ci)
      return Array.from({ length: K }, (_, k) => rows.reduce((a, p) => a + p[k], 0) / rows.length)
    })
    frames.push({ step, perSample, marginal: ent(pm), spectrum: spec, clusterProbs: cp, effRank: Math.exp(ent(spec.map((v) => Math.max(v, 1e-12)))) })
  }

  for (let s = 0; s <= TOTAL_STEPS; s++) {
    if (s % RECORD_EVERY === 0) record(s)
    const F1 = X.map((x) => feat(x.map((v) => v + 0.4 * g())))
    const F2 = X.map((x) => feat(x.map((v) => v + 0.4 * g())))
    const Wteach = cfg.stopGrad ? Wt : W
    const grad = Array.from({ length: D + 1 }, () => new Array(K).fill(0))
    const batchMean = new Array(K).fill(0)
    for (let i = 0; i < n; i++) {
      const zt = logits(Wteach, F2[i])
      zt.forEach((v, k) => (batchMean[k] += v / n))
      const pt = softmaxT(zt.map((v, k) => v - (cfg.center ? c[k] : 0)), tt)
      const ps = softmaxT(logits(W, F1[i]), TS)
      for (let k = 0; k < K; k++) {
        const gs = (ps[k] - pt[k]) / TS / n
        for (let d = 0; d <= D; d++) grad[d][k] += F1[i][d] * gs
      }
      if (!cfg.stopGrad) {
        const a = ps.map((v) => -Math.log(v + 1e-12))
        const ea = pt.reduce((acc, v, k) => acc + v * a[k], 0)
        for (let k = 0; k < K; k++) {
          const gt = (pt[k] * (a[k] - ea)) / tt / n
          for (let d = 0; d <= D; d++) grad[d][k] += F2[i][d] * gt
        }
      }
    }
    for (let d = 0; d <= D; d++) for (let k = 0; k < K; k++) W[d][k] -= LR * (grad[d][k] + WD * W[d][k])
    if (cfg.center) for (let k = 0; k < K; k++) c[k] = M_CENTER * c[k] + (1 - M_CENTER) * batchMean[k]
    for (let d = 0; d <= D; d++) for (let k = 0; k < K; k++) Wt[d][k] = cfg.momentum * Wt[d][k] + (1 - cfg.momentum) * W[d][k]
  }
  return frames
}

export type Verdict = 'healthy' | 'constant collapse' | 'near-uniform collapse' | 'partial collapse'

export function verdict(f: DinoFrame): Verdict {
  if (f.marginal < 0.25) return 'constant collapse'
  if (f.perSample > 1.2) return 'near-uniform collapse'
  if (f.marginal < 0.9 * Math.log(CLUSTERS) || f.perSample > 0.3) return 'partial collapse'
  return 'healthy'
}
