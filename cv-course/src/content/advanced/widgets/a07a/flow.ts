/** Aperture problem and Lucas-Kanade on an analytic scene: a soft-edged bright square on a dark background. */

export const SQ0 = 20
export const SQ1 = 44
const W = 2 // edge softness in pixels
const BG = 0.15
const FG = 0.85

const sig = (t: number) => 1 / (1 + Math.exp(-t))
const dsig = (t: number) => {
  const s = sig(t)
  return s * (1 - s)
}

/** Image intensity at a (possibly fractional) position. */
export function intensity(x: number, y: number): number {
  return BG + (FG - BG) * sig((x - SQ0) / W) * sig((SQ1 - x) / W) * sig((y - SQ0) / W) * sig((SQ1 - y) / W)
}

/** Analytic spatial gradient of the intensity. */
export function gradient(x: number, y: number): [number, number] {
  const a = sig((x - SQ0) / W)
  const b = sig((SQ1 - x) / W)
  const c = sig((y - SQ0) / W)
  const d = sig((SQ1 - y) / W)
  const da = dsig((x - SQ0) / W) / W
  const db = -dsig((SQ1 - x) / W) / W
  const dc = dsig((y - SQ0) / W) / W
  const dd = -dsig((SQ1 - y) / W) / W
  const k = FG - BG
  return [k * (da * b + a * db) * c * d, k * a * b * (dc * d + c * dd)]
}

export type Line = { nx: number; ny: number; d: number }
export type WindowResult = {
  tensor: { a: number; b: number; c: number } // [[a, b], [b, c]] = sum of [[Ix^2, IxIy], [IxIy, Iy^2]]
  lambda1: number
  lambda2: number
  kind: 'flat' | 'edge' | 'corner'
  flow: [number, number]
  error: number
  lines: Line[]
}

export const FLAT_EIG = 0.02
export const EDGE_RATIO = 0.05

/** Eigenvalues of [[a, b], [b, c]], largest first. */
export function eig2(a: number, b: number, c: number): [number, number] {
  const m = (a + c) / 2
  const r = Math.hypot((a - c) / 2, b)
  return [m + r, m - r]
}

/**
 * Lucas-Kanade in a (2h+1)^2 window centred on (cx, cy), for a true shift of (u, v) between frames.
 * Frame 2 is frame 1 translated by (u, v), so I2(x, y) = I(x - u, y - v) and It = I2 - I1.
 */
export function lucasKanade(cx: number, cy: number, half: number, u: number, v: number): WindowResult {
  let a = 0
  let b = 0
  let c = 0
  let bx = 0
  let by = 0
  const lines: Line[] = []
  for (let j = -half; j <= half; j++) {
    for (let i = -half; i <= half; i++) {
      const x = cx + i
      const y = cy + j
      const [ix, iy] = gradient(x, y)
      const it = intensity(x - u, y - v) - intensity(x, y)
      a += ix * ix
      b += ix * iy
      c += iy * iy
      bx += -ix * it
      by += -iy * it
      const g = Math.hypot(ix, iy)
      if (g > 0.01) lines.push({ nx: ix / g, ny: iy / g, d: -it / g })
    }
  }
  const [l1, l2] = eig2(a, b, c)
  const kind = l1 < FLAT_EIG ? 'flat' : l2 < EDGE_RATIO * l1 ? 'edge' : 'corner'
  let flow: [number, number] = [0, 0]
  if (kind === 'corner') {
    const det = a * c - b * b
    flow = [(c * bx - b * by) / det, (a * by - b * bx) / det]
  } else if (kind === 'edge') {
    // minimum-norm solution: only the component along the dominant eigenvector is determined
    const ang = 0.5 * Math.atan2(2 * b, a - c)
    const ex = Math.cos(ang)
    const ey = Math.sin(ang)
    const s = (ex * bx + ey * by) / l1
    flow = [s * ex, s * ey]
  }
  return { tensor: { a, b, c }, lambda1: l1, lambda2: l2, kind, flow, error: Math.hypot(flow[0] - u, flow[1] - v), lines }
}

/** Clip the line n . p = d to the square [-R, R]^2; returns null if it misses. */
export function clipLine(l: Line, R: number): [number, number, number, number] | null {
  const pts: [number, number][] = []
  const { nx, ny, d } = l
  const tryAt = (x: number, y: number) => {
    if (Math.abs(x) <= R + 1e-9 && Math.abs(y) <= R + 1e-9) pts.push([x, y])
  }
  if (Math.abs(ny) > 1e-9) {
    tryAt(-R, (d + nx * R) / ny)
    tryAt(R, (d - nx * R) / ny)
  }
  if (Math.abs(nx) > 1e-9) {
    tryAt((d + ny * R) / nx, -R)
    tryAt((d - ny * R) / nx, R)
  }
  if (pts.length < 2) return null
  return [pts[0][0], pts[0][1], pts[1][0], pts[1][1]]
}
