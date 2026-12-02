/** Toy compounding-error model: the learner errs with probability eps per step while on track; once off track it stays off with probability `persist`. */

/** Persist probability after n rounds of DAgger relabeling: 1 (never recovers) for BC, falling as 1 / (1 + n). */
export const persistAfter = (n: number): number => 1 / (1 + n)

/** Exact expected number of off-track steps over a horizon T. Cost is 1 per off-track step. */
export function expectedCost(T: number, eps: number, persist: number): number {
  let off = 0
  let total = 0
  for (let t = 0; t < T; t++) {
    off = off * persist + (1 - off) * eps
    total += off
  }
  return total
}

/** Cost curve for horizons 1..Tmax. */
export function costCurve(Tmax: number, eps: number, persist: number): number[] {
  const out: number[] = []
  let off = 0
  let total = 0
  for (let t = 0; t < Tmax; t++) {
    off = off * persist + (1 - off) * eps
    total += off
    out.push(total)
  }
  return out
}

/** Worst-case bounds for BC (T^2 eps) and DAgger (T eps, with unit recovery cost). */
export const bcBound = (T: number, eps: number): number => T * T * eps
export const daggerBound = (T: number, eps: number): number => T * eps
