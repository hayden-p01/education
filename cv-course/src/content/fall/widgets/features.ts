/** Smoothing filters and per-frame fall features from keypoints. Pure functions, no DOM. */
import { EDGES, type Frame, type Seq } from './pose'

export type Filter = 'none' | 'ema' | 'oneeuro'

/** Linear interpolation over low-confidence keypoints (hold at the ends). Returns new frames. */
export function fillGaps(frames: Frame[], thr = 0.3): Frame[] {
  const out = frames.map((f) => ({ x: f.x.slice(), y: f.y.slice(), c: f.c.slice() }))
  for (let k = 0; k < 17; k++) {
    const good: number[] = []
    frames.forEach((f, i) => f.c[k] >= thr && good.push(i))
    if (!good.length) continue
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].c[k] >= thr) continue
      let a = -1
      let b = -1
      for (const g of good) {
        if (g < i) a = g
        if (g > i && b < 0) b = g
      }
      for (const key of ['x', 'y'] as const) {
        if (a < 0) out[i][key][k] = frames[b][key][k]
        else if (b < 0) out[i][key][k] = frames[a][key][k]
        else out[i][key][k] = frames[a][key][k] + ((frames[b][key][k] - frames[a][key][k]) * (i - a)) / (b - a)
      }
    }
  }
  return out
}

/** One Euro filter (Casiez et al. 2012) for a scalar stream. */
export class OneEuro {
  private xPrev: number | null = null
  private dxPrev = 0
  private fps: number
  private minCutoff: number
  private beta: number
  private dCutoff: number
  constructor(fps: number, minCutoff = 1.0, beta = 0.02, dCutoff = 1.0) {
    this.fps = fps
    this.minCutoff = minCutoff
    this.beta = beta
    this.dCutoff = dCutoff
  }
  private alpha(cutoff: number) {
    const tau = 1 / (2 * Math.PI * cutoff)
    return 1 / (1 + tau * this.fps)
  }
  next(x: number): number {
    if (this.xPrev === null) {
      this.xPrev = x
      return x
    }
    const dx = (x - this.xPrev) * this.fps
    const ad = this.alpha(this.dCutoff)
    this.dxPrev = ad * dx + (1 - ad) * this.dxPrev
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dxPrev)
    const a = this.alpha(cutoff)
    this.xPrev = a * x + (1 - a) * this.xPrev
    return this.xPrev
  }
}

export function smoothFrames(frames: Frame[], kind: Filter, fps: number, emaAlpha = 0.3): Frame[] {
  if (kind === 'none') return frames
  const out = frames.map((f) => ({ x: f.x.slice(), y: f.y.slice(), c: f.c.slice() }))
  for (let k = 0; k < 17; k++) {
    for (const key of ['x', 'y'] as const) {
      const oe = new OneEuro(fps)
      let prev = frames[0][key][k]
      frames.forEach((f, i) => {
        const v = f[key][k]
        if (kind === 'ema') prev = i === 0 ? v : emaAlpha * v + (1 - emaAlpha) * prev
        else prev = oe.next(v)
        out[i][key][k] = prev
      })
    }
  }
  return out
}

/** Standing body height in pixels: nose to mean ankle over the first 10 frames (median). */
export function bodyHeight(frames: Frame[]): number {
  const v = frames.slice(0, 10).map((f) => (f.y[15] + f.y[16]) / 2 - f.y[0])
  v.sort((a, b) => a - b)
  return v[Math.floor(v.length / 2)]
}

export type Features = {
  hipH: number[] // hip height above the floor, in body heights
  hipV: number[] // vertical hip velocity, body heights per second (negative = falling)
  torso: number[] // torso angle from vertical, degrees
  aspect: number[] // bounding box width / height
}

export function computeFeatures(frames: Frame[], floorY: number, fps: number, bodyH: number): Features {
  const hipH: number[] = []
  const torso: number[] = []
  const aspect: number[] = []
  for (const f of frames) {
    const hy = (f.y[11] + f.y[12]) / 2
    const hx = (f.x[11] + f.x[12]) / 2
    const sy = (f.y[5] + f.y[6]) / 2
    const sx = (f.x[5] + f.x[6]) / 2
    hipH.push((floorY - hy) / bodyH)
    torso.push((Math.atan2(Math.abs(sx - hx), hy - sy) * 180) / Math.PI)
    const xs = f.x
    const ys = f.y
    const pad = 0.06 * bodyH
    const w = Math.max(...xs) - Math.min(...xs) + pad
    const h = Math.max(...ys) - Math.min(...ys) + pad
    aspect.push(w / h)
  }
  const hipV = hipH.map((_, i) => {
    const a = Math.max(0, i - 1)
    const b = Math.min(hipH.length - 1, i + 1)
    return ((hipH[b] - hipH[a]) * fps) / (b - a)
  })
  return { hipH, hipV, torso, aspect }
}

/** Rule: a fast drop in the last 0.6 s, then torso near horizontal and hip low. Returns the first frame it fires, or -1. */
export function ruleFires(f: Features, fps: number, vThr = -0.8, angThr = 60, hipThr = 0.3): number {
  const w = Math.round(0.6 * fps)
  for (let i = 0; i < f.hipV.length; i++) {
    let minV = 0
    for (let j = Math.max(0, i - w); j <= i; j++) minV = Math.min(minV, f.hipV[j])
    if (minV < vThr && f.torso[i] > angThr && f.hipH[i] < hipThr) return i
  }
  return -1
}

export function analyse(seq: Seq, filter: Filter) {
  const filled = fillGaps(seq.frames)
  const sm = smoothFrames(filled, filter, seq.fps)
  const bh = bodyHeight(filled)
  return {
    bodyH: bh,
    frames: sm,
    feat: computeFeatures(sm, seq.floorY, seq.fps, bh),
    raw: computeFeatures(filled, seq.floorY, seq.fps, bh),
  }
}

export { EDGES }
