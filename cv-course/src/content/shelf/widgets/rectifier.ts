import { applyH, clamp, homographyDLT, homographyFromPlanarPose, inv3, makeK, matMul, rng, rotYPR } from '../../../components/geom'
import type { Mat3, Vec2 } from '../../../components/geom'

/** Planogram bay in millimetres on the shelf front: x right, y down, origin at the top-left corner. */
export const BAY_W = 1200
export const BAY_H = 750
export const SLOT_W = 100
export const ROW_PITCH = 250
export const ROWS = 3
export const SLOTS = BAY_W / SLOT_W

export type Product = { row: number; slot: number; x1: number; x2: number; top: number; bottom: number }

/** Seeded products: each occupies one 100 mm slot, 70-92 mm wide, centred, 150-225 mm tall, sitting on the row baseline. */
export function makeProducts(seed = 5): Product[] {
  const r = rng(seed)
  const out: Product[] = []
  for (let row = 0; row < ROWS; row++) {
    const bottom = row * ROW_PITCH + 236
    for (let slot = 0; slot < SLOTS; slot++) {
      if (r() < 0.2) continue
      const w = 70 + r() * 22
      const cx = slot * SLOT_W + SLOT_W / 2
      out.push({ row, slot, x1: cx - w / 2, x2: cx + w / 2, top: bottom - (150 + r() * 75), bottom })
    }
  }
  return out
}

export type Pose = { yaw: number; pitch: number; dist: number }
export const DEFAULT_POSE: Pose = { yaw: 24, pitch: 6, dist: 2.1 }
export const IMG_W = 640
export const IMG_H = 300
const K = makeK(640, 640, IMG_W / 2, IMG_H / 2)

/**
 * Known planar-pose homography H_ps = K [r1 r2 t] from shelf-plane metres (X_w, Y_w, Z_w = 0) to image pixels.
 * The bay centre is placed on the optical axis at distance `dist` after the rotation.
 */
export function truthHomography(p: Pose = DEFAULT_POSE): Mat3 {
  const R = rotYPR((p.yaw * Math.PI) / 180, (p.pitch * Math.PI) / 180, 0)
  const c = [BAY_W / 2000, BAY_H / 2000, 0]
  const Rc = [0, 1, 2].map((i) => R[i][0] * c[0] + R[i][1] * c[1] + R[i][2] * c[2])
  const t = [-Rc[0], -Rc[1], -Rc[2] + p.dist]
  return homographyFromPlanarPose(K, R, t)
}

/** mm to pixels: H_ps with the metre scaling folded in. */
export function mmToImage(Hps: Mat3): Mat3 {
  return matMul(Hps, [[0.001, 0, 0], [0, 0.001, 0], [0, 0, 1]])
}

export const bayCornersMm: Vec2[] = [[0, 0], [BAY_W, 0], [BAY_W, BAY_H], [0, BAY_H]]

export function imageCorners(Himg: Mat3): Vec2[] {
  return bayCornersMm.map((c) => applyH(Himg, c))
}

export type Assignment = { product: Product; row: number; slot: number; ok: boolean; poly: Vec2[]; foot: Vec2 }

/**
 * Rectify: H maps image pixels to shelf mm, estimated from the (possibly mis-clicked) corners.
 * Each product's bottom-centre pixel is mapped through H and snapped to a row (nearest baseline) and a slot (floor(x / slot width)).
 */
export function rectify(clicked: Vec2[], Himg: Mat3, products: Product[]): { H: Mat3; assignments: Assignment[]; wrong: number } {
  const H = homographyDLT(clicked, bayCornersMm)
  const assignments = products.map((p) => {
    const foot = applyH(Himg, [(p.x1 + p.x2) / 2, p.bottom])
    const [mx, my] = applyH(H, foot)
    const row = clamp(Math.round((my - 236) / ROW_PITCH), 0, ROWS - 1)
    const slot = clamp(Math.floor(mx / SLOT_W), 0, SLOTS - 1)
    const quad: Vec2[] = [[p.x1, p.top], [p.x2, p.top], [p.x2, p.bottom], [p.x1, p.bottom]]
    const poly = quad.map((q) => applyH(H, applyH(Himg, q)))
    return { product: p, row, slot, ok: row === p.row && slot === p.slot, poly, foot }
  })
  return { H, assignments, wrong: assignments.filter((a) => !a.ok).length }
}

/** Inverse of the plane-to-image map: pixels to shelf mm (what findHomography on perfect corners returns, up to scale). */
export const imageToMm = (Himg: Mat3): Mat3 => inv3(Himg)
