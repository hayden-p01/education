import { describe, expect, it } from 'vitest'
import { allEntries } from './registry'

/** Lesson elements required by AGENTS.md, checked on the page source. */
const pages = import.meta.glob('./*/pages/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const indexes = import.meta.glob('./*/index.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** route path -> page source, read from the lazy imports in each area's index.ts */
const fileOf = new Map<string, string>()
for (const [idx, src] of Object.entries(indexes)) {
  const dir = idx.replace(/index\.ts$/, '')
  for (const m of src.matchAll(/path: "([^"]+)"[\s\S]*?import\('\.\/pages\/(\w+)'\)/g)) fileOf.set(m[1], `${dir}pages/${m[2]}.tsx`)
}

/** Pages anchored by a key paper or reference document; each gets a guided reading. */
const PAPER_PAGES = [
  '/course/02-memory-roofline',
  '/course/04-threads',
  '/course/07-triton',
  '/course/08-ai-silicon',
  '/deep/matmul/11-libraries',
  '/deep/flash/03-tiled-algorithm',
  '/deep/flash/07-flashattention-2',
  '/deep/flash/08-flashattention-3',
]

const count = (src: string, tag: string) => src.match(new RegExp(`<${tag}\\b`, 'g'))?.length ?? 0

describe('lesson elements', () => {
  it('maps every route to a page file', () => {
    expect(allEntries).toHaveLength(47)
    for (const e of allEntries) expect(pages[fileOf.get(e.path) ?? ''], e.path).toBeTypeOf('string')
  })

  for (const e of allEntries) {
    it(`${e.path} has the lesson elements`, () => {
      const src = pages[fileOf.get(e.path)!]
      expect(count(src, 'Refresher'), 'one Refresher').toBe(1)
      expect(src, 'Refresher opens the page').toMatch(/return \(\s*<div className="[^"]+">\s*<Refresher>/)
      const refresher = src.slice(src.indexOf('<Refresher>'), src.indexOf('</Refresher>'))
      if (e.path !== '/course/00-the-map') expect(refresher, 'Refresher links earlier pages').toMatch(/<Link\b/)
      const wrong = count(src, 'GoesWrong')
      expect(wrong, '1 to 3 GoesWrong boxes').toBeGreaterThanOrEqual(1)
      expect(wrong, '1 to 3 GoesWrong boxes').toBeLessThanOrEqual(3)
      expect(count(src, 'InPractice'), 'one InPractice').toBe(1)
      expect(count(src, 'FurtherReading'), 'one FurtherReading').toBe(1)
      const reading = src.slice(src.indexOf('<FurtherReading'))
      const links = reading.slice(0, reading.indexOf('/>')).match(/href:/g)?.length ?? 0
      expect(links, '1 to 3 further-reading links').toBeGreaterThanOrEqual(1)
      expect(links, '1 to 3 further-reading links').toBeLessThanOrEqual(3)
      if (PAPER_PAGES.includes(e.path)) expect(count(src, 'ReadingPaper'), 'Reading the paper').toBe(1)
      expect(count(src, 'Term'), 'links glossary terms').toBeGreaterThanOrEqual(1)
      expect(src, 'no em dashes').not.toMatch(/—/)
    })
  }
})
