import { rng } from '../../../../components'

/** A hand-made stand-in for RAFT's update operator on a 16 x 16 grid of feature cells (RAFT works at 1/8 resolution).
 *  It looks up correlations in a window of radius r around the current flow and moves toward the soft-argmax,
 *  then optionally shares flow with confident neighbours (the role the learned context plays in RAFT). */
export const G = 16 // grid size
const C = 8 // feature channels
const TEMP = 0.03
/** Each update moves only part of the way, like a learned GRU step; RAFT's 12 to 32 iterations rely on this. */
const DAMP = 0.5
/** Lookup sampling step in cells; RAFT samples the correlation volume bilinearly, so offsets are not integers either. */
export const STEP = 0.5
/** Number of samples per side of the lookup window of radius r. */
export const side = (r: number) => Math.round((2 * r) / STEP) + 1

type Wave = { fx: number; fy: number; ph: number }
const waves = (() => {
  const r = rng(21)
  return Array.from({ length: C }, () => Array.from({ length: 3 }, (): Wave => ({ fx: Math.round(1 + r() * 2) * (r() < 0.5 ? -1 : 1), fy: Math.round(r() * 3) * (r() < 0.5 ? -1 : 1), ph: r() * 2 * Math.PI })))
})()

const BLOB: [number, number] = [11, 11]
const OBJ: [number, number] = [4.5, 4.5]
const OBJ_DIR: [number, number] = [0.83, -0.55]
const BASE: [number, number] = [1.5, 0.8]

/** Feature field, periodic with period G; amplitude falls to 0 inside a textureless blob. */
export function field(x: number, y: number): number[] {
  const d = Math.hypot(x - BLOB[0], y - BLOB[1])
  const amp = Math.min(1, Math.max(0, (d - 1.5) / 2))
  return waves.map((ws) => amp * ws.reduce((s, w) => s + Math.cos((2 * Math.PI * (w.fx * x + w.fy * y)) / G + w.ph), 0))
}

/** The feature field sampled at 4 samples per cell and interpolated bilinearly, like RAFT's lookups in its correlation volume. */
const RES = 4
const GRID = Array.from({ length: G * RES * G * RES }, (_, k) => field((k % (G * RES)) / RES, Math.floor(k / (G * RES)) / RES))
export function fieldAt(x: number, y: number): number[] {
  const n = G * RES
  const gx = x * RES
  const gy = y * RES
  const x0 = Math.floor(gx)
  const y0 = Math.floor(gy)
  const tx = gx - x0
  const ty = gy - y0
  const at = (i: number, j: number) => GRID[(((j % n) + n) % n) * n + (((i % n) + n) % n)]
  const a = at(x0, y0)
  const b = at(x0 + 1, y0)
  const c = at(x0, y0 + 1)
  const d = at(x0 + 1, y0 + 1)
  return a.map((v, k) => (1 - ty) * ((1 - tx) * v + tx * b[k]) + ty * ((1 - tx) * c[k] + tx * d[k]))
}

const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0)
const cosine = (a: number[], b: number[]) => {
  const d = Math.sqrt(dot(a, a) * dot(b, b))
  return d < 1e-9 ? 0 : dot(a, b) / d
}

export type RaftState = { flow: [number, number][]; epe: number }

/** One matching problem: a global drift plus a fast object whose motion is `objMag` cells (the lookup radius limits the reach). */
export function makeProblem(objMag: number) {
  const trueFlow = (x: number, y: number): [number, number] => {
    const inObj = Math.hypot(x - OBJ[0], y - OBJ[1]) < 2.6
    return inObj ? [OBJ_DIR[0] * objMag, OBJ_DIR[1] * objMag] : [BASE[0] + 0.05 * (x - 8), BASE[1] - 0.04 * (y - 8)]
  }
  // Frame 1 features at a cell equal frame 2 features where the cell lands.
  const features1 = Array.from({ length: G * G }, (_, k) => {
    const x = k % G
    const y = Math.floor(k / G)
    const [u, v] = trueFlow(x, y)
    return fieldAt(x + u, y + v)
  })
  const conf = features1.map((f) => Math.sqrt(dot(f, f)))
  const epeOf = (flow: [number, number][]) => {
    let s = 0
    for (let y = 0; y < G; y++)
      for (let x = 0; x < G; x++) {
        const t = trueFlow(x, y)
        s += Math.hypot(flow[y * G + x][0] - t[0], flow[y * G + x][1] - t[1])
      }
    return s / (G * G)
  }
  /** Correlation window for cell (x, y) around flow (fx, fy): cosine scores on a (4r+1)^2 grid, row-major. */
  const lookup = (x: number, y: number, fx: number, fy: number, r: number): number[] => {
    const a = features1[y * G + x]
    const out: number[] = []
    const n = side(r)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) out.push(cosine(a, fieldAt(x + fx - r + i * STEP, y + fy - r + j * STEP)))
    return out
  }
  const iterate = (flow: [number, number][], r: number, smooth: boolean): [number, number][] => {
    const next: [number, number][] = flow.map((f, k) => {
      const sc = lookup(k % G, Math.floor(k / G), f[0], f[1], r)
      const m = Math.max(...sc)
      const e = sc.map((s) => Math.exp((s - m) / TEMP))
      const tot = e.reduce((a, b) => a + b, 0)
      const w = side(r)
      let du = 0
      let dv = 0
      e.forEach((p, q) => {
        du += (p / tot) * ((q % w) * STEP - r)
        dv += (p / tot) * (Math.floor(q / w) * STEP - r)
      })
      return [f[0] + DAMP * du, f[1] + DAMP * dv]
    })
    if (!smooth) return next
    // confidence-weighted sharing with the 4 neighbours: textureless cells copy their neighbours
    return next.map((f, k) => {
      const x = k % G
      const y = Math.floor(k / G)
      let su = conf[k] * f[0]
      let sv = conf[k] * f[1]
      let sw = conf[k] + 1e-6
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = Math.min(G - 1, Math.max(0, x + dx))
        const ny = Math.min(G - 1, Math.max(0, y + dy))
        const n = next[ny * G + nx]
        const wgt = 0.25 * conf[ny * G + nx] * Math.exp(-Math.hypot(n[0] - f[0], n[1] - f[1]) / 3)
        su += wgt * n[0]
        sv += wgt * n[1]
        sw += wgt
      }
      return conf[k] < 0.5 ? [su / sw, sv / sw] : [f[0], f[1]]
    })
  }
  /** Run `iters` iterations from zero flow; index 0 is the initial state. */
  const run = (r: number, smooth: boolean, iters = 12): RaftState[] => {
    let flow: [number, number][] = Array.from({ length: G * G }, () => [0, 0])
    const out: RaftState[] = [{ flow, epe: epeOf(flow) }]
    for (let k = 0; k < iters; k++) {
      flow = iterate(flow, r, smooth)
      out.push({ flow, epe: epeOf(flow) })
    }
    return out
  }
  return { trueFlow, lookup, iterate, run, conf }
}
