import { applyH, gaussian, homographyDLT, planeHomography, ransac, rng, type Mat3, type Vec2 } from '../../../components/geom'

/** Rectified shelf plane size in "shelf units". */
export const SHELF_W = 300
export const SHELF_H = 180
export const PANEL_W = 320
export const PANEL_H = 240

export type Rect = [number, number, number, number]
export const rectCorners = (r: Rect): Vec2[] => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]

/** Product rectangles on the shelf plane: 3 rows of random widths, seeded. */
export function shelfProducts(seed = 5): Rect[] {
  const r = rng(seed)
  const out: Rect[] = []
  for (let row = 0; row < 3; row++) {
    const y0 = 8 + row * 58
    let x = 8
    while (x < SHELF_W - 40) {
      const w = Math.min(SHELF_W - 8 - x, 28 + Math.floor(r() * 26))
      if (w < 20) break
      out.push([x, y0, x + w - 4, y0 + 46])
      x += w
    }
  }
  return out
}

/** The four corners of the shelf bay on the rectified plane: TL, TR, BR, BL. */
export const SHELF_CORNERS: Vec2[] = [[0, 0], [SHELF_W, 0], [SHELF_W, SHELF_H], [0, SHELF_H]]
/** Where the bay corners really are in the photo (the "truth" the reader should drag the handles to). */
export const TRUE_CORNERS: Vec2[] = [[40, 40], [270, 64], [282, 196], [28, 214]]
/** Where the handles start: a few pixels off. */
export const START_CORNERS: Vec2[] = [[62, 24], [252, 88], [302, 172], [14, 230]]
/** Output panel origin so the 300x180 rectified plane sits centered in a 320x240 panel. */
export const OUT_ORIGIN: Vec2 = [10, 30]
export const OUT_CORNERS: Vec2[] = SHELF_CORNERS.map((p) => [p[0] + OUT_ORIGIN[0], p[1] + OUT_ORIGIN[1]] as Vec2)

/** Homography from shelf plane to photo (the true camera). */
export const shelfToPhoto = (): Mat3 => homographyDLT(SHELF_CORNERS, TRUE_CORNERS)

/** Homography from the photo to the rectified panel given the four handles. dst ~ H src. */
export const rectifyH = (handles: Vec2[]): Mat3 => homographyDLT(handles, OUT_CORNERS)

/** Product polygons (4 corners each) in the photo, and after rectification with handles `handles`. */
export function productPolys(products: Rect[], handles: Vec2[]): { photo: Vec2[][]; rect: Vec2[][]; ideal: Vec2[][]; rmsErr: number; angleErr: number } {
  const Hp = shelfToPhoto()
  const Hr = rectifyH(handles)
  const photo = products.map((p) => rectCorners(p).map((c) => applyH(Hp, c)))
  const rect = photo.map((poly) => poly.map((c) => applyH(Hr, c)))
  const ideal = products.map((p) => rectCorners(p).map((c) => [c[0] + OUT_ORIGIN[0], c[1] + OUT_ORIGIN[1]] as Vec2))
  let se = 0
  let n = 0
  let ae = 0
  let an = 0
  rect.forEach((poly, i) => {
    poly.forEach((c, j) => {
      se += (c[0] - ideal[i][j][0]) ** 2 + (c[1] - ideal[i][j][1]) ** 2
      n++
    })
    // top edge should be horizontal, left edge vertical
    ae += Math.abs(Math.atan2(poly[1][1] - poly[0][1], poly[1][0] - poly[0][0]))
    ae += Math.abs(Math.atan2(poly[3][0] - poly[0][0], poly[3][1] - poly[0][1]))
    an += 2
  })
  return { photo, rect, ideal, rmsErr: Math.sqrt(se / n), angleErr: ((ae / an) * 180) / Math.PI }
}

// ---------------- RANSAC lab ----------------

export const H_TRUE: Mat3 = [
  [1.02, 0.08, 14],
  [-0.06, 0.97, -9],
  [0.0004, 0.0002, 1],
]
export type Match = { src: Vec2; dst: Vec2; inlier: boolean }
export const N_MATCHES = 50

/** Matches between two views related by H_TRUE. Point i is an outlier when its fixed draw u_i < frac, so changing `frac` only adds or removes outliers. */
export function makeMatches(frac: number, seed = 7, noise = 1.0): Match[] {
  const r = rng(seed)
  const out: Match[] = []
  for (let i = 0; i < N_MATCHES; i++) {
    const src: Vec2 = [20 + r() * 280, 20 + r() * 200]
    const u = r()
    const rx = 20 + r() * 280
    const ry = 20 + r() * 200
    const g1 = gaussian(r)
    const g2 = gaussian(r)
    const p = applyH(H_TRUE, src)
    const bad = u < frac
    out.push({ src, dst: bad ? [rx, ry] : [p[0] + noise * g1, p[1] + noise * g2], inlier: !bad })
  }
  return out
}

/** Fraction of the generated matches that are true inliers. */
export const inlierRatio = (m: Match[]): number => m.filter((x) => x.inlier).length / m.length

/** True if any three of the four points are (nearly) collinear, so a homography is degenerate. */
export function degenerate4(p: Vec2[]): boolean {
  const area = (a: Vec2, b: Vec2, c: Vec2) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
  for (let i = 0; i < 4; i++) {
    const q = p.filter((_, j) => j !== i)
    if (area(q[0], q[1], q[2]) < 150) return true
  }
  return false
}

export const transferError = (H: Mat3, m: Match): number => {
  const p = applyH(H, m.src)
  return Math.hypot(p[0] - m.dst[0], p[1] - m.dst[1])
}

export type RansacFrame = { sample: number[]; H: Mat3 | null; inliers: number[]; best: number[]; bestH: Mat3 | null; bestIter: number }

/** Run `iterations` RANSAC steps one at a time with geom.ransac (sharing one seeded rng) and record every hypothesis. */
export function ransacTrace(matches: Match[], iterations: number, threshold: number, seed = 3): RansacFrame[] {
  const r = rng(seed)
  const idx = matches.map((_, i) => i)
  const frames: RansacFrame[] = []
  let best: number[] = []
  let bestH: Mat3 | null = null
  let bestIter = 0
  for (let it = 0; it < iterations; it++) {
    let sample: number[] = []
    const res = ransac<number, Mat3>({
      data: idx,
      sampleSize: 4,
      fit: (s) => {
        sample = s
        const src = s.map((i) => matches[i].src)
        if (degenerate4(src)) return null
        const H = homographyDLT(src, s.map((i) => matches[i].dst))
        return H.flat().every(Number.isFinite) ? H : null
      },
      error: (H, i) => transferError(H, matches[i]),
      threshold,
      iterations: 1,
      rng: r,
    })
    if (res.model && res.inliers.length > best.length) {
      best = res.inliers
      bestH = res.model
      bestIter = it + 1
    }
    frames.push({ sample, H: res.model, inliers: res.inliers, best, bestH, bestIter })
  }
  return frames
}

/** Mean distance (px) between H and H_TRUE over the four panel corners. */
export function cornerError(H: Mat3): number {
  const c: Vec2[] = [[0, 0], [PANEL_W, 0], [PANEL_W, PANEL_H], [0, PANEL_H]]
  return c.reduce((s, p) => {
    const a = applyH(H, p)
    const b = applyH(H_TRUE, p)
    return s + Math.hypot(a[0] - b[0], a[1] - b[1])
  }, 0) / 4
}

export { planeHomography }
