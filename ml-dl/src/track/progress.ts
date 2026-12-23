import { useSyncExternalStore } from 'react'

export type ProgressState = {
  /** route paths marked done */
  done: Record<string, true>
  /** last visited route path, for the continue card */
  last: string | null
}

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
export function createProgressStore(key: string, storage: StorageLike | null = safeStorage()) {
  let state: ProgressState = EMPTY
  try {
    state = parse(storage?.getItem(key) ?? null)
  } catch {
    state = EMPTY
  }
  const listeners = new Set<() => void>()

  const commit = (next: ProgressState) => {
    state = next
    try {
      storage?.setItem(key, JSON.stringify(next))
    } catch {
      /* storage unavailable: keep in memory */
    }
    listeners.forEach((l) => l())
  }

  return {
    getState: (): ProgressState => state,
    subscribe(l: () => void) {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    toggleDone(path: string) {
      const done = { ...state.done }
      if (done[path]) delete done[path]
      else done[path] = true
      commit({ ...state, done })
    },
    setLast(path: string) {
      if (state.last !== path) commit({ ...state, last: path })
    },
    reset() {
      commit(EMPTY)
      try {
        storage?.removeItem(key)
      } catch {
        /* ignore */
      }
    },
  }
}

export type ProgressStore = ReturnType<typeof createProgressStore>

export function useProgress(store: ProgressStore): ProgressState {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState)
}

export const countDone = (state: ProgressState, paths: string[]): { done: number; total: number } => ({
  done: paths.filter((p) => state.done[p]).length,
  total: paths.length,
})
