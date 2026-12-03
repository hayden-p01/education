import { describe, expect, it } from 'vitest'
import { AREAS } from './areas'
import { allEntries, findEntry } from './registry'

const pos = new Map(allEntries.map((e, i) => [e.path, i]))

describe('registry', () => {
  it('has 47 entries with unique paths under their group base', () => {
    expect(allEntries).toHaveLength(47)
    expect(new Set(allEntries.map((e) => e.path)).size).toBe(47)
    for (const e of allEntries) expect(e.path.startsWith(AREAS[e.group].base + '/'), e.path).toBe(true)
  })

  it('gives every page a reading time computed from its source (limits are checked in scripts/readingTime.test.ts)', () => {
    for (const e of allEntries) expect(e.minutes, e.path).toBeGreaterThan(0)
  })
  it('keeps heading ids unique within a page', () => {
    for (const e of allEntries) {
      const ids = e.headings.map((h) => h.id)
      expect(new Set(ids).size, e.path).toBe(ids.length)
    }
  })

  it('gives every page after the first a Builds on list', () => {
    for (const e of allEntries.slice(1)) expect(e.buildsOn?.length ?? 0, e.path).toBeGreaterThan(0)
  })

  it('never depends on a later page: Builds on and Related point backwards only', () => {
    for (const e of allEntries)
      for (const p of [...(e.buildsOn ?? []), ...(e.related ?? [])]) {
        expect(findEntry(p), `${e.path} -> ${p}`).toBeDefined()
        expect(pos.get(p)!, `${e.path} -> ${p}`).toBeLessThan(pos.get(e.path)!)
      }
  })

  it('keeps Related distinct from Builds on, without duplicates', () => {
    for (const e of allEntries) {
      const b = e.buildsOn ?? []
      const r = e.related ?? []
      expect(new Set(b).size, e.path).toBe(b.length)
      expect(new Set(r).size, e.path).toBe(r.length)
      for (const p of r) expect(b, `${e.path}: ${p}`).not.toContain(p)
    }
  })
})
