import { useCallback, useSyncExternalStore } from 'react'

export const SKIM_KEY = 'linear-algebra-skim-mode'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function safeStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** Skim mode: observable on/off flag, persisted as '1' or '0'. Works in memory when storage is missing or throws. */
export function createSkimModeStore(storage: StorageLike | null = safeStorage()) {
  let value = false
  try {
    value = storage?.getItem(SKIM_KEY) === '1'
  } catch {
    value = false
  }
  const listeners = new Set<() => void>()

  const store = {
    get: (): boolean => value,
    set(v: boolean) {
      if (v === value) return
      value = v
      try {
        storage?.setItem(SKIM_KEY, v ? '1' : '0')
      } catch {
        /* storage unavailable: keep in memory */
      }
      listeners.forEach((l) => l())
    },
    toggle() {
      store.set(!value)
    },
    subscribe(l: () => void) {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
  }
  return store
}

export type SkimModeStore = ReturnType<typeof createSkimModeStore>

export const skimModeStore: SkimModeStore = createSkimModeStore()

// Keep other tabs in sync.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (e) => {
    if (e.key === SKIM_KEY) skimModeStore.set(e.newValue === '1')
  })
}

export function useSkimMode(): [boolean, (v: boolean) => void] {
  const v = useSyncExternalStore(skimModeStore.subscribe, skimModeStore.get, () => false)
  const set = useCallback((next: boolean) => skimModeStore.set(next), [])
  return [v, set]
}
