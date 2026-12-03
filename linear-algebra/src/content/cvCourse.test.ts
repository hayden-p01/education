import { describe, expect, it } from 'vitest'
import { allEntries } from './registry'
import { CV_ADVANCED, CV_COURSE, cvHref } from './cvCourse'

// The sibling course's route tables, read as text. Empty when the cv-course folder is not checked out next to this one.
const CV_TABLES = import.meta.glob('../../../cv-course/src/content/*/index.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

type CvRoute = { path: string; number: string; title: string; advanced: boolean }

function parseCvRoutes(): CvRoute[] {
  const rows: CvRoute[] = []
  for (const src of Object.values(CV_TABLES))
    for (const part of src.split(/(?=\bpath: ")/).slice(1)) {
      const path = /^path: "([^"]+)"/.exec(part)?.[1]
      const number = /number: "([^"]+)"/.exec(part)?.[1]
      const title = /title: "([^"]+)"/.exec(part)?.[1]
      if (path && number && title) rows.push({ path, number, title, advanced: part.includes('track: "advanced"') })
    }
  return rows
}

describe('Pixels to Worlds routes', () => {
  it('lists every cv route a lesson names', () => {
    for (const e of allEntries) for (const p of e.cv ?? []) expect(p in CV_COURSE, `${e.path} -> ${p}`).toBe(true)
  })
  it('builds cross-app hrefs under the shared site base', () => {
    expect(cvHref('/course/02-2-features-and-homography')).toBe(`${import.meta.env.BASE_URL}../cv-course/course/02-2-features-and-homography`)
  })
  it.skipIf(Object.keys(CV_TABLES).length === 0)('matches the cv-course route tables (snapshot is current)', () => {
    const live = parseCvRoutes()
    expect(live.length).toBeGreaterThan(40)
    expect(Object.keys(CV_COURSE).sort()).toEqual(live.map((r) => r.path).sort())
    expect([...CV_ADVANCED].sort()).toEqual(live.filter((r) => r.advanced).map((r) => r.path).sort())
    for (const r of live) expect(CV_COURSE[r.path], r.path).toContain(`${r.number} ${r.title}`)
  })
})
