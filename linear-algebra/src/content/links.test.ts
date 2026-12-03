import { describe, expect, it } from 'vitest'
import { glossaryById } from './glossary'
import { intuitionById } from './intuitions'
import { allEntries, findEntry } from './registry'
import { slugify } from './slug'

// Page sources as text, so links can be checked without rendering.
const pages = import.meta.glob<string>('./*/pages/*.tsx', { query: '?raw', import: 'default', eager: true })

describe('internal links', () => {
  it('finds one page file per route', () => {
    expect(Object.keys(pages).length).toBe(allEntries.length)
  })
  for (const [file, text] of Object.entries(pages)) {
    it(`${file} links only to existing routes and headings`, () => {
      for (const m of text.matchAll(/<Link\s+to=["'{`]+([^"'`}]+)/g)) {
        const [path, hash] = m[1].split('#')
        if (path === '/glossary') {
          if (hash) expect(glossaryById.has(hash), `${file}: ${m[1]}`).toBe(true)
          continue
        }
        if (path === '/intuitions') {
          if (hash) expect(intuitionById.has(hash), `${file}: ${m[1]}`).toBe(true)
          continue
        }
        const entry = findEntry(path)
        expect(entry, `${file}: ${m[1]}`).toBeDefined()
        // #idea-<id> targets a KeyIdea box: the intuition must live on that very lesson.
        if (hash?.startsWith('idea-')) {
          expect(intuitionById.get(hash.slice(5))?.lesson, `${file}: ${m[1]}`).toBe(path)
          continue
        }
        if (hash) expect(entry!.headings.map((h) => h.id), `${file}: ${m[1]}`).toContain(hash)
      }
    })
  }
  it('uses heading ids that slugify consistently', () => {
    expect(slugify('Finding them: det(A − λI) = 0')).toBe('finding-them-det-a-i-0')
  })
})
