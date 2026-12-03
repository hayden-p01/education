// Runs a notebook the way the page does, for tests: in a fresh globals dict, steps in order.
import type { Engine } from './engine'
import type { Notebook } from './notebook'
import { FORBIDDEN, untaught } from './taught'

/** Problems found; empty means the notebook is sound. */
export function checkNotebook(engine: Engine, nb: Notebook, allowed: Set<string> | null): string[] {
  const problems: string[] = []
  const at = (step: string, msg: string) => problems.push(`${nb.id} / ${step}: ${msg}`)
  if (!allowed) problems.push(`${nb.id}: lesson "${nb.lesson}" is not a route in the registry`)
  const g = engine.newGlobals()
  for (const s of nb.steps) {
    for (const [label, code] of [['code', s.code], ...(s.bug ? [['fix', s.bug.fix]] : [])] as [string, string][]) {
      if (FORBIDDEN.test(code)) at(s.id, `${label} uses a library Pyodide does not have here`)
      if (allowed) for (const n of untaught(code, allowed)) at(s.id, `${label} uses ${n}, which no lesson up to ${nb.lesson} has taught`)
    }
    const res = engine.run(g, s.code)
    if (s.bug) {
      if (!res.error) at(s.id, `bug step ran without raising ${s.bug.error}`)
      else if (res.error.type !== s.bug.error) at(s.id, `raised ${res.error.type}: ${res.error.message}, expected ${s.bug.error}`)
      const fixed = engine.run(g, s.bug.fix)
      if (fixed.error) at(s.id, `fix raised ${fixed.error.type}: ${fixed.error.message}`)
      else for (const e of s.expect ?? []) if (!fixed.stdout.includes(e)) at(s.id, `fix output lacks "${e}"`)
      continue
    }
    if (res.error) {
      at(s.id, `raised ${res.error.type}: ${res.error.message}`)
      break // later steps depend on this one
    }
    for (const e of s.expect ?? []) if (!res.stdout.includes(e)) at(s.id, `output lacks "${e}"; got ${JSON.stringify(res.stdout)}`)
  }
  return problems
}
