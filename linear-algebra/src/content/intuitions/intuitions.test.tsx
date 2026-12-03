import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { layoutMap } from '../../app/ideaMapLayout'
import { Intuitions } from '../../app/Intuitions'
import { allEntries, findEntry } from '../registry'
import { INTUITIONS, intuitionById } from './index'

afterEach(cleanup)

const pages = import.meta.glob<string>('../*/pages/*.tsx', { query: '?raw', import: 'default', eager: true })
const rank = (route: string) => allEntries.findIndex((e) => e.path === route)

/** Route of each page file, read from the route tables (`import('./pages/Name')` inside the entry with `path:`). */
const indexes = import.meta.glob<string>('../*/index.ts', { query: '?raw', import: 'default', eager: true })
const routeOf = new Map<string, string>()
for (const [idx, text] of Object.entries(indexes)) {
  const dir = idx.replace('/index.ts', '')
  for (const block of text.split(/\n {2}\{/)) {
    const path = block.match(/path:\s*'([^']+)'/)?.[1]
    const page = block.match(/import\('\.\/pages\/([A-Za-z0-9]+)'\)/)?.[1]
    if (path && page) routeOf.set(`${dir}/pages/${page}.tsx`, path)
  }
}

const used: { id: string; route: string; file: string }[] = []
for (const [file, src] of Object.entries(pages))
  for (const m of src.matchAll(/<KeyIdea\s+id="([^"]+)"/g)) used.push({ id: m[1], route: routeOf.get(file) ?? `?${file}`, file })

describe('intuitions registry', () => {
  it('has unique kebab-case ids and plain summaries', () => {
    const ids = INTUITIONS.map((x) => x.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const x of INTUITIONS) {
      expect(x.id, x.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(x.name.trim(), x.id).not.toBe('')
      expect(x.summary, x.id).not.toMatch(/[<>\\$—]|\*\*|`/)
      expect(x.summary.trim().length, x.id).toBeGreaterThan(20)
    }
  })
  it('points every idea at an existing lesson route', () => {
    for (const x of INTUITIONS) expect(findEntry(x.lesson), `${x.id}: ${x.lesson}`).toBeDefined()
  })
  it('lets an idea build only on existing ideas from the same or an earlier lesson, without cycles', () => {
    for (const x of INTUITIONS)
      for (const b of x.builds ?? []) {
        const dep = intuitionById.get(b)
        expect(dep, `${x.id} builds on ${b}`).toBeDefined()
        expect(b).not.toBe(x.id)
        expect(rank(dep!.lesson), `${x.id} builds on ${b}`).toBeLessThanOrEqual(rank(x.lesson))
      }
    const state = new Map<string, 1 | 2>()
    const visit = (id: string) => {
      expect(state.get(id), `cycle through ${id}`).not.toBe(1)
      if (state.get(id) === 2) return
      state.set(id, 1)
      for (const b of intuitionById.get(id)?.builds ?? []) visit(b)
      state.set(id, 2)
    }
    INTUITIONS.forEach((x) => visit(x.id))
  })
  it('gives pictures an accessible name', () => {
    for (const x of INTUITIONS) {
      if (!x.Picture) continue
      const { container, unmount } = render(<x.Picture />)
      const svg = container.querySelector('svg')
      expect(svg?.getAttribute('role'), x.id).toBe('img')
      expect(svg?.getAttribute('aria-label'), x.id).toBeTruthy()
      unmount()
    }
  })
})

describe('registry and pages agree', () => {
  it('maps every page file to a route', () => {
    for (const file of Object.keys(pages)) expect(routeOf.has(file), file).toBe(true)
  })
  it('uses every registry entry in exactly one KeyIdea, on its own lesson page', () => {
    for (const x of INTUITIONS) {
      const uses = used.filter((u) => u.id === x.id)
      expect(uses.length, `${x.id} used`).toBe(1)
      expect(uses[0].route, x.id).toBe(x.lesson)
    }
  })
  it('only uses KeyIdea ids that are in the registry', () => {
    for (const u of used) expect(intuitionById.has(u.id), `${u.file}: ${u.id}`).toBe(true)
  })
})

describe('Intuitions page', () => {
  it('renders one card per entry, a map node per entry and no katex errors', () => {
    const { container } = render(
      <MemoryRouter>
        <Intuitions />
      </MemoryRouter>,
    )
    expect(container.querySelectorAll('.idea-card').length).toBe(INTUITIONS.length)
    for (const x of INTUITIONS) expect(container.querySelector(`.idea-card[id="${x.id}"]`), x.id).not.toBeNull()
    expect(container.querySelectorAll('.map-node').length).toBe(INTUITIONS.length)
    expect(container.querySelector('.katex-error')).toBeNull()
    const read = container.querySelector('.idea-card a[href$="#idea-three-faces"]')
    expect(read?.getAttribute('href')).toBe('/course/01-vectors-and-spaces#idea-three-faces')
  })
  it('lays out nodes by lesson column, left to right, with room for every label', () => {
    const list = [
      { id: 'a', name: 'First idea in lesson one', lesson: '/course/01-vectors-and-spaces', summary: 's' },
      { id: 'b', name: 'Second idea builds on the first', lesson: '/course/02-matrix-as-function', summary: 's', builds: ['a'] },
      { id: 'c', name: 'Third', lesson: '/course/02-matrix-as-function', summary: 's', builds: ['b'] },
    ]
    const g = layoutMap(list)
    expect(g.nodes.get('b')!.px).toBeGreaterThan(g.nodes.get('a')!.px + g.nodes.get('a')!.w)
    expect(g.nodes.get('c')!.py).toBeGreaterThan(g.nodes.get('b')!.py)
    for (const n of g.nodes.values()) {
      expect(n.px + n.w).toBeLessThanOrEqual(g.width)
      expect(n.py + n.h).toBeLessThanOrEqual(g.height)
    }
  })
})
