import { describe, expect, it } from 'vitest'
import { AREAS } from './areas'
import { CV_COURSE } from './cvCourse'
import { allEntries, entriesByGroup, findEntry, isAdvanced, neighbours, usedIn, visibleEntries } from './registry'

const course = allEntries.filter((x) => x.group === 'course' && !isAdvanced(x))
const advanced = allEntries.filter(isAdvanced)
const deep = allEntries.filter((x) => x.group === 'deep')

describe('registry', () => {
  it('has 35 entries (24 core lessons, 8 advanced lessons, 3 deep dives) with unique paths', () => {
    expect(allEntries).toHaveLength(35)
    expect(course).toHaveLength(24)
    expect(advanced).toHaveLength(8)
    expect(deep).toHaveLength(3)
    expect(new Set(allEntries.map((e) => e.path)).size).toBe(allEntries.length)
  })
  it('puts every path under its group base, and advanced lessons under /advanced', () => {
    for (const e of [...course, ...deep]) expect(e.path.startsWith(AREAS[e.group].base + '/'), e.path).toBe(true)
    for (const e of advanced) expect(e.path, e.path).toMatch(/^\/advanced\/[a-z0-9-]+$/)
  })
  it('gives every course entry a part in 1-4 and a number like 02, 05A or 02T', () => {
    for (const e of course) {
      expect([1, 2, 3, 4], e.path).toContain(e.part)
      expect(e.number, e.path).toMatch(/^\d{2}[ABT]?$/)
    }
  })
  it('keeps the core order strictly increasing, with 02T between 02 and 03', () => {
    const orders = course.map((e) => e.order)
    for (let i = 1; i < orders.length; i++) expect(orders[i], course[i].path).toBeGreaterThan(orders[i - 1])
    expect(course.map((e) => e.number).slice(2, 5)).toEqual(['02', '02T', '03'])
  })
  it('numbers advanced lessons A1-A8 in reading order, each right after its parent', () => {
    expect(advanced.map((e) => e.number)).toEqual(['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'])
    for (const e of advanced) {
      const parent = findEntry(e.parent ?? '')
      expect(parent?.group, e.path).toBe('course')
      expect(parent && isAdvanced(parent), e.path).toBe(false)
      expect(e.prereqs ?? [], e.path).toContain(e.parent)
      expect([1, 2, 3, 4], e.path).toContain(e.part)
      expect(e.part, e.path).toBe(parent!.part)
      expect(e.order, e.path).toBeGreaterThan(parent!.order)
      // no core lesson sits between the parent and the advanced lesson
      expect(course.some((c) => c.order > parent!.order && c.order < e.order), e.path).toBe(false)
    }
  })
  it('sizes every page for one sitting (20 to 30 minutes)', () => {
    for (const e of allEntries) {
      expect(e.minutes, e.path).toBeGreaterThanOrEqual(20)
      expect(e.minutes, e.path).toBeLessThanOrEqual(30)
    }
  })
  it('resolves every Related link, never to itself or to a Builds on page', () => {
    for (const e of allEntries)
      for (const p of e.related ?? []) {
        expect(findEntry(p), `${e.path} -> ${p}`).toBeDefined()
        expect(p, e.path).not.toBe(e.path)
        expect(e.prereqs ?? [], `${e.path} -> ${p}`).not.toContain(p)
      }
  })
  it('numbers the deep dives D1-D3', () => {
    expect(deep.map((e) => e.number)).toEqual(['D1', 'D2', 'D3'])
  })
  it('resolves every prerequisite to an existing entry', () => {
    for (const e of allEntries) for (const p of e.prereqs ?? []) expect(findEntry(p), `${e.path} -> ${p}`).toBeDefined()
  })
  it('points course prerequisites only at earlier course lessons, and core lessons never at advanced ones', () => {
    for (const e of course)
      for (const p of e.prereqs ?? []) expect(isAdvanced(findEntry(p)!), `${e.path} -> ${p}`).toBe(false)
    for (const e of [...course, ...advanced])
      for (const p of e.prereqs ?? []) {
        const t = findEntry(p)
        expect(t?.group, `${e.path} -> ${p}`).toBe('course')
        expect(t!.order, `${e.path} -> ${p}`).toBeLessThan(e.order)
      }
  })
  it('keeps heading ids unique within a page', () => {
    for (const e of allEntries) {
      const ids = e.headings.map((h) => h.id)
      expect(new Set(ids).size, e.path).toBe(ids.length)
    }
  })
  it('leaves no page in outline status', () => {
    for (const e of allEntries) expect(e.status, e.path).toBeUndefined()
  })
  it('only lists cv routes that exist in CV_COURSE', () => {
    for (const e of allEntries) for (const p of e.cv ?? []) expect(p in CV_COURSE, `${e.path} -> ${p}`).toBe(true)
  })
  it('never lists an advanced lesson as Related on a core page', () => {
    for (const e of [...course, ...deep]) for (const p of e.related ?? []) expect(isAdvanced(findEntry(p)!), `${e.path} -> ${p}`).toBe(false)
  })
  it('derives Used in from deep-dive prerequisites', () => {
    expect(usedIn('/course/12b-using-the-svd').map((e) => e.path)).toContain('/deep/camera-matrix')
    expect(usedIn('/course/12b-using-the-svd').every((e) => e.group !== 'course')).toBe(true)
  })
})

describe('advanced mode', () => {
  const corePaths = [...course, ...deep].map((e) => e.path)
  it('with the mode off shows exactly the core course and deep dives, in the same order', () => {
    expect(visibleEntries(false).map((e) => e.path)).toEqual(corePaths)
    expect(entriesByGroup('course').map((e) => e.path)).toEqual(course.map((e) => e.path))
  })
  it('with the mode off keeps an advanced page visible only while it is open', () => {
    const p = advanced[0].path
    expect(visibleEntries(false, p).map((e) => e.path)).toContain(p)
    expect(visibleEntries(false, p)).toHaveLength(corePaths.length + 1)
  })
  it('with the mode on interleaves each advanced lesson right after its parent (or a sibling)', () => {
    const list = entriesByGroup('course', true)
    expect(list).toHaveLength(32)
    for (const e of advanced) {
      const i = list.indexOf(e)
      const prev = list[i - 1]
      expect(prev.path === e.parent || (isAdvanced(prev) && prev.parent === e.parent), e.path).toBe(true)
    }
  })
  it('chains prev and next through advanced lessons only when the mode is on', () => {
    expect(neighbours('/course/06-dot-products-and-projection', false).next?.path).toBe('/course/07-least-squares')
    expect(neighbours('/course/06-dot-products-and-projection', true).next?.path).toBe('/advanced/random-projections')
    expect(neighbours('/advanced/random-projections', false).prev?.path).toBe('/course/06-dot-products-and-projection')
    expect(neighbours('/course/02-matrix-as-function', false).next?.path).toBe('/course/02t-arrays-and-tensors')
  })
  it('lists advanced lessons in Used in only when the mode is on or the page is advanced', () => {
    expect(usedIn('/course/16b-gauss-newton-and-lm', false).some(isAdvanced)).toBe(false)
    expect(usedIn('/course/16b-gauss-newton-and-lm', true).map((e) => e.path)).toEqual(expect.arrayContaining(['/advanced/lie-groups', '/advanced/sparse-and-schur']))
    expect(usedIn('/advanced/random-projections', false).map((e) => e.path)).toContain('/advanced/randomized-svd')
  })
})
