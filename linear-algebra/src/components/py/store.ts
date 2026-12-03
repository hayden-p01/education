// Tiny subscribe/notify store for notebook state. One module singleton, no other globals.
import { useSyncExternalStore } from 'react'
import type { Notebook } from './notebook'
import type { PyErrorInfo } from './engine'
import type { StepRecord } from './stepStatus'
import type { NamedValue, PyValue } from './values'

export type RuntimePhase = 'idle' | 'downloading' | 'numpy' | 'ready' | 'error'
export type RuntimeStatus = { phase: RuntimePhase; error?: string }

export type StepState = StepRecord & {
  running: boolean
  /** Status line while running, e.g. "Running steps 1 and 2 first…". */
  note: string | null
  stdout: string
  error: PyErrorInfo | null
  /** Variables drawn for this step's last run. */
  shown: NamedValue[]
  /** True once the step ran at least once since the last Reset. */
  hasRun: boolean
}

export type NotebookState = {
  steps: Record<string, StepState>
  /** Latest JS value of every Python variable after any run. */
  values: Record<string, PyValue>
  busy: boolean
  runs: number
}

const EMPTY_NB: NotebookState = { steps: {}, values: {}, busy: false, runs: 0 }
const EMPTY_STEP = (code: string): StepState => ({ code, ranCode: null, running: false, note: null, stdout: '', error: null, shown: [], hasRun: false })

let runtime: RuntimeStatus = { phase: 'idle' }
const notebooks = new Map<string, NotebookState>()
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((l) => l())
export const subscribe = (l: () => void): (() => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const getRuntime = (): RuntimeStatus => runtime
export function setRuntime(next: RuntimeStatus): void {
  runtime = next
  emit()
}

export const getNb = (id: string): NotebookState => notebooks.get(id) ?? EMPTY_NB

export function getStep(nb: Notebook, stepId: string): StepState {
  const found = getNb(nb.id).steps[stepId]
  if (found) return found
  const def = nb.steps.find((s) => s.id === stepId)
  return cachedEmpty(nb.id, stepId, def?.code ?? '')
}

// Stable snapshot for steps never touched, so useSyncExternalStore does not loop.
const empties = new Map<string, StepState>()
function cachedEmpty(nbId: string, stepId: string, code: string): StepState {
  const key = `${nbId}#${stepId}`
  let s = empties.get(key)
  if (!s) empties.set(key, (s = EMPTY_STEP(code)))
  return s
}

export function updateNb(nb: Notebook, patch: (s: NotebookState) => Partial<NotebookState>): void {
  const cur = getNb(nb.id)
  notebooks.set(nb.id, { ...cur, ...patch(cur) })
  emit()
}

export function updateStep(nb: Notebook, stepId: string, patch: Partial<StepState>): void {
  updateNb(nb, (s) => ({ steps: { ...s.steps, [stepId]: { ...getStep(nb, stepId), ...patch } } }))
}

/** Forget a notebook's state (tests only). */
export function resetStore(): void {
  notebooks.clear()
  empties.clear()
  runtime = { phase: 'idle' }
  emit()
}

export const useRuntimeStatus = (): RuntimeStatus => useSyncExternalStore(subscribe, getRuntime)

export const useStepState = (nb: Notebook, stepId: string): StepState => useSyncExternalStore(subscribe, () => getStep(nb, stepId))

export const useNotebookState = (nb: Notebook): NotebookState => useSyncExternalStore(subscribe, () => getNb(nb.id))

/** Latest JS value of a Python variable in this notebook after any run, or undefined before. */
export function useNotebookValue(nb: Notebook, name: string): PyValue | undefined {
  return useSyncExternalStore(subscribe, () => getNb(nb.id).values[name])
}

/** Status of a notebook: how many runs, whether a run is in progress, and the runtime phase. */
export function useNotebookStatus(nb: Notebook): { busy: boolean; runs: number; phase: RuntimePhase } {
  const s = useNotebookState(nb)
  const r = useRuntimeStatus()
  return { busy: s.busy, runs: s.runs, phase: r.phase }
}
