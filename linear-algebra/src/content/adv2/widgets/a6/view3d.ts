// A tiny orthographic projection shared by the 3D widgets (z up, x right-ish, y into the page).
import type { V3 } from './so3'

const AZ = (-38 * Math.PI) / 180
const EL = (24 * Math.PI) / 180
export function project(v: V3, cx: number, cy: number, k: number): [number, number] {
  const xr = v[0] * Math.cos(AZ) - v[1] * Math.sin(AZ)
  const yr = v[0] * Math.sin(AZ) + v[1] * Math.cos(AZ) // depth: larger is farther away
  const sy = v[2] * Math.cos(EL) + yr * Math.sin(EL)
  return [cx + k * xr, cy - k * sy]
}
