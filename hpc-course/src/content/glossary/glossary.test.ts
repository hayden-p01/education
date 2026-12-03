import { describe, expect, it } from 'vitest'
import { findEntry } from '../registry'
import { GLOSSARY, glossaryById } from '.'

const sources = import.meta.glob('../**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

describe('glossary', () => {
  it('has at least one term per page on average', () => expect(GLOSSARY.length).toBeGreaterThanOrEqual(47))

  it('has unique kebab-case ids', () => {
    const ids = GLOSSARY.map((t) => t.id)
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i)
    expect(dup).toEqual([])
    for (const id of ids) expect(id, id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('has unique display names', () => {
    const names = GLOSSARY.map((t) => t.term.toLowerCase())
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
  })

  it('points every term at an existing page and heading', () => {
    for (const t of GLOSSARY) {
      const [path, hash] = t.where.split('#')
      const e = findEntry(path)
      expect(e, `${t.id}: ${t.where}`).toBeDefined()
      if (hash) expect(e!.headings.map((h) => h.id), `${t.id}: #${hash}`).toContain(hash)
    }
  })

  it('keeps definitions plain: one or two sentences, no TeX or markup', () => {
    for (const t of GLOSSARY) {
      expect(t.def.length, t.id).toBeGreaterThan(20)
      expect(t.def.length, t.id).toBeLessThan(400)
      expect(t.def, t.id).not.toMatch(/[\\$<>`]|—/)
    }
  })

  it('links only to known terms', () => {
    for (const [file, src] of Object.entries(sources)) {
      for (const m of src.matchAll(/<Term id="([^"]+)"/g)) expect(glossaryById.get(m[1]), `${file}: unknown term ${m[1]}`).toBeDefined()
    }
  })

  it('links every term from at least one page', () => {
    const linked = new Set(Object.values(sources).flatMap((src) => [...src.matchAll(/<Term id="([^"]+)"/g)].map((m) => m[1])))
    expect(GLOSSARY.filter((t) => !linked.has(t.id)).map((t) => t.id)).toEqual([])
  })
})
