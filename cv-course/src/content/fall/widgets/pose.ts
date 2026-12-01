/**
 * Procedural COCO-17 pose sequences for the skeleton timeline widget.
 * A small articulated side-view model (hip, torso, thighs, shins, arms, head) is driven by keyframed
 * joint channels, then given seeded keypoint noise and a few missing keypoints. All data is synthetic.
 *
 * Output coordinates are image pixels (u right, v down), like a real pose model, in a 640 x 250 frame.
 */
import { gaussian, rng } from '../../../components/geom'

export const KP_NAMES = ['nose', 'leye', 'reye', 'lear', 'rear', 'lsho', 'rsho', 'lelb', 'relb', 'lwri', 'rwri', 'lhip', 'rhip', 'lknee', 'rknee', 'lank', 'rank'] as const
export const EDGES: [number, number][] = [
  [0, 1], [0, 2], [1, 3], [2, 4], [5, 6], [5, 7], [7, 9], [6, 8], [8, 10], [5, 11], [6, 12], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
]
export type Frame = { x: number[]; y: number[]; c: number[] }
export type SeqKind = 'fall' | 'sitlie'
export type Seq = {
  kind: SeqKind
  label: string
  fps: number
  frames: Frame[]
  phases: { t0: number; label: string }[]
  floorY: number
  frameW: number
  frameH: number
  /** sofa rectangle in pixels (sit/lie sequence only) */
  sofa?: { seat: [number, number, number, number]; back: [number, number, number, number] }
}

export const FPS = 20
export const DURATION = 4
export const PX_PER_H = 190 // pixels per body height
export const FLOOR_Y = 232
export const X0 = 50
const NOISE = 0.008 // keypoint noise in body heights (about 1.5 px)

type Keys = [number, number][]

/** Piecewise-linear keyframes, then two box blurs of width `win` seconds so velocities are continuous. */
function channel(keys: Keys, win = 0.18): (t: number) => number {
  const dt = 0.005
  const n = Math.round(DURATION / dt) + 1
  let a = Array.from({ length: n }, (_, i) => {
    const t = i * dt
    if (t <= keys[0][0]) return keys[0][1]
    for (let k = 1; k < keys.length; k++) {
      if (t <= keys[k][0]) {
        const [t0, v0] = keys[k - 1]
        const [t1, v1] = keys[k]
        return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
      }
    }
    return keys[keys.length - 1][1]
  })
  const w = Math.max(1, Math.round(win / dt / 2))
  for (let pass = 0; pass < 2; pass++) {
    const b = a.slice()
    for (let i = 0; i < n; i++) {
      let s = 0
      let c = 0
      for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) {
        s += a[j]
        c++
      }
      b[i] = s / c
    }
    a = b
  }
  return (t) => {
    const f = Math.min(n - 1, Math.max(0, t / dt))
    const i0 = Math.floor(f)
    const i1 = Math.min(n - 1, i0 + 1)
    return a[i0] + (a[i1] - a[i0]) * (f - i0)
  }
}

type Channels = Record<'hipX' | 'hipH' | 'omega' | 'theta' | 'gait' | 'phi0' | 'kap0' | 'armA' | 'armS' | 'tilt', (t: number) => number>

const D2R = Math.PI / 180

function fallChannels(): Channels {
  return {
    hipX: channel([[0, 0.1], [1.4, 1.08], [1.9, 1.42], [2.5, 1.78], [4, 1.78]], 0.1),
    hipH: channel([[0, 0.53], [1.35, 0.53], [1.6, 0.47], [1.95, 0.43], [2.1, 0.38], [2.22, 0.28], [2.32, 0.16], [2.42, 0.09], [2.5, 0.09], [4, 0.09]], 0.12),
    omega: channel([[0, 0], [4, 0]]),
    theta: channel([[0, 2 * D2R], [1.3, 2 * D2R], [1.6, 20 * D2R], [1.95, 28 * D2R], [2.2, 55 * D2R], [2.5, 88 * D2R], [4, 90 * D2R]], 0.2),
    gait: channel([[0, 0.45], [1.3, 0.5], [1.6, 0.8], [2.0, 0.1], [2.4, 0], [4, 0]]),
    phi0: channel([[0, 0], [1.9, 0], [2.1, -0.15], [2.5, -1.45], [4, -1.52]], 0.2),
    kap0: channel([[0, 0.05], [2.0, 0.15], [2.5, 0.35], [4, 0.3]]),
    armA: channel([[0, 0.5], [1.3, 0.5], [1.7, 0.1], [4, 0.1]]),
    armS: channel([[0, 0], [1.4, 0], [1.9, 1.7], [2.4, 1.5], [2.7, 0.4], [4, 0.25]], 0.2),
    tilt: channel([[0, 0.05], [1.6, 0.05], [2.0, 0.25], [2.5, 0.0], [4, 0]]),
  }
}

