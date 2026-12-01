import { describe, expect, it } from 'vitest'
import { AREAS } from './areas'
import { allEntries, findEntry, usedIn } from './registry'

describe('registry', () => {
  it('has 28 entries with unique paths', () => {
    expect(allEntries).toHaveLength(28)
    expect(new Set(allEntries.map((e) => e.path)).size).toBe(allEntries.length)
  })
  it('puts every path under its group base', () => {
    for (const e of allEntries) expect(e.path.startsWith(AREAS[e.group].base + '/')).toBe(true)
  })
  it('gives every course entry a part', () => {
    for (const e of allEntries.filter((x) => x.group === 'course')) expect([1, 2, 3]).toContain(e.part)
  })
  it('resolves every prerequisite to an existing entry', () => {
    for (const e of allEntries) for (const p of e.prereqs ?? []) expect(findEntry(p), `${e.path} -> ${p}`).toBeDefined()
  })
  it('points course prerequisites only at earlier course modules', () => {
    for (const e of allEntries.filter((x) => x.group === 'course'))
      for (const p of e.prereqs ?? []) {
        const t = findEntry(p)
        expect(t?.group, `${e.path} -> ${p}`).toBe('course')
        expect(t!.order, `${e.path} -> ${p}`).toBeLessThan(e.order)
      }
  })
  it('keeps heading ids unique within a page', () => {
    for (const e of allEntries) {
      const ids = e.headings.map((h) => h.id)
      expect(new Set(ids).size, e.path).toBe(ids.length)
    }
  })
  it('has no page left in outline status (fill phase complete)', () => {
    for (const e of allEntries) expect(e.status, e.path).toBeUndefined()
  })
  it('derives Used in from deep-dive prerequisites', () => {
    expect(usedIn('/course/05-detection-counting').map((e) => e.path)).toContain('/deep/shelf/02-dense-detection')
    expect(usedIn('/course/05-detection-counting').every((e) => e.group !== 'course')).toBe(true)
  })
})
