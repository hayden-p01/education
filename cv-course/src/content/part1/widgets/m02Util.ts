import type { Mat3, Vec2 } from '../../../components/geom'

/** Convert a pointer event to coordinates in an svg's viewBox (0 0 vbW vbH). Works for mouse, pen and touch. */
export function svgPoint(e: { clientX: number; clientY: number }, el: SVGSVGElement, vbW: number, vbH: number): Vec2 {
  const r = el.getBoundingClientRect()
  const w = r.width || vbW
  const h = r.height || vbH
  return [((e.clientX - r.left) / w) * vbW, ((e.clientY - r.top) / h) * vbH]
}

/** Format a 3x3 matrix as three monospace rows. */
export function fmtMat(M: Mat3, digits = 3): string {
  return M.map((r) => r.map((x) => (Math.abs(x) < 5e-10 ? 0 : x).toFixed(digits).padStart(digits + 5)).join(' ')).join('\n')
}

/** Scientific or fixed format that stays short. */
export function fmtNum(x: number, digits = 3): string {
  if (!Number.isFinite(x)) return String(x)
  if (x === 0) return '0'
  const a = Math.abs(x)
  return a >= 1e4 || a < 1e-3 ? x.toExponential(1) : x.toFixed(digits)
}

/** One cell to paint: grid index, colour token and opacity in 0..1. */
export type Cell = { i: number; color: string; a: number }

/** Group cells into a few svg paths by (colour, quantized opacity) so a 32 x 32 image costs about 20 elements instead of 1024. */
export function cellPaths(cells: Cell[], n: number, cell: number, levels = 24): { d: string; color: string; a: number }[] {
  const groups = new Map<string, { d: string; color: string; a: number }>()
  for (const c of cells) {
    const q = Math.round(Math.min(1, Math.max(0, c.a)) * levels)
    if (q === 0) continue
    const key = `${c.color}|${q}`
    let g = groups.get(key)
    if (!g) groups.set(key, (g = { d: '', color: c.color, a: q / levels }))
    g.d += `M${((c.i % n) * cell).toFixed(2)} ${(Math.floor(c.i / n) * cell).toFixed(2)}h${cell}v${cell}h${-cell}z`
  }
  return [...groups.values()]
}
