import { describe, expect, it } from 'vitest'
import { AREAS } from './areas'
import { allEntries, findEntry } from './registry'
import type { RouteEntry } from './types'

// Internal links on core pages and case-study chapters: every route and #anchor exists, and a
// Refresher only recalls earlier, non-advanced pages (no lesson may depend on a later one).
const sources = import.meta.glob('./**/pages/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const PREFIX: Record<string, string> = { course: 'M', shelf: 'S', fall: 'F', food: 'D' }
const GROUPS = ['course', 'shelf', 'fall', 'food']
const rank = (e: RouteEntry) => GROUPS.indexOf(e.group) * 100 + e.order
const overviews = new Set(Object.values(AREAS).map((a) => a.base))

describe('internal links', () => {
  for (const e of allEntries.filter((x) => !x.track)) {
    // page files are named by number, with "_" for the dot of a part: 02.1 -> M02_1FiltersAndEdges.tsx
    const stem = `/pages/${PREFIX[e.group]}${(e.number ?? '').replace('.', '_')}`
    const file = Object.keys(sources).find((f) => new RegExp(`${stem}[A-Z]`).test(f) && !f.includes('/advanced/'))
    it(`${e.path} links resolve, and its Refresher points back`, () => {
      const src = file ? sources[file] : ''
      expect(src, 'page source').not.toBe('')
      const bad: string[] = []
      for (const m of src.matchAll(/to="(\/[^"#]*)(?:#([^"]*))?"/g)) {
        if (overviews.has(m[1]) && !m[2]) continue
        const t = findEntry(m[1])
        if (!t) bad.push(`no route ${m[1]}`)
        else if (m[2] && !t.headings.some((h) => h.id === m[2])) bad.push(`no anchor ${m[1]}#${m[2]}`)
      }
      const r = src.match(/<Refresher>([\s\S]*?)<\/Refresher>/)
      for (const m of r?.[1].matchAll(/to="(\/[^"#]*)/g) ?? []) {
        const t = findEntry(m[1])
        if (t && (t.track || rank(t) >= rank(e))) bad.push(`Refresher links forward or to an advanced page: ${m[1]}`)
      }
      // part 2 of a split lesson recalls part 1 (02.2 -> 02.1)
      const m = /^(\d\d)\.(\d)$/.exec(e.number ?? '')
      if (m && m[2] !== '1') {
        const before = allEntries.find((x) => !x.track && x.number === `${m[1]}.${Number(m[2]) - 1}`)
        if (!r?.[1].includes(`to="${before?.path}`)) bad.push(`Refresher does not recall ${before?.path}`)
      }
      expect(bad).toEqual([])
    })
  }
})
