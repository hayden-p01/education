import { gaussian, rng } from '../../../components/geom'

export const CN = 36

/** Synthetic image for the Canny figure: a bright rectangle, a mid-gray disk and noise. Row-major CN x CN, 0..255. */
export function cannyImage(seed = 21, noise = 7): number[] {
  const r = rng(seed)
  const out: number[] = []
  for (let v = 0; v < CN; v++)
    for (let u = 0; u < CN; u++) {
      let g = 40
      if (u >= 5 && u <= 19 && v >= 6 && v <= 22) g = 210
      if (Math.hypot(u - 26, v - 24) <= 6) g = 130
      out.push(Math.min(255, Math.max(0, g + noise * gaussian(r))))
    }
  return out
}

const at = (a: number[], u: number, v: number) => a[Math.min(CN - 1, Math.max(0, v)) * CN + Math.min(CN - 1, Math.max(0, u))]

function conv(a: number[], k: number[][]): number[] {
  const h = (k.length - 1) / 2
  const out = new Array<number>(CN * CN)
  for (let v = 0; v < CN; v++)
    for (let u = 0; u < CN; u++) {
      let s = 0
      for (let i = 0; i < k.length; i++) for (let j = 0; j < k.length; j++) s += k[i][j] * at(a, u + j - h, v + i - h)
      out[v * CN + u] = s
    }
  return out
}

const G5 = [1, 4, 6, 4, 1].map((x) => x / 16)
export const gauss5 = (a: number[]): number[] => conv(a, G5.map((r) => G5.map((c) => r * c)))

export type CannySteps = { smooth: number[]; mag: number[]; nms: number[]; strong: number[]; weak: number[]; edges: number[]; hi: number; lo: number }

/** Canny step by step on a CN x CN image. Masks are 0/1. Thresholds in gradient-magnitude units (Sobel, so about 4x the gray jump). */
export function cannySteps(img: number[], lo = 60, hi = 180): CannySteps {
  const smooth = gauss5(gauss5(img))
  const gx = conv(smooth, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
  const gy = conv(smooth, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]])
  const mag = gx.map((x, i) => Math.hypot(x, gy[i]))
  const nms = new Array<number>(CN * CN).fill(0)
  for (let v = 0; v < CN; v++)
    for (let u = 0; u < CN; u++) {
      const i = v * CN + u
      const a = (((Math.atan2(gy[i], gx[i]) * 180) / Math.PI) + 180) % 180 // 0..180
      let du = 1
      let dv = 0
      if (a >= 22.5 && a < 67.5) { du = 1; dv = 1 } else if (a >= 67.5 && a < 112.5) { du = 0; dv = 1 } else if (a >= 112.5 && a < 157.5) { du = -1; dv = 1 }
      const m = mag[i]
      if (m >= at(mag, u + du, v + dv) && m >= at(mag, u - du, v - dv)) nms[i] = m
    }
  const strong = nms.map((m) => (m >= hi ? 1 : 0))
  const weak = nms.map((m) => (m >= lo && m < hi ? 1 : 0))
  const edges = strong.slice()
  const stack: number[] = []
  strong.forEach((s, i) => s && stack.push(i))
  while (stack.length) {
    const i = stack.pop()!
    const u = i % CN
    const v = Math.floor(i / CN)
    for (let dv = -1; dv <= 1; dv++)
      for (let du = -1; du <= 1; du++) {
        const x = u + du
        const y = v + dv
        if (x < 0 || y < 0 || x >= CN || y >= CN) continue
        const j = y * CN + x
        if (weak[j] && !edges[j]) { edges[j] = 1; stack.push(j) }
      }
  }
  return { smooth, mag, nms, strong, weak, edges, hi, lo }
}
