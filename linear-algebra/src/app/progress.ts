import { useSyncExternalStore } from 'react'

export type ProgressState = {
  /** route paths marked done */
  done: Record<string, true>
  /** last visited route path, for the continue card */
  last: string | null
}

export const STORAGE_KEY = 'linear-algebra-progress-v1'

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

/** A tiny observable store. Works (in memory) when localStorage is missing or throws. */
export function createProgressStore(storage: StorageLike | null = safeStorage()) {
  let state: ProgressState = EMPTY
  try {
    state = parse(storage?.getItem(STORAGE_KEY) ?? null)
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
      if (state.last === path) return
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
