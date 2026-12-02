import { useCallback, useSyncExternalStore } from 'react'

export const ADVANCED_KEY = 'linear-algebra-advanced-mode'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function safeStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** Observable on/off flag, persisted as '1' or '0'. Works in memory when storage is missing or throws. */
export function createAdvancedModeStore(storage: StorageLike | null = safeStorage()) {
  let value = false
  try {
    value = storage?.getItem(ADVANCED_KEY) === '1'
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
        storage?.setItem(ADVANCED_KEY, v ? '1' : '0')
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

export type AdvancedModeStore = ReturnType<typeof createAdvancedModeStore>

export const advancedModeStore: AdvancedModeStore = createAdvancedModeStore()

// Keep other tabs in sync.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (e) => {
    if (e.key === ADVANCED_KEY) advancedModeStore.set(e.newValue === '1')
  })
}

export function useAdvancedMode(): [boolean, (v: boolean) => void] {
  const v = useSyncExternalStore(advancedModeStore.subscribe, advancedModeStore.get, () => false)
  const set = useCallback((next: boolean) => advancedModeStore.set(next), [])
  return [v, set]
}
