import { gaussian, rng } from '../../../../components'

export type Pt = [number, number]
export type DriftParams = {
  /** number of frames after the first (frames 0..n) */
  n: number
  /** per-frame flow noise, px per axis */
  sigma: number
  /** systematic flow bias, px per frame along x (flow tends to under-estimate motion) */
  bias: number
  occStart: number
  /** frames the point is hidden behind an occluder; 0 means never */
  occLen: number
  seed: number
}
export type DriftResult = {
  truth: Pt[]
  chained: Pt[]
  anchored: Pt[]
  visible: boolean[]
  errChained: number[]
  /** NaN while the point is occluded (the tracker reports it as not visible) */
  errAnchored: number[]
}

/** Ground-truth track: a gentle sine path, 6 px per frame sideways. */
export const truthAt = (t: number, n: number): Pt => [30 + 6 * t, 70 + 40 * Math.sin((2 * Math.PI * t) / n)]
/** Velocity of the occluder, whose motion the flow reports at the hidden point. */
export const OCCLUDER_VEL: Pt = [-2, 1]
/** Matching a patch to the query each frame is noisier per frame than flow, but its errors do not accumulate. */
export const ANCHOR_NOISE_FACTOR = 2

export function simulateDrift(p: DriftParams): DriftResult {
  const r = rng(p.seed)
  const z: number[][] = Array.from({ length: p.n + 1 }, () => [gaussian(r), gaussian(r), gaussian(r), gaussian(r)])
  const truth: Pt[] = []
  const chained: Pt[] = []
  const anchored: Pt[] = []
  const visible: boolean[] = []
  const errChained: number[] = []
  const errAnchored: number[] = []
  for (let t = 0; t <= p.n; t++) {
    const tr = truthAt(t, p.n)
    truth.push(tr)
    const hidden = p.occLen > 0 && t >= p.occStart && t < p.occStart + p.occLen
    visible.push(!hidden)
    if (t === 0) {
      chained.push([tr[0], tr[1]])
      anchored.push([tr[0], tr[1]])
    } else {
      const prevT = truth[t - 1]
      const d: Pt = hidden ? OCCLUDER_VEL : [tr[0] - prevT[0], tr[1] - prevT[1]]
      const c = chained[t - 1]
      chained.push([c[0] + d[0] - p.bias + p.sigma * z[t][0], c[1] + d[1] + p.sigma * z[t][1]])
      const a = anchored[t - 1]
      anchored.push(hidden ? [a[0], a[1]] : [tr[0] + ANCHOR_NOISE_FACTOR * p.sigma * z[t][2], tr[1] + ANCHOR_NOISE_FACTOR * p.sigma * z[t][3]])
    }
    errChained.push(Math.hypot(chained[t][0] - tr[0], chained[t][1] - tr[1]))
    errAnchored.push(hidden ? NaN : Math.hypot(anchored[t][0] - tr[0], anchored[t][1] - tr[1]))
  }
  return { truth, chained, anchored, visible, errChained, errAnchored }
}

/** Expected rms radial drift of a chain of n steps with per-axis noise sigma and bias per step. */
export const expectedChainRms = (n: number, sigma: number, bias: number): number => Math.sqrt(2 * n * sigma * sigma + (n * bias) ** 2)
