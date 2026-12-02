import { describe, expect, it } from 'vitest'
import { allEntries, findEntry } from '../registry'
import { GLOSSARY, glossaryById, visibleTerms } from '.'

const sources = import.meta.glob('../**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

describe('glossary', () => {
  it('has unique kebab-case ids', () => {
    const ids = GLOSSARY.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id, id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('points every term at an existing page and heading', () => {
    for (const t of GLOSSARY) {
      const [path, hash] = t.where.split('#')
      const e = findEntry(path)
      expect(e, `${t.id}: ${t.where}`).toBeDefined()
      if (hash) expect(e!.headings.map((h) => h.id), `${t.id}: #${hash}`).toContain(hash)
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
    for (const [file, src] of Object.entries(sources)) {
      for (const m of src.matchAll(/<Term id="([^"]+)"/g)) {
        const t = glossaryById.get(m[1])
        expect(t, `${file}: unknown term ${m[1]}`).toBeDefined()
        if (!file.includes('/advanced/')) expect(t!.advanced, `${file}: links advanced term ${m[1]}`).toBeFalsy()
      }
    }
  })
})

describe('filled advanced lessons', () => {
  const filled = allEntries.filter((e) => e.track === 'advanced' && e.status !== 'outline')
  const pageFile = (num: string) => Object.keys(sources).find((f) => f.includes(`/advanced/pages/A${num.slice(0, 2)}${num.slice(2).toLowerCase()}`))
  it('counts filled lessons', () => expect(filled.length).toBeGreaterThanOrEqual(0))
  for (const e of filled) {
    const file = pageFile(e.number ?? '')
    it(`${e.path} has every lesson element and no outline placeholders`, () => {
      const src = file ? sources[file] : ''
      expect(src, 'page source').not.toBe('')
      expect(src).not.toMatch(/<(Planned|Covers|Questions|UM|UEq)\b/)
      expect(src.match(/<Refresher\b/g)?.length, 'one Refresher').toBe(1)
      expect(src).toMatch(/<InTheWild\b/)
      expect(src).toMatch(/<GoesWrong\b/)
      expect(src).toMatch(/<ReadingPaper\b/)
      expect(src.match(/<FurtherReading\b/g)?.length, 'one FurtherReading').toBe(1)
      expect(src.match(/<Check\b/g)?.length, 'three Check questions').toBe(3)
      expect(GLOSSARY.filter((t) => t.where.startsWith(e.path)).length, 'glossary terms').toBeGreaterThanOrEqual(5)
    })
  }
})
