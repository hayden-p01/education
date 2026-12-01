import { applyH, gaussian, homographyDLT, homographyFromPlanarPose, inv3, lookAt, makeK, matVec, project, rng, rotX, rotZ, type Mat3, type Vec2, type Vec3 } from '../../../components/geom'

/** ISO/IEC 7810 ID-1 card, millimeters. */
export const CARD_W = 85.6
export const CARD_H = 53.98
export const IMG_W = 640
export const IMG_H = 480
export const K = makeK(700, 700, 320, 240)
const CAM = lookAt([0, -260, 430], [0, 0, 0], [0, 0, 1])
export const PLATE_R = 130

/** Card corners in the card frame (mm), in order TL, TR, BR, BL. */
export const CARD_RECT: Vec2[] = [
  [-CARD_W / 2, -CARD_H / 2],
  [CARD_W / 2, -CARD_H / 2],
  [CARD_W / 2, CARD_H / 2],
  [-CARD_W / 2, CARD_H / 2],
]

export type RefParams = { x: number; y: number; rot: number; tilt: number; noise: number }

export const pix = (X: Vec3): Vec2 => {
  const p = project(K, CAM.R, CAM.t, X)
  return [p.u, p.v]
}

/** Sqrt of |det| of the local Jacobian of a homography at pixel p: millimeters per pixel when H maps pixels to mm. */
export function scaleAt(H: Mat3, p: Vec2): number {
  const d = 0.5
  const a = applyH(H, [p[0] + d, p[1]])
  const b = applyH(H, [p[0] - d, p[1]])
  const c = applyH(H, [p[0], p[1] + d])
  const e = applyH(H, [p[0], p[1] - d])
  const ju = [(a[0] - b[0]) / (2 * d), (a[1] - b[1]) / (2 * d)]
  const jv = [(c[0] - e[0]) / (2 * d), (c[1] - e[1]) / (2 * d)]
  return Math.sqrt(Math.abs(ju[0] * jv[1] - ju[1] * jv[0]))
}

/** Pixel corners of the card for the given pose. tilt rotates about the card's long axis (lifts one long edge). */
export function cardCorners(p: Pick<RefParams, 'x' | 'y' | 'rot' | 'tilt'>): Vec2[] {
  const a = (p.rot * Math.PI) / 180
  const tl = (p.tilt * Math.PI) / 180
  const Rt = rotX(tl)
  const Rz = rotZ(a)
  return CARD_RECT.map(([cx, cy]) => {
    const v = matVec(Rz, matVec(Rt, [cx, cy, 0]))
    return pix([v[0] + p.x, v[1] + p.y, v[2]])
  })
}

/** True table-plane homography (pixels to millimeters on Z_w = 0). */
export const tableH = (): Mat3 => inv3(homographyFromPlanarPose(K, CAM.R, CAM.t))

export const platePx = (): Vec2 => pix([0, 0, 0])
export const plateOutline = (): Vec2[] => Array.from({ length: 48 }, (_, i) => pix([PLATE_R * Math.cos((i / 48) * 2 * Math.PI), PLATE_R * Math.sin((i / 48) * 2 * Math.PI), 0]))

const edge = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])

export type Sim = {
  truth: number
  clean: Vec2[]
  noisy: Vec2[]
  /** mm per pixel at the plate from the card homography, per trial */
  hom: number[]
  /** mm per pixel from the card's long edges alone, per trial */
  edgeScale: number[]
  /** scale at the card position from the true table homography (what a single number would see) */
  truthAtCard: number
}

/** Repeated noisy trials with a seeded RNG. Trial 0 is the one drawn. */
export function simulate(p: RefParams, trials = 200, seed = 7): Sim {
  const clean = cardCorners(p)
  const Ht = tableH()
  const pp = platePx()
  const truth = scaleAt(Ht, pp)
  const r = rng(seed)
  const hom: number[] = []
  const edgeScale: number[] = []
  let noisy0: Vec2[] = clean
  for (let k = 0; k < trials; k++) {
    const noisy = clean.map(([u, v]) => [u + p.noise * gaussian(r), v + p.noise * gaussian(r)] as Vec2)
    if (k === 0) noisy0 = noisy
    const H = homographyDLT(noisy, CARD_RECT)
    hom.push(scaleAt(H, pp))
    edgeScale.push((2 * CARD_W) / (edge(noisy[0], noisy[1]) + edge(noisy[3], noisy[2])))
  }
  const cc = clean.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0])
  return { truth, clean, noisy: noisy0, hom, edgeScale, truthAtCard: scaleAt(Ht, cc as Vec2) }
}

export const stats = (xs: number[]) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, xs.length - 1))
  return { mean: m, sd }
}

/** Relative volume error for a relative linear scale error e: (1 + e)^3 - 1. */
export const volErr = (e: number) => (1 + e) ** 3 - 1
