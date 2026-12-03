import { useSyncExternalStore } from 'react'
import { splitParts } from '../content/redirects'

export type ProgressState = {
  /** route paths marked done */
  done: Record<string, true>
  /** last visited route path, for the continue card */
  last: string | null
}

export const STORAGE_KEY = 'cv-course-progress-v1'

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const EMPTY: ProgressState = { done: {}, last: null }

function safeStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

function parse(raw: string | null): ProgressState {
  if (!raw) return EMPTY
  try {
    const v = JSON.parse(raw) as Partial<ProgressState> | null
    const done: Record<string, true> = {}
    if (v && typeof v.done === 'object' && v.done) for (const k of Object.keys(v.done)) if (v.done[k]) done[k] = true
    return { done, last: v && typeof v.last === 'string' ? v.last : null }
  } catch {
    return EMPTY
  }
}

/**
 * Carry progress saved under a route that was later split into parts (see content/redirects.ts): an old route
 * marked done marks every part done, and "continue where you left off" on an old route resumes at part 1.
 * Returns the same object when nothing changed.
 */
export function migrateProgress(state: ProgressState): ProgressState {
  let changed = false
  const done: Record<string, true> = {}
  for (const path of Object.keys(state.done)) {
    const parts = splitParts(path)
    if (parts) {
      changed = true
      for (const p of parts) done[p] = true
    } else done[path] = true
  }
  const lastParts = state.last ? splitParts(state.last) : undefined
  if (lastParts) changed = true
  return changed ? { done, last: lastParts ? lastParts[0] : state.last } : state
}

/** A tiny observable store. Works (in memory) when localStorage is missing or throws. */
export function createProgressStore(storage: StorageLike | null = safeStorage()) {
  let state: ProgressState = EMPTY
  try {
    const saved = parse(storage?.getItem(STORAGE_KEY) ?? null)
    state = migrateProgress(saved)
    if (state !== saved) storage?.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    state = EMPTY
  }
  const listeners = new Set<() => void>()

  const commit = (next: ProgressState) => {
    state = next
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* storage unavailable: keep in memory */
    }
    listeners.forEach((l) => l())
  }

  return {
    getState: (): ProgressState => state,
    subscribe(l: () => void) {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    isDone: (path: string) => !!state.done[path],
    setDone(path: string, value: boolean) {
      if (!!state.done[path] === value) return
      const done = { ...state.done }
      if (value) done[path] = true
      else delete done[path]
      commit({ ...state, done })
    },
    toggleDone(path: string) {
      this.setDone(path, !state.done[path])
    },
    setLast(path: string) {
      if (state.last === path || splitParts(path)) return
      commit({ ...state, last: path })
    },
    reset() {
      commit(EMPTY)
      try {
        storage?.removeItem(STORAGE_KEY)
      } catch {
        /* ignore */
      }
    },
  }
}

export type ProgressStore = ReturnType<typeof createProgressStore>

export const progressStore: ProgressStore = createProgressStore()

export function useProgress(): ProgressState {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getState, progressStore.getState)
}

/** done count and total over a list of paths */
export function countDone(state: ProgressState, paths: string[]): { done: number; total: number } {
  return { done: paths.filter((p) => state.done[p]).length, total: paths.length }
}
