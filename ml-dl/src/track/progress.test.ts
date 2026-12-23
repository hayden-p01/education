import { describe, expect, it } from 'vitest'
import { countDone, createProgressStore } from './progress'

const memory = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  }
}

describe('progress store', () => {
  it('saves done lessons and the last visit under its own key', () => {
    const s = memory()
    const store = createProgressStore('x-progress', s)
    store.toggleDone('/snowman/a')
    store.setLast('/snowman/a')
    expect(createProgressStore('x-progress', s).getState()).toEqual({ done: { '/snowman/a': true }, last: '/snowman/a' })
    store.toggleDone('/snowman/a')
    expect(store.getState().done).toEqual({})
    store.reset()
    expect(s.data.size).toBe(0)
  })
  it('survives bad data and missing storage', () => {
    expect(createProgressStore('k', memory({ k: 'not json' })).getState().done).toEqual({})
    const store = createProgressStore('k', null)
    store.toggleDone('/a')
    expect(countDone(store.getState(), ['/a', '/b'])).toEqual({ done: 1, total: 2 })
  })
})
