// Pure step-status logic: which steps must run before step k, and what each progress dot shows.
import type { Notebook } from './notebook'

export type StepRecord = {
  /** Code currently in the cell (edited or original). */
  code: string
  /** Code of the last successful run, or null if never run (or it failed). */
  ranCode: string | null
}

export type DotState = 'todo' | 'done' | 'stale'

/** Code of each step as currently shown, falling back to the notebook's own. */
export function currentCode(nb: Notebook, records: Record<string, StepRecord | undefined>, i: number): string {
  return records[nb.steps[i].id]?.code ?? nb.steps[i].code
}

/**
 * Indices to run, in order, to run step `k`: every earlier step that has not run or whose code changed since it
 * ran, then `k` itself. Unfixed bug steps are skipped as prerequisites: later steps cannot depend on them.
 */
export function planRun(nb: Notebook, records: Record<string, StepRecord | undefined>, k: number): number[] {
  const plan: number[] = []
  for (let i = 0; i < k; i++) {
    const r = records[nb.steps[i].id]
    const code = currentCode(nb, records, i)
    const upToDate = r?.ranCode === code
    if (upToDate) continue
    if (nb.steps[i].bug && code === nb.steps[i].code) continue
    plan.push(i)
  }
  plan.push(k)
  return plan
}

/** Dot state for the strip: done when run with the current code, stale when run with older code. */
export function dotState(nb: Notebook, records: Record<string, StepRecord | undefined>, i: number): DotState {
  const r = records[nb.steps[i].id]
  if (!r || r.ranCode === null) return 'todo'
  return r.ranCode === currentCode(nb, records, i) ? 'done' : 'stale'
}

/** "Running steps 1 and 2 first…" */
export function priorMessage(plan: number[]): string | null {
  const before = plan.slice(0, -1).map((i) => i + 1)
  if (before.length === 0) return null
  const list = before.length === 1 ? String(before[0]) : `${before.slice(0, -1).join(', ')} and ${before[before.length - 1]}`
  return `Running step${before.length > 1 ? 's' : ''} ${list} first…`
}
