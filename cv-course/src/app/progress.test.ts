import { describe, expect, it, vi } from 'vitest'
import { SPLIT_ROUTES } from '../content/redirects'
import { findEntry } from '../content/registry'
import { countDone, createProgressStore, migrateProgress, STORAGE_KEY } from './progress'

function memStorage(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init))
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    raw: m,
  }
}

describe('progress store', () => {
  it('starts empty and toggles done', () => {
    const s = createProgressStore(memStorage())
    expect(s.isDone('/course/00-the-map')).toBe(false)
    s.toggleDone('/course/00-the-map')
    expect(s.isDone('/course/00-the-map')).toBe(true)
    s.toggleDone('/course/00-the-map')
    expect(s.isDone('/course/00-the-map')).toBe(false)
  })

  it('persists and reloads', () => {
    const st = memStorage()
    const a = createProgressStore(st)
    a.setDone('/a', true)
    a.setLast('/b')
    const b = createProgressStore(st)
    expect(b.getState()).toEqual({ done: { '/a': true }, last: '/b' })
  })

  it('notifies subscribers only on change', () => {
    const s = createProgressStore(memStorage())
    const fn = vi.fn()
    const off = s.subscribe(fn)
    s.setDone('/a', true)
    s.setDone('/a', true)
    s.setLast('/a')
    s.setLast('/a')
    expect(fn).toHaveBeenCalledTimes(2)
    off()
    s.setDone('/a', false)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('reset clears everything', () => {
    const st = memStorage()
    const s = createProgressStore(st)
    s.setDone('/a', true)
    s.reset()
    expect(s.getState()).toEqual({ done: {}, last: null })
    expect(st.raw.has(STORAGE_KEY)).toBe(false)
  })

  it('survives corrupt data', () => {
    const s = createProgressStore(memStorage({ [STORAGE_KEY]: '{not json' }))
    expect(s.getState().done).toEqual({})
  })

  it('works in memory when storage is unavailable or throws', () => {
    const none = createProgressStore(null)
    none.setDone('/a', true)
    expect(none.isDone('/a')).toBe(true)
    const boom = {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('denied')
      },
      removeItem: () => {
        throw new Error('denied')
      },
    }
    const s = createProgressStore(boom)
    s.setDone('/a', true)
    expect(s.isDone('/a')).toBe(true)
    expect(() => s.reset()).not.toThrow()
  })

  it('counts done paths', () => {
    expect(countDone({ done: { '/a': true, '/z': true }, last: null }, ['/a', '/b'])).toEqual({ done: 1, total: 2 })
  })
})

describe('progress migration for split lessons', () => {
  it('marks every part done when the old route was done, and resumes an old last route at part 1', () => {
    const st = memStorage({
      [STORAGE_KEY]: JSON.stringify({ done: { '/course/02-classical-vision': true, '/course/00-the-map': true }, last: '/course/07-video-motion-pose' }),
    })
    const s = createProgressStore(st)
    expect(s.getState()).toEqual({
      done: { '/course/02-1-filters-and-edges': true, '/course/02-2-features-and-homography': true, '/course/00-the-map': true },
      last: '/course/07-1-motion-and-tracking',
    })
    // written back, so the next load needs no migration
    expect(JSON.parse(st.raw.get(STORAGE_KEY)!)).toEqual(s.getState())
  })
  it('leaves current progress untouched', () => {
    const state = { done: { '/course/02-1-filters-and-edges': true as const }, last: '/course/09-vision-language-models' }
    expect(migrateProgress(state)).toBe(state)
  })
  it('migrates the advanced splits too, and never stores an old route as last', () => {
    const s = createProgressStore(memStorage({ [STORAGE_KEY]: JSON.stringify({ done: { '/course/10e-embodied-vision': true }, last: null }) }))
    expect(Object.keys(s.getState().done).sort()).toEqual(['/course/10e-1-closed-loop-and-behavior-cloning', '/course/10e-2-generative-policies'])
    s.setLast('/course/01-image-formation')
    expect(s.getState().last).toBeNull()
  })
  it('maps every old route to existing parts and never to another old route', () => {
    for (const r of SPLIT_ROUTES) {
      expect(findEntry(r.from), r.from).toBeUndefined()
      expect(r.parts.length).toBeGreaterThanOrEqual(2)
      for (const p of r.parts) expect(findEntry(p), p).toBeDefined()
    }
  })
})

