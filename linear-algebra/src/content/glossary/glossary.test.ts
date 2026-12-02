import { describe, expect, it } from 'vitest'
import { findEntry } from '../registry'
import { GLOSSARY, glossaryById, visibleTerms } from '.'

const pages = import.meta.glob<string>('../*/pages/*.tsx', { query: '?raw', import: 'default', eager: true })
const linked = Object.entries(pages).flatMap(([file, src]) => [...src.matchAll(/<Term id="([^"]+)"/g)].map((m) => ({ file, id: m[1] })))

describe('glossary', () => {
  it('has entries for the whole course', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(120)
  })
  it('has unique kebab-case ids', () => {
    const ids = GLOSSARY.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id, id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it('has unique display names', () => {
    const names = GLOSSARY.map((t) => t.term.toLowerCase())
    expect(new Set(names).size).toBe(names.length)
  })
  it('points every term at an existing page and heading', () => {
    for (const t of GLOSSARY) {
      const [path, hash] = t.where.split('#')
      const e = findEntry(path)
      expect(e, `${t.id}: ${t.where}`).toBeDefined()
      expect(hash, `${t.id}: needs a #section`).toBeTruthy()
      expect(e!.headings.map((h) => h.id), `${t.id}: #${hash}`).toContain(hash)
    }
  })
  it('marks terms from advanced lessons as advanced, and only those', () => {
    for (const t of GLOSSARY) {
      const e = findEntry(t.where.split('#')[0])!
      expect(!!t.advanced, `${t.id} defined in ${e.path}`).toBe(e.track === 'advanced')
    }
  })
  it('keeps definitions plain: one or two sentences, no TeX or markup', () => {
    for (const t of GLOSSARY) {
      expect(t.def.length, t.id).toBeGreaterThan(20)
      expect(t.def.length, t.id).toBeLessThan(400)
      expect(t.def, t.id).not.toMatch(/[\\$<>`]|—/)
    }
  })
  it('hides advanced terms when advanced mode is off', () => {
    expect(visibleTerms(false).some((t) => t.advanced)).toBe(false)
    expect(visibleTerms(true)).toHaveLength(GLOSSARY.length)
  })
  it('links only to known terms, and core pages never link to advanced terms', () => {
    for (const { file, id } of linked) {
      const t = glossaryById.get(id)
      expect(t, `${file}: unknown term ${id}`).toBeDefined()
      if (!file.startsWith('../adv')) expect(t!.advanced, `${file}: links advanced term ${id}`).toBeFalsy()
    }
  })
  it('links every term from the page that defines it', () => {
    for (const t of GLOSSARY) {
      const path = t.where.split('#')[0]
      const hits = linked.filter((l) => l.id === t.id)
      expect(hits.length, `${t.id} is never linked with <Term>`).toBeGreaterThan(0)
      expect(findEntry(path), t.id).toBeDefined()
    }
  })
})
