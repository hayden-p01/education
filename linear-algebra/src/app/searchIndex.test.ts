import { describe, expect, it } from 'vitest'
import type { RouteEntry } from '../content/types'
import { allEntries, visibleEntries } from '../content/registry'
import { buildIndex, search } from './searchIndex'
import { INTUITIONS } from '../content/intuitions'
import { visibleTerms, type GlossaryTerm } from '../content/glossary'

const Component = (() => null) as unknown as RouteEntry['Component']
const entries: RouteEntry[] = [
  { path: '/course/10-eigenvectors', group: 'course', order: 10, number: '10', title: 'Eigenvectors', chips: ['eigen'], headings: [{ id: 'eigenvalues', text: 'Spectrum and eigenvalues' }, { id: 'diagonalization', text: 'Diagonalization' }, { id: 'the-eigen-equation', text: 'Why eigen directions matter' }], Component },
  { path: '/course/07-least-squares', group: 'course', order: 7, number: '07', title: 'Least squares', headings: [{ id: 'residuals', text: 'From residuals to a fit' }], Component },
  { path: '/deep/camera-matrix', group: 'deep', order: 1, number: 'D1', title: 'The camera matrix', headings: [], Component },
]
const index = buildIndex(entries)

describe('search index', () => {
  it('indexes pages and headings with anchors', () => {
    expect(index).toHaveLength(7)
    const h = index.find((i) => i.title === 'Spectrum and eigenvalues')
    expect(h).toMatchObject({ kind: 'heading', path: '/course/10-eigenvectors', hash: 'eigenvalues' })
  })
  it('returns nothing for an empty query', () => {
    expect(search(index, '   ')).toEqual([])
  })
  it('ranks the page above its headings for the same word', () => {
    const r = search(index, 'eigen')
    expect(r[0].kind).toBe('page')
    expect(r.map((x) => x.title)).toContain('Why eigen directions matter')
  })
  it('requires all tokens and ignores case', () => {
    expect(search(index, 'CAMERA matrix').map((x) => x.path)).toEqual(['/deep/camera-matrix'])
    expect(search(index, 'eigen residuals')).toEqual([])
  })
  it('matches chips and numbers on pages', () => {
    expect(search(index, 'eigen')[0].path).toBe('/course/10-eigenvectors')
    expect(search(index, '07')[0].path).toBe('/course/07-least-squares')
  })
  it('respects the limit', () => {
    expect(search(index, 'e', 2)).toHaveLength(2)
  })
  it('marks advanced pages and their headings', () => {
    const idx = buildIndex(visibleEntries(true))
    const adv = idx.filter((i) => i.advanced)
    expect(adv.length).toBeGreaterThan(8)
    expect(adv.every((i) => i.path.startsWith('/advanced/'))).toBe(true)
    expect(idx.find((i) => i.path === '/course/06-dot-products-and-projection')?.advanced).toBeUndefined()
  })
  it('hides advanced paths from an index built with the mode off', () => {
    const advPaths = allEntries.filter((e) => e.track === 'advanced').map((e) => e.path)
    const off = new Set(buildIndex(visibleEntries(false)).map((i) => i.path))
    const on = new Set(buildIndex(visibleEntries(true)).map((i) => i.path))
    expect(advPaths).toHaveLength(8)
    expect(advPaths.some((p) => off.has(p))).toBe(false)
    expect(advPaths.every((p) => on.has(p))).toBe(true)
  })
  it('indexes glossary terms, with aliases, as links into the glossary page', () => {
    const terms: GlossaryTerm[] = [
      { id: 'null-space', term: 'Null space', aka: ['kernel'], def: 'All inputs a matrix sends to zero.', where: '/course/05a-column-and-null-space#x' },
      { id: 'spectral-norm', term: 'Spectral norm', def: 'The largest stretch of a matrix.', where: '/advanced/matrix-norms#x', advanced: true },
    ]
    const idx = buildIndex(entries, terms)
    const r = search(idx, 'kernel')
    expect(r[0]).toMatchObject({ kind: 'term', title: 'Null space', path: '/glossary', hash: 'null-space' })
    expect(search(idx, 'spectral norm')[0].advanced).toBe(true)
  })
  it('indexes the real glossary with the mode off, without advanced terms', () => {
    const idx = buildIndex(visibleEntries(false), visibleTerms(false))
    const t = idx.filter((i) => i.kind === 'term')
    expect(t.length).toBe(visibleTerms(false).length)
    expect(t.some((i) => i.advanced)).toBe(false)
  })
  it('indexes intuitions as links into the intuitions page', () => {
    const idx = buildIndex(entries, [], INTUITIONS)
    const r = search(idx, 'three faces')
    expect(r[0]).toMatchObject({ kind: 'idea', title: 'A vector has three faces', path: '/intuitions', hash: 'three-faces' })
    expect(idx.filter((i) => i.kind === 'idea')).toHaveLength(INTUITIONS.length)
  })
})
