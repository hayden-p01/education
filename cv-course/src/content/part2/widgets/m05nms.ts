import { gaussian, iou, rng, type Box } from '../../../components/geom'

export type DetBox = { id: number; box: Box; score: number }
export type SceneKind = 'spread' | 'crowded'

export const SCENE_W = 640
export const SCENE_H = 360

/** Seeded candidate boxes: 5 jittered duplicates around each of 3 objects plus 3 low-score background boxes. */
export function makeScene(kind: SceneKind, seed = 7): DetBox[] {
  const r = rng(seed)
  const objs: { cx: number; cy: number; w: number; h: number }[] =
    kind === 'spread'
      ? [
          { cx: 150, cy: 185, w: 120, h: 150 },
          { cx: 330, cy: 195, w: 120, h: 140 },
          { cx: 510, cy: 180, w: 110, h: 150 },
        ]
      : [
          { cx: 210, cy: 185, w: 120, h: 150 },
          { cx: 256, cy: 195, w: 120, h: 140 },
          { cx: 500, cy: 180, w: 110, h: 150 },
        ]
  const out: DetBox[] = []
  let id = 0
  for (const o of objs) {
    for (let k = 0; k < 5; k++) {
      const jx = k === 0 ? 2 : 9
      const jw = k === 0 ? 0.02 : 0.07
      const cx = o.cx + gaussian(r) * jx
      const cy = o.cy + gaussian(r) * jx
      const w = o.w * (1 + gaussian(r) * jw)
      const h = o.h * (1 + gaussian(r) * jw)
      const score = Math.min(0.99, Math.max(0.35, (k === 0 ? 0.93 : 0.84 - 0.07 * k) + gaussian(r) * 0.03))
      out.push({ id: id++, box: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], score: Math.round(score * 100) / 100 })
    }
  }
  for (let k = 0; k < 3; k++) {
    const cx = 60 + r() * 520
    const cy = 60 + r() * 240
    const w = 60 + r() * 40
    const h = 60 + r() * 40
    out.push({ id: id++, box: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], score: Math.round((0.1 + r() * 0.22) * 100) / 100 })
  }
  return out
}

export type NmsStep = {
  /** the highest-scoring remaining box, kept */
  pick: number
  /** every remaining box compared with the pick, with its IoU and whether it is suppressed */
  compared: { id: number; iou: number; suppressed: boolean }[]
}

export type NmsTrace = {
  /** boxes under the score threshold (never considered) */
  below: number[]
  /** candidate ids in score order */
  order: number[]
  steps: NmsStep[]
  keep: number[]
}

/** Greedy NMS recorded one decision per step. Suppress when IoU > iouThr. */
export function greedyNms(boxes: DetBox[], iouThr: number, scoreThr: number): NmsTrace {
  const below = boxes.filter((b) => b.score < scoreThr).map((b) => b.id)
  const cand = boxes.filter((b) => b.score >= scoreThr).sort((a, b) => b.score - a.score || a.id - b.id)
  const byId = new Map(boxes.map((b) => [b.id, b]))
  const order = cand.map((b) => b.id)
  let remaining = order.slice()
  const steps: NmsStep[] = []
  const keep: number[] = []
  while (remaining.length) {
    const pick = remaining[0]
    const rest = remaining.slice(1)
    const compared = rest.map((id) => {
      const v = iou(byId.get(pick)!.box, byId.get(id)!.box)
      return { id, iou: v, suppressed: v > iouThr }
    })
    steps.push({ pick, compared })
    keep.push(pick)
    remaining = rest.filter((id) => !compared.find((c) => c.id === id)!.suppressed)
  }
  return { below, order, steps, keep }
}

/** The other box with the highest IoU against box `id`. */
export function mostOverlapping(boxes: DetBox[], id: number): { id: number; iou: number } | null {
  const me = boxes.find((b) => b.id === id)
  if (!me) return null
  let best: { id: number; iou: number } | null = null
  for (const b of boxes) {
    if (b.id === id) continue
    const v = iou(me.box, b.box)
    if (!best || v > best.iou) best = { id: b.id, iou: v }
  }
  return best
}
