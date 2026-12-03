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

/**
 * Core modules and case-study chapters carry the same lesson elements as the advanced track
 * (AGENTS.md), retrofitted in the 2026-12 update pass. Pages whose existing last section already is
 * the practical takeaway list it here instead of adding an "In practice" note.
 */
const TAKEAWAY_SECTIONS: Record<string, string> = {
  '/course/04-learning-to-see': 'choosing-and-adapting-a-backbone',
  '/course/08-depth-and-3d': 'choosing-a-3d-method',
}
describe('core pages and case-study chapters', () => {
  const prefix: Record<string, string> = { course: 'M', shelf: 'S', fall: 'F', food: 'D' }
  const core = allEntries.filter((e) => e.track !== 'advanced')
  const fileOf = (group: string, num: string) =>
    Object.keys(sources).find((f) => new RegExp(`/(part\\d|${group})/pages/${prefix[group]}${num}[A-Z]`).test(f))
  for (const e of core) {
    const isModule = e.group === 'course'
    it(`${e.path} has the lesson elements`, () => {
      const file = fileOf(e.group, e.number ?? '')
      const src = file ? sources[file] : ''
      expect(src, 'page source').not.toBe('')
      const count = (tag: string) => src.match(new RegExp(`<${tag}\\b`, 'g'))?.length ?? 0
      expect(count('Refresher'), 'one Refresher').toBe(1)
      expect(src.indexOf('<Refresher'), 'Refresher before the first H3').toBeLessThan(src.indexOf('<H3'))
      expect(count('GoesWrong'), 'one to three How this goes wrong boxes').toBeGreaterThanOrEqual(1)
      expect(count('GoesWrong'), 'one to three How this goes wrong boxes').toBeLessThanOrEqual(3)
      expect(count('FurtherReading'), 'one FurtherReading').toBe(1)
      expect(count('ReadingPaper'), 'at most one Reading the paper').toBeLessThanOrEqual(1)
      if (isModule && e.number !== '00') {
        expect(count('ReadingPaper'), 'Reading the paper').toBe(1)
        expect(count('InTheWild'), 'In the wild').toBeGreaterThanOrEqual(1)
      }
      const takeaway =
        /<Note\b[^>]*label="In practice/.test(src) ||
        e.headings.some((h) => /^In practice/.test(h.text)) ||
        e.headings.some((h) => h.id === TAKEAWAY_SECTIONS[e.path])
      expect(takeaway, 'an "In practice" takeaway').toBe(true)
      const checks = count('Check')
      expect(checks, 'three or four Check questions').toBeGreaterThanOrEqual(3)
      expect(checks, 'three or four Check questions').toBeLessThanOrEqual(4)
      const terms = new Set([...src.matchAll(/<Term id="([^"]+)"/g)].map((m) => m[1]))
      expect(terms.size, 'distinct glossary links').toBeGreaterThanOrEqual(isModule ? 5 : 3)
    })
  }
})