function sitChannels(): Channels {
  return {
    hipX: channel([[0, 0.2], [1.2, 1.04], [1.8, 1.04], [2.7, 1.17], [4, 1.2]], 0.1),
    hipH: channel([[0, 0.53], [1.7, 0.53], [2.0, 0.5], [2.5, 0.37], [2.8, 0.29], [3.0, 0.285], [3.9, 0.3], [4, 0.3]], 0.12),
    omega: channel([[0, 0], [1.15, 0], [1.75, Math.PI], [4, Math.PI]], 0.15),
    theta: channel([[0, 2 * D2R], [1.7, 2 * D2R], [2.1, 14 * D2R], [2.7, 3 * D2R], [3.0, 3 * D2R], [3.85, -86 * D2R], [4, -86 * D2R]], 0.2),
    gait: channel([[0, 0.45], [0.9, 0.45], [1.3, 0], [4, 0]]),
    phi0: channel([[0, 0], [1.8, 0], [2.7, 1.45], [3.0, 1.45], [3.85, 1.52], [4, 1.52]], 0.2),
    kap0: channel([[0, 0.05], [1.8, 0.05], [2.7, 1.4], [3.0, 1.4], [3.85, 0.5], [4, 0.5]], 0.2),
    armA: channel([[0, 0.5], [0.9, 0.5], [1.3, 0.05], [4, 0.05]]),
    armS: channel([[0, 0], [2.0, 0], [2.7, 0.15], [3.0, 0.15], [3.8, 0.2], [4, 0.2]], 0.2),
    tilt: channel([[0, 0.05], [1.8, 0.05], [3.0, 0.1], [3.8, 0.0], [4, 0]]),
  }
}

/** Forward kinematics at time t: keypoint positions (u, v) in pixels, before noise. */
function pose(ch: Channels, t: number): { x: number[]; y: number[] } {
  const th = ch.theta(t)
  const om = ch.omega(t) + 0.35 // 0.35 rad oblique camera so left and right limbs separate
  const cw = Math.cos(om)
  const sw = Math.sin(om)
  const gp = 2 * Math.PI * 0.9 * t
  const A = ch.gait(t)
  const phi0 = ch.phi0(t)
  const kap0 = ch.kap0(t)
  const aA = ch.armA(t)
  const aS = ch.armS(t)
  const tilt = ch.tilt(t)
  // local coordinates (fwd, up, lat) relative to the hip centre; lat = +1 is the person's left side
  const pts: [number, number, number][] = new Array(17)
  const u: [number, number] = [Math.sin(th), Math.cos(th)]
  const shC: [number, number] = [0.3 * u[0], 0.3 * u[1]]
  const thH = th + tilt
  const uh: [number, number] = [Math.sin(thH), Math.cos(thH)]
  const f: [number, number] = [Math.cos(thH), -Math.sin(thH)]
  const hc: [number, number] = [shC[0] + 0.1 * uh[0], shC[1] + 0.1 * uh[1]]
  pts[0] = [hc[0] + 0.055 * f[0], hc[1] + 0.055 * f[1], 0]
  pts[1] = [hc[0] + 0.035 * f[0] + 0.025 * uh[0], hc[1] + 0.035 * f[1] + 0.025 * uh[1], 0.02]
  pts[2] = [pts[1][0], pts[1][1], -0.02]
  pts[3] = [hc[0] - 0.012 * f[0], hc[1] - 0.012 * f[1], 0.05]
  pts[4] = [pts[3][0], pts[3][1], -0.05]
  for (const side of [0, 1]) {
    const lat = side === 0 ? 1 : -1
    const sgn = side === 0 ? 1 : -1
    const sho: [number, number, number] = [shC[0], shC[1], 0.07 * lat]
    pts[5 + side] = sho
    const psi = -th + aS + sgn * aA * Math.sin(gp + Math.PI)
    const elb: [number, number, number] = [sho[0] + 0.17 * Math.sin(psi), sho[1] - 0.17 * Math.cos(psi), sho[2]]
    pts[7 + side] = elb
    const e = 0.35
    pts[9 + side] = [elb[0] + 0.16 * Math.sin(psi + e), elb[1] - 0.16 * Math.cos(psi + e), sho[2]]
    pts[11 + side] = [0, 0, 0.04 * lat]
    const phi = phi0 + sgn * A * Math.sin(gp)
    const kap = kap0 + 0.9 * A * Math.max(0, sgn * Math.cos(gp))
    const kn: [number, number, number] = [0.245 * Math.sin(phi), -0.245 * Math.cos(phi), 0.04 * lat]
    pts[13 + side] = kn
    pts[15 + side] = [kn[0] + 0.246 * Math.sin(phi - kap), kn[1] - 0.246 * Math.cos(phi - kap), 0.04 * lat]
  }
  // ground contact: the lowest point may not go below the floor, the hip height trajectory is otherwise followed
  const minUp = Math.min(...pts.map((p) => p[1]))
  const hipH = Math.max(ch.hipH(t), -minUp + 0.012)
  const hx = ch.hipX(t)
  return {
    x: pts.map((p) => X0 + PX_PER_H * (hx + p[0] * cw + p[2] * sw)),
    y: pts.map((p) => FLOOR_Y - PX_PER_H * (hipH + p[1])),
  }
}

