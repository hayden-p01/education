import { describe, expect, it } from 'vitest'
import { allEntries } from './registry'
import { lessonMeta } from '../../scripts/lessonMeta.mjs'

// meta.json (written by postbuild for the home page) must agree with the registry: one lesson per entry,
// upgraded = entries marked `upgraded: true`.
describe('home-page lesson meta', () => {
  const meta = lessonMeta('src/content')
  it('counts every registry entry as a lesson', () => {
    expect(meta.lessons).toBe(allEntries.length)
  })
  it('counts the entries marked upgraded', () => {
    const marked = allEntries.filter((e) => e.upgraded).map((e) => e.path)
    expect([...meta.upgradedRoutes].sort()).toEqual([...marked].sort())
    expect(meta.upgraded).toBe(marked.length)
  })
})
