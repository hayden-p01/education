import { gaussian, hungarian, iou, rng, type Box } from '../../../components/geom'

export const WORLD_W = 320
export const WORLD_H = 120
export const N_FRAMES = 20

export type Det = { box: Box; score: number; gt: number }
export type Gt = { id: number; box: Box; occluded: boolean }
export type Frame = { gt: Gt[]; dets: Det[] }

const mk = (cx: number, cy: number, w: number, h: number): Box => [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]

/** Three objects, one crossing (A and B), one short partial occlusion (C, frames 11 to 13), low-score clutter. Fully deterministic. */
export function makeScenario(seed = 4): Frame[] {
  const r = rng(seed)
  const frames: Frame[] = []
  for (let t = 0; t < N_FRAMES; t++) {
    const f = t / (N_FRAMES - 1)
    const objs = [
      { id: 0, cx: 30 + 260 * f, cy: 44 + 12 * f, w: 26, h: 34 },
      { id: 1, cx: 290 - 260 * f, cy: 70 - 10 * f, w: 26, h: 34 },
      { id: 2, cx: 150 + 40 * f, cy: 96 - 6 * f, w: 22, h: 26 },
    ]
    const gt: Gt[] = []
    const dets: Det[] = []
    for (const o of objs) {
      const occluded = o.id === 2 && t >= 11 && t <= 13
      gt.push({ id: o.id, box: mk(o.cx, o.cy, o.w, o.h), occluded })
      const nx = 1.6 * gaussian(r)
      const ny = 1.6 * gaussian(r)
      const nw = 1.2 * gaussian(r)
      const nh = 1.2 * gaussian(r)
      if (occluded) {
        // partially hidden: the visible part is smaller and the detector is unsure
        dets.push({ box: mk(o.cx + 4 + nx, o.cy + ny, o.w * 0.7 + nw, o.h * 0.8 + nh), score: 0.28 + 0.06 * r(), gt: o.id })
      } else {
        dets.push({ box: mk(o.cx + nx, o.cy + ny, o.w + nw, o.h + nh), score: 0.8 + 0.15 * r(), gt: o.id })
      }
    }
    // low-score background clutter (never a real object)
    if (t % 5 === 2) dets.push({ box: mk(40 + 240 * r(), 20 + 80 * r(), 18, 22), score: 0.18 + 0.2 * r(), gt: -1 })
    if (t === 7 || t === 15) dets.push({ box: mk(40 + 240 * r(), 20 + 80 * r(), 20, 24), score: 0.3 + 0.1 * r(), gt: -1 })
    frames.push({ gt, dets })
  }
  return frames
}

// ---------- constant velocity Kalman filter, one axis at a time ----------
export type Kf1 = { p: number; v: number; P: [number, number, number, number] } // P = [pp, pv, vp, vv]
const Q_ACC = 0.6
const R_MEAS = 3
export function kfInit(p: number): Kf1 {
  return { p, v: 0, P: [R_MEAS, 0, 0, 40] }
}
/** x' = F x with F = [[1,1],[0,1]], P' = F P F^T + Q. */
export function kfPredict(k: Kf1): Kf1 {
  const [a, b, c, d] = k.P
  const pp = a + b + c + d
  const pv = b + d
  const vp = c + d
  return {
    p: k.p + k.v,
    v: k.v,
    P: [pp + Q_ACC / 4, pv + Q_ACC / 2, vp + Q_ACC / 2, d + Q_ACC],
  }
}
/** Update with position measurement z, H = [1 0]. */
export function kfUpdate(k: Kf1, z: number): Kf1 {
  const [a, b, c, d] = k.P
  const s = a + R_MEAS
  const k0 = a / s
  const k1 = c / s
  const y = z - k.p
  return { p: k.p + k0 * y, v: k.v + k1 * y, P: [(1 - k0) * a, (1 - k0) * b, c - k1 * a, d - k1 * b] }
}

export type Track = { id: number; x: Kf1; y: Kf1; w: number; h: number; misses: number; hits: number; age: number }
export const trackBox = (t: Track): Box => mk(t.x.p, t.y.p, t.w, t.h)
const center = (b: Box): [number, number] => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]

export type TrackerCfg = { high: number; low: number; byte: boolean; gate: number; maxAge: number }
export const DEFAULT_CFG: Omit<TrackerCfg, 'byte'> = { high: 0.5, low: 0.1, gate: 0.2, maxAge: 2 }

export type Pass = {
  rows: number[] // track ids
  cols: number[] // detection indices into Frame.dets
  iou: number[][] // rows x cols
  match: [number, number][] // [row index, col index]
}
export type FrameRec = {
  t: number
  preds: { id: number; box: Box }[]
  pass1: Pass
  pass2: Pass | null
  matched: { id: number; det: number; low: boolean }[]
  unmatched: number[] // track ids with no detection this frame
  born: { id: number; det: number }[]
  deleted: number[]
  out: { id: number; box: Box; coast: boolean }[] // all live tracks after update
  stats: Stats
}
export type Stats = { gt: number; fn: number; fp: number; idsw: number; mota: number; created: number; deleted: number }

function associate(tracks: Track[], boxes: Box[], gate: number): { iou: number[][]; match: [number, number][] } {
  const m = tracks.map((t) => boxes.map((b) => iou(trackBox(t), b)))
  const match: [number, number][] = []
  if (tracks.length && boxes.length) {
    const asg = hungarian(m.map((row) => row.map((v) => 1 - v)))
    asg.forEach((j, i) => {
      if (j >= 0 && m[i][j] >= gate) match.push([i, j])
    })
  }
  return { iou: m, match }
}

