import { describe, expect, it } from 'vitest'
import { findMlRoute, mlHref, ML_PUBLISHED, ML_ROUTES } from './mlRoutes'
import { ML_TERMS } from './mlTerms'

// Read from the repo as text. Each is empty when that file is not checked out next to this course.
const read = (files: Record<string, unknown>): string | undefined => Object.values(files)[0] as string | undefined
const LESSONS = read(import.meta.glob('../../../ml-dl/src/content/snowman/index.ts', { query: '?raw', import: 'default', eager: true }))
const OUTLINE = read(import.meta.glob('../../../ml-dl/docs/SNOWMAN_OUTLINE.md', { query: '?raw', import: 'default', eager: true }))
const COURSES = read(import.meta.glob('../../../courses.json', { query: '?raw', import: 'default', eager: true }))

describe('machine learning track links', () => {
  it('builds cross-app hrefs under the shared site base', () => {
    expect(ML_ROUTES).toHaveLength(7)
    expect(findMlRoute(ML_ROUTES[0].path)).toBe(ML_ROUTES[0])
    expect(mlHref('/snowman/04-getting-better')).toBe(`${import.meta.env.BASE_URL}../ml-dl/snowman/04-getting-better`)
  })

  it.skipIf(!LESSONS)('matches the lesson list of ml-dl', () => {
    const live = LESSONS!
      .split(/(?=\bpath: ')/)
      .slice(1)
      .map((part) => ({ path: /^path: '([^']+)'/.exec(part)?.[1], number: /number: '([^']+)'/.exec(part)?.[1], title: /title: '([^']+)'/.exec(part)?.[1] }))
    expect(ML_ROUTES).toEqual(live)
  })

  it.skipIf(!OUTLINE)('uses the shared word list word for word', () => {
    const table = OUTLINE!.split('### Shared word list')[1].split('###')[0]
    const rows = table
      .split('\n')
      .filter((l) => /^\|.*\| \d\d \|$/.test(l))
      .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
    const plain = (s: string) => s.replace(/’/g, "'")
    expect(ML_TERMS.map((w) => [w.aka ? `${w.term} (${w.aka})` : w.term, plain(w.def), w.lesson])).toEqual(rows.map(([t, d, l]) => [t, plain(d), l]))
  })

  it.skipIf(!COURSES)('links only once ml-dl is live', () => {
    const ml = (JSON.parse(COURSES!) as { slug: string; status: string }[]).find((c) => c.slug === 'ml-dl')
    expect(ML_PUBLISHED).toBe(ml?.status === 'live')
  })
})
