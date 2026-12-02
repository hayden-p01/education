import { gaussian, rng } from '../../../../components'
import { apply, det, type Mat2, type Vec2 } from '../../../../components/linalg'

export type Preset = { value: string; label: string; m: Mat2 }
export const PRESETS: Preset[] = [
  { value: 'stretch', label: 'Stretch x by 2', m: [2, 0, 0, 1] },
  { value: 'rotate', label: 'Rotate 30°', m: [0.87, -0.5, 0.5, 0.87] },
  { value: 'shear', label: 'Shear', m: [1, 1, 0, 1] },
  { value: 'shape', label: 'Stretch and tilt', m: [1.5, 0.5, 0.5, 1] },
  { value: 'squash', label: 'Squash to a line', m: [1, 1, 0.5, 0.5] },
]
export const matches = (a: Mat2, b: Mat2): boolean => a.every((x, i) => Math.abs(x - b[i]) < 1e-9)

/** Three fixed arrows used in the arrows reading. */
export const ARROWS: Vec2[] = [[1, 0.5], [-0.5, 1], [1, -1]]

/** A deterministic round cloud of n points, standard deviation `s`, centered on the origin. */
export function cloud(n = 120, s = 0.9, seed = 7): Vec2[] {
  const r = rng(seed)
  const pts: Vec2[] = []
  for (let i = 0; i < n; i++) pts.push([s * gaussian(r), s * gaussian(r)])
  return pts
}

/** Covariance of points about their mean, as a row-major 2x2 (divides by n). */
export function covariance(pts: readonly Vec2[]): Mat2 {
  const n = pts.length
  const mx = pts.reduce((a, p) => a + p[0], 0) / n
  const my = pts.reduce((a, p) => a + p[1], 0) / n
  let a = 0
  let b = 0
  let d = 0
  for (const p of pts) {
    a += (p[0] - mx) ** 2
    b += (p[0] - mx) * (p[1] - my)
    d += (p[1] - my) ** 2
  }
  return [a / n, b / n, b / n, d / n]
}

export const mapPoints = (m: Mat2, pts: readonly Vec2[]): Vec2[] => pts.map((p) => apply(m, p))

/** Area of the image of the unit square divided by its own area: |det|. */
export const areaFactor = (m: Mat2): number => Math.abs(det(m))

export type LayerInfo = {
  weight: [number, number]
  x: [number, number]
  y: [number, number]
  params: number
  /** 'ok' when a correct layer; for the transposed-weight bug: 'error' (shapes fail) or 'silent' (square, wrong values). */
  status: 'ok' | 'error' | 'silent'
  message: string
}

/** Shapes of an nn.Linear(inF, outF) on a batch, or of a hand-written layer that forgot the transpose. */
export function layerInfo(inF: number, outF: number, batch: number, forgotTranspose: boolean): LayerInfo {
  const weight: [number, number] = [outF, inF]
  const x: [number, number] = [batch, inF]
  const params = inF * outF + outF
  if (!forgotTranspose) return { weight, x, y: [batch, outF], params, status: 'ok', message: 'X @ W.T + b has shape ' + `(${batch}, ${outF})` }
  if (inF !== outF) {
    return { weight, x, y: [batch, outF], params, status: 'error', message: `RuntimeError: mm: mat1 and mat2 shapes cannot be multiplied (${batch}x${inF} and ${outF}x${inF})` }
  }
  return { weight, x, y: [batch, outF], params, status: 'silent', message: 'No error: W is square, so X @ W runs. The numbers are wrong.' }
}