export function makeSequence(kind: SeqKind, seed = 7): Seq {
  const ch = kind === 'fall' ? fallChannels() : sitChannels()
  const r = rng(seed + (kind === 'fall' ? 0 : 100))
  const n = Math.round(DURATION * FPS) + 1
  const frames: Frame[] = []
  for (let i = 0; i < n; i++) {
    const p = pose(ch, i / FPS)
    const c = p.x.map(() => 0.86 + 0.12 * r())
    const x = p.x.map((v) => v + PX_PER_H * NOISE * gaussian(r))
    const y = p.y.map((v) => v + PX_PER_H * NOISE * gaussian(r))
    // random dropouts (about 4 percent of keypoints), plus structured occlusions
    for (let k = 0; k < 17; k++) if (r() < 0.04) c[k] = 0
    if (kind === 'fall' && i >= 47 && i <= 53) {
      c[15] = 0
      c[16] = 0
    }
    if (kind === 'sitlie' && i >= 38 && i <= 46) {
      c[13] = 0
      c[15] = 0
    }
    frames.push({ x, y, c })
  }
  const seq: Seq = {
    kind,
    label: kind === 'fall' ? 'Walk, stumble, fall, lie still' : 'Walk, sit on a sofa, lie down',
    fps: FPS,
    frames,
    phases:
      kind === 'fall'
        ? [{ t0: 0, label: 'walking' }, { t0: 1.4, label: 'stumble' }, { t0: 1.95, label: 'falling' }, { t0: 2.5, label: 'lying still' }]
        : [{ t0: 0, label: 'walking' }, { t0: 1.2, label: 'turning' }, { t0: 1.8, label: 'sitting down' }, { t0: 3.0, label: 'lying down on the sofa' }],
    floorY: FLOOR_Y,
    frameW: 640,
    frameH: 250,
  }
  if (kind === 'sitlie') {
    const sx = (h: number) => X0 + PX_PER_H * h
    const seatTop = FLOOR_Y - PX_PER_H * 0.27
    seq.sofa = {
      seat: [sx(0.85), seatTop, sx(1.75) - sx(0.85), FLOOR_Y - seatTop],
      back: [sx(1.65), FLOOR_Y - PX_PER_H * 0.62, sx(1.75) - sx(1.65), PX_PER_H * 0.62 - 0],
    }
  }
  return seq
}

export function phaseAt(seq: Seq, t: number): string {
  let lab = seq.phases[0].label
  for (const p of seq.phases) if (t >= p.t0) lab = p.label
  return lab
}
