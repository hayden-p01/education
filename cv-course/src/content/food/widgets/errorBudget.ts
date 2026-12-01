/**
 * Error budget for m = rho * V, V ~ A * h, with all errors relative (fractions, not percent).
 * A and h here are the scale-free errors (mask, depth, plane). Scale enters V as s^3 (area s^2, height s),
 * so a linear scale error s gives about 3 s on volume. It is counted once, as its own term.
 */
export type BudgetIn = { area: number; height: number; scale: number; density: number }
export type BudgetOut = {
  terms: { key: 'area' | 'height' | 'scale' | 'density'; label: string; value: number }[]
  total: number
  /** Scale folded into area (2s) and height (s) and then treated as independent: undercounts. */
  naive: number
  /** Exact volume error for a linear scale error s: (1 + s)^3 - 1. */
  scaleExact: number
  /** Total if the single term is halved. */
  halved: Record<'area' | 'height' | 'scale' | 'density', number>
  /** Share of the variance of each term. */
  share: number[]
}

const quad = (xs: number[]) => Math.sqrt(xs.reduce((s, x) => s + x * x, 0))

export function budget(i: BudgetIn): BudgetOut {
  const vals = [i.area, i.height, 3 * i.scale, i.density]
  const total = quad(vals)
  const naive = quad([quad([i.area, 2 * i.scale]), quad([i.height, i.scale]), i.density])
  const keys = ['area', 'height', 'scale', 'density'] as const
  const halved = {} as BudgetOut['halved']
  keys.forEach((k, j) => {
    const v = [...vals]
    v[j] /= 2
    halved[k] = quad(v)
  })
  const v2 = total * total || 1
  return {
    terms: keys.map((k, j) => ({ key: k, label: ['area', 'height', 'scale x3', 'density'][j], value: vals[j] })),
    total,
    naive,
    scaleExact: (1 + i.scale) ** 3 - 1,
    halved,
    share: vals.map((x) => (x * x) / v2),
  }
}
