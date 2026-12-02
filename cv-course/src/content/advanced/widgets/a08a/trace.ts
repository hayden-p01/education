export type V2 = [number, number]
export const CIRCLES: { c: V2; r: number }[] = [
  { c: [330, 112], r: 52 },
  { c: [190, 150], r: 28 },
]
/** Signed distance to the union of two circles: positive outside, negative inside, 1-Lipschitz. */
export function sdf(p: V2): number {
  return Math.min(...CIRCLES.map((k) => Math.hypot(p[0] - k.c[0], p[1] - k.c[1]) - k.r))
}
export type Trace = { points: V2[]; radii: number[]; hit: boolean }
/** Sphere tracing: step along the unit direction d by sdf(p) / L until the distance is below eps. */
export function sphereTrace(o: V2, d: V2, L = 1, f: (p: V2) => number = sdf, eps = 0.5, maxSteps = 40, far = 600): Trace {
  const n = Math.hypot(d[0], d[1])
  const u: V2 = [d[0] / n, d[1] / n]
  const points: V2[] = [o]
  const radii: number[] = []
  let s = 0
  for (let i = 0; i < maxSteps; i++) {
    const p = points[points.length - 1]
    const dist = f(p)
    radii.push(Math.max(dist, 0))
    if (dist < eps) return { points, radii, hit: true }
    s += dist / L
    if (s > far) return { points, radii, hit: false }
    points.push([o[0] + s * u[0], o[1] + s * u[1]])
  }
  return { points, radii, hit: false }
}
