// Orchestrates runs: earlier steps first, one run at a time, one Python globals dict per notebook.
import type { Notebook } from './notebook'
import { stepIndex } from './notebook'
import { getEngine } from './runtime'
import { getNb, getStep, updateNb, updateStep } from './store'
import { planRun, priorMessage, type StepRecord } from './stepStatus'

const globalsByNotebook = new Map<string, unknown>()
let queue: Promise<unknown> = Promise.resolve()

const records = (nb: Notebook): Record<string, StepRecord> => getNb(nb.id).steps

/** Run step `stepId`, first running any earlier step that has not run or was edited since. */
export function runStep(nb: Notebook, stepId: string): Promise<void> {
  const k = stepIndex(nb, stepId)
  const job = queue.then(() => doRun(nb, k)).catch(() => {})
  queue = job
  return job
}

async function doRun(nb: Notebook, k: number): Promise<void> {
  const plan = planRun(nb, records(nb), k)
  const target = nb.steps[k].id
  updateNb(nb, () => ({ busy: true }))
  updateStep(nb, target, { running: true, note: priorMessage(plan) })
  let engine
  try {
    engine = await getEngine()
  } catch {
    updateStep(nb, target, { running: false, note: null })
    updateNb(nb, () => ({ busy: false }))
    return
  }
  let g = globalsByNotebook.get(nb.id)
  if (!g) globalsByNotebook.set(nb.id, (g = engine.newGlobals()))
  for (const i of plan) {
    const id = nb.steps[i].id
    const code = getStep(nb, id).code
    updateStep(nb, id, { running: true })
    await new Promise((r) => setTimeout(r, 0)) // let the UI paint "running" before the main thread blocks
    const res = engine.run(g, code)
    const names = nb.steps[i].show ?? res.assigned
    const shown = res.error ? [] : engine.describe(g, names)
    const values = engine.describeAll(g)
    updateStep(nb, id, {
      running: false,
      note: null,
      hasRun: true,
      stdout: res.stdout,
      error: res.error,
      shown,
      ranCode: res.error ? null : code,
    })
    updateNb(nb, (s) => ({ values: Object.fromEntries(values.map((v) => [v.name, v.value])), runs: s.runs + 1 }))
    if (res.error) {
      if (i !== k) updateStep(nb, target, { note: `Step ${i + 1} failed, so this step did not run.` })
      break
    }
  }
  updateStep(nb, target, { running: false })
  updateNb(nb, () => ({ busy: false }))
}

/** Set the code of a step (editing). */
export function setCode(nb: Notebook, stepId: string, code: string): void {
  updateStep(nb, stepId, { code })
}

/** Restore the original code and clear this step's output. */
export function resetStep(nb: Notebook, stepId: string): void {
  const def = nb.steps[stepIndex(nb, stepId)]
  updateStep(nb, stepId, { code: def.code, ranCode: null, stdout: '', error: null, shown: [], hasRun: false, note: null })
}
