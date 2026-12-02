/** Flow magnitude (pixels) for a sideways move b at depth Z. */
export const flowPx = (f: number, b: number, Z: number): number => (f * b) / Z
/** Linearised depth error: sigma_Z = Z^2 sigma_u / (f b). */
export const sigmaZ = (f: number, b: number, Z: number, sigmaU: number): number => (Z * Z * sigmaU) / (f * b)
/** Exact depth interval for flow noise +-sigma_u: Z = f b / d. Infinity when the noise exceeds the flow. */
export function depthInterval(f: number, b: number, Z: number, sigmaU: number): [number, number] {
  const d = flowPx(f, b, Z)
  return [(f * b) / (d + sigmaU), d - sigmaU <= 0 ? Infinity : (f * b) / (d - sigmaU)]
}
/** Largest flow (search range, pixels) the matcher must cover for the nearest surface at Zmin. */
export const searchRange = (f: number, b: number, Zmin: number): number => (f * b) / Zmin
/** Largest baseline whose flow still fits a matcher window of w pixels, at depth Z. */
export const maxBaseline = (f: number, Z: number, w: number): number => (w * Z) / f
/** Baseline slider is logarithmic: index 0..100 maps from 5 mm to 2 m. */
export const BMIN = 0.005
export const BMAX = 2
export const baselineAt = (i: number): number => BMIN * Math.pow(BMAX / BMIN, i / 100)
export const indexOfBaseline = (b: number): number => (100 * Math.log(b / BMIN)) / Math.log(BMAX / BMIN)
