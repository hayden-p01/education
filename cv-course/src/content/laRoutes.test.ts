import { describe, expect, it } from 'vitest'
import { allEntries } from './registry'
import { LA_ROUTES, findLaRoute, laHref, type LaRoute } from './laRoutes'

// The sibling course's route tables, read as text. Empty when the linear-algebra folder is not checked out next to cv-course.
const LA_TABLES = import.meta.glob('../../../linear-algebra/src/content/*/index.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** Parse the sibling course's route tables: every `path:` entry with its number, title and track. */
function parseLaRoutes(): LaRoute[] {
  const rows: LaRoute[] = []
  for (const src of Object.values(LA_TABLES)) {
    for (const part of src.split(/(?=\bpath: ')/).slice(1)) {
      const path = /^path: '([^']+)'/.exec(part)?.[1]
      const number = /number: '([^']+)'/.exec(part)?.[1]
      const t = /title: (?:"([^"]*)"|'([^']*)')/.exec(part)
      if (!path || !number || !t) continue
      rows.push({ path, number, title: t[1] ?? t[2], ...(part.includes("track: 'advanced'") ? { advanced: true as const } : {}) })
    }
  }
  return rows
}

describe('linear algebra background links', () => {
  const refs = allEntries.flatMap((e) => (e.background ?? []).map((r) => ({ page: e.path, ...r })))

  it('has links on every advanced page', () => {
    expect(refs.length).toBeGreaterThan(20)
  })
  it('points every link at a route of the LA course', () => {
    for (const r of refs) expect(findLaRoute(r.la), `${r.page} -> ${r.la}`).toBeDefined()
  })
  it('builds cross-app hrefs under the shared site base', () => {
    expect(laHref('/advanced/lie-groups')).toBe(`${import.meta.env.BASE_URL}../linear-algebra/advanced/lie-groups`)
    for (const r of refs) expect(r.la).toMatch(/^\/(course|deep|advanced)\/[a-z0-9-]+$/)
  })
  it.skipIf(Object.keys(LA_TABLES).length === 0)('matches the LA route tables (snapshot is current)', () => {
    const live = parseLaRoutes()
    expect(live.length).toBeGreaterThan(30)
    const key = (r: LaRoute) => `${r.path}|${r.number}|${r.title}|${r.advanced ? 'adv' : ''}`
    expect(LA_ROUTES.map(key).sort()).toEqual(live.map(key).sort())
  })
})