export function runTracker(frames: Frame[], byte: boolean, cfg = DEFAULT_CFG): FrameRec[] {
  let tracks: Track[] = []
  let nextId = 1
  const recs: FrameRec[] = []
  let created = 0
  let deletedTotal = 0
  let gtTotal = 0
  let fn = 0
  let fp = 0
  let idsw = 0
  const lastId = new Map<number, number>()
  frames.forEach((fr, t) => {
    // predict
    tracks = tracks.map((tr) => ({ ...tr, x: kfPredict(tr.x), y: kfPredict(tr.y), age: tr.age + 1 }))
    const preds = tracks.map((tr) => ({ id: tr.id, box: trackBox(tr) }))
    const hiIdx = fr.dets.map((d, i) => (d.score >= cfg.high ? i : -1)).filter((i) => i >= 0)
    const loIdx = fr.dets.map((d, i) => (d.score >= cfg.low && d.score < cfg.high ? i : -1)).filter((i) => i >= 0)
    // pass 1: all tracks vs high-score detections
    const a1 = associate(tracks, hiIdx.map((i) => fr.dets[i].box), cfg.gate)
    const pass1: Pass = { rows: tracks.map((x) => x.id), cols: hiIdx, iou: a1.iou, match: a1.match }
    const matched: FrameRec['matched'] = a1.match.map(([r, c]) => ({ id: tracks[r].id, det: hiIdx[c], low: false }))
    const takenTracks = new Set(a1.match.map(([r]) => r))
    const takenHi = new Set(a1.match.map(([, c]) => c))
    // pass 2 (ByteTrack): leftover tracks vs low-score detections
    let pass2: Pass | null = null
    if (byte) {
      const left = tracks.map((_, i) => i).filter((i) => !takenTracks.has(i))
      const a2 = associate(left.map((i) => tracks[i]), loIdx.map((i) => fr.dets[i].box), cfg.gate)
      pass2 = { rows: left.map((i) => tracks[i].id), cols: loIdx, iou: a2.iou, match: a2.match }
      for (const [r, c] of a2.match) {
        matched.push({ id: tracks[left[r]].id, det: loIdx[c], low: true })
        takenTracks.add(left[r])
      }
    }
    // update matched tracks
    const byId = new Map(tracks.map((tr) => [tr.id, tr]))
    for (const m of matched) {
      const tr = byId.get(m.id)!
      const [cx, cy] = center(fr.dets[m.det].box)
      const b = fr.dets[m.det].box
      tr.x = kfUpdate(tr.x, cx)
      tr.y = kfUpdate(tr.y, cy)
      tr.w = 0.6 * tr.w + 0.4 * (b[2] - b[0])
      tr.h = 0.6 * tr.h + 0.4 * (b[3] - b[1])
      tr.misses = 0
      tr.hits++
    }
    const matchedIds = new Set(matched.map((m) => m.id))
    const unmatched = tracks.filter((tr) => !matchedIds.has(tr.id)).map((tr) => tr.id)
    for (const tr of tracks) if (!matchedIds.has(tr.id)) tr.misses++
    // births: unmatched high-score detections only
    const born: FrameRec['born'] = []
    hiIdx.forEach((di, c) => {
      if (takenHi.has(c)) return
      const b = fr.dets[di].box
      const [cx, cy] = center(b)
      const tr: Track = { id: nextId++, x: kfInit(cx), y: kfInit(cy), w: b[2] - b[0], h: b[3] - b[1], misses: 0, hits: 1, age: 0 }
      tracks.push(tr)
      born.push({ id: tr.id, det: di })
      created++
    })
    // deletions
    const deleted = tracks.filter((tr) => tr.misses > cfg.maxAge).map((tr) => tr.id)
    deletedTotal += deleted.length
    tracks = tracks.filter((tr) => tr.misses <= cfg.maxAge)
    const out = tracks.map((tr) => ({ id: tr.id, box: trackBox(tr), coast: tr.misses > 0 }))

    // metrics: tracks that received a detection this frame are the output
    const outBoxes = tracks.filter((tr) => tr.misses === 0)
    gtTotal += fr.gt.length
    const cost = fr.gt.map((g) => outBoxes.map((o) => 1 - iou(g.box, trackBox(o))))
    const asg = cost.length && outBoxes.length ? hungarian(cost) : fr.gt.map(() => -1)
    const usedOut = new Set<number>()
    fr.gt.forEach((g, i) => {
      const j = asg[i]
      if (j >= 0 && cost[i][j] <= 0.5) {
        usedOut.add(j)
        const tid = outBoxes[j].id
        const prev = lastId.get(g.id)
        if (prev !== undefined && prev !== tid) idsw++
        lastId.set(g.id, tid)
      } else fn++
    })
    fp += outBoxes.length - usedOut.size
    recs.push({
      t,
      preds,
      pass1,
      pass2,
      matched,
      unmatched,
      born,
      deleted,
      out,
      stats: { gt: gtTotal, fn, fp, idsw, mota: 1 - (fn + fp + idsw) / Math.max(1, gtTotal), created, deleted: deletedTotal },
    })
  })
  return recs
}
