import { gaussian, rng } from '../../../components/geom'

export const GW = 48
export const GH = 36

/** Semantic classes: 0 table (stuff), 1 plate (stuff), 2 apple (thing). */
export const CLASS_NAMES = ['table', 'plate', 'apple'] as const
/** Instance ids: 0 table, 1 plate, 2 apple A, 3 apple B. */
export const INST_NAMES = ['table', 'plate', 'apple A', 'apple B'] as const

export type Scene = {
  intensity: Float32Array
  cls: Uint8Array
  inst: Uint8Array
}

export type Pt = { u: number; v: number; pos: boolean }

const idx = (u: number, v: number) => v * GW + u

/** Synthetic scene: a plate with two overlapping apples. Apple B is drawn over apple A. Intensities are deliberately similar. */
export function makeScene(seed = 11): Scene {
  const r = rng(seed)
  const intensity = new Float32Array(GW * GH)
  const cls = new Uint8Array(GW * GH)
  const inst = new Uint8Array(GW * GH)
  const mean = [0.18, 0.5, 0.84, 0.8]
  for (let v = 0; v < GH; v++)
    for (let u = 0; u < GW; u++) {
      let id = 0
      const dp = ((u - 24) / 21) ** 2 + ((v - 19) / 15) ** 2
      if (dp <= 1) id = 1
      if ((u - 17.5) ** 2 + (v - 18) ** 2 <= 7.2 ** 2) id = 2
      if ((u - 28.5) ** 2 + (v - 17) ** 2 <= 7.6 ** 2) id = 3
      inst[idx(u, v)] = id
      cls[idx(u, v)] = id === 0 ? 0 : id === 1 ? 1 : 2
      intensity[idx(u, v)] = Math.min(1, Math.max(0, mean[id] + 0.02 * gaussian(r)))
    }
  return { intensity, cls, inst }
}

export type Grow = {
  /** BFS layer of each cell, or -1 when the cell is not in the mask. */
  layer: Int16Array
  maxLayer: number
}

/**
 * Stand-in for a promptable decoder. It is NOT SAM. A cell joins the mask when
 *  1. it is 4-connected to a positive point through cells that also qualify,
 *  2. its intensity is within `tol` of the mean intensity of the positive seeds, and
 *  3. its nearest prompt point (Euclidean) is a positive one.
 * layer[i] is the frontier step at which the cell joined.
 */
export function grow(scene: Scene, pts: Pt[], tol: number): Grow {
  const layer = new Int16Array(GW * GH).fill(-1)
  const pos = pts.filter((p) => p.pos)
  if (pos.length === 0) return { layer, maxLayer: 0 }
  let ref = 0
  for (const p of pos) ref += scene.intensity[idx(p.u, p.v)]
  ref /= pos.length
  const ok = (u: number, v: number) => {
    if (u < 0 || v < 0 || u >= GW || v >= GH) return false
    if (Math.abs(scene.intensity[idx(u, v)] - ref) > tol) return false
    let best = Infinity
    let bestPos = false
    for (const p of pts) {
      const d = (p.u - u) ** 2 + (p.v - v) ** 2
      if (d < best || (d === best && p.pos)) {
        best = d
        bestPos = p.pos
      }
    }
    return bestPos
  }
  let frontier: number[] = []
  for (const p of pos) {
    const i = idx(p.u, p.v)
    layer[i] = 0
    frontier.push(i)
  }
  let maxLayer = 0
  let step = 0
  while (frontier.length) {
    step++
    const next: number[] = []
    for (const i of frontier) {
      const u = i % GW
      const v = (i - u) / GW
      for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const uu = u + du
        const vv = v + dv
        if (!ok(uu, vv)) continue
        const j = idx(uu, vv)
        if (layer[j] !== -1) continue
        layer[j] = step
        next.push(j)
      }
    }
    if (next.length) maxLayer = step
    frontier = next
  }
  return { layer, maxLayer }
}

export function maskArea(g: Grow, t: number): number {
  let n = 0
  for (let i = 0; i < g.layer.length; i++) if (g.layer[i] >= 0 && g.layer[i] <= t) n++
  return n
}

/** Ground-truth instance under the first positive point, or -1. */
export function targetInstance(scene: Scene, pts: Pt[]): number {
  const p = pts.find((q) => q.pos)
  return p ? scene.inst[idx(p.u, p.v)] : -1
}

export function maskIoU(scene: Scene, g: Grow, t: number, target: number): { inter: number; union: number; gt: number; iou: number } {
  let inter = 0
  let m = 0
  let gt = 0
  for (let i = 0; i < g.layer.length; i++) {
    const inMask = g.layer[i] >= 0 && g.layer[i] <= t
    const inGt = scene.inst[i] === target
    if (inMask) m++
    if (inGt) gt++
    if (inMask && inGt) inter++
  }
  const union = m + gt - inter
  return { inter, union, gt, iou: union > 0 ? inter / union : 0 }
}
