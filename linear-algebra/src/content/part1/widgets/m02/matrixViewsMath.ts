import type { Vec2 } from '../../../../components'

/** The plane window of MatrixViews: a square from -VIEW to VIEW on both axes. */
export const VIEW = 8
export const VIEW_PX = 400
const U = VIEW_PX / (2 * VIEW)

export type ViewMode = 'columns' | 'rows'
export const viewMode = (v: string): ViewMode => (v === 'rows' ? 'rows' : 'columns')

/** Math point to svg point (y flips). */
export const toView = (p: Vec2): Vec2 => [(p[0] + VIEW) * U, (VIEW - p[1]) * U]
/** Svg point to math point. */
export const fromView = (p: Vec2): Vec2 => [p[0] / U - VIEW, VIEW - p[1] / U]

/** Keep a point inside the window. */
export const clampView = (v: Vec2): Vec2 => [Math.min(VIEW, Math.max(-VIEW, v[0])), Math.min(VIEW, Math.max(-VIEW, v[1]))]

/** Round to the 0.5 grid, never returning -0. */
export const mvSnap = (v: number): number => {
  const r = Math.round(v * 2) / 2
  return Math.abs(r) < 1e-9 ? 0 : r
}

/** Svg `points` attribute for a polygon in math coordinates. */
export const mvPolyPoints = (pts: readonly Vec2[]): string =>
  pts.map((p) => toView(p)).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
