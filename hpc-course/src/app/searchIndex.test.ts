import { describe, expect, it } from 'vitest'
import type { RouteEntry } from '../content/types'
import { buildIndex, search } from './searchIndex'

const Component = (() => null) as unknown as RouteEntry['Component']
const entries: RouteEntry[] = [
  { path: '/course/02-memory-roofline', group: 'course', order: 2, number: '02', title: 'Memory and the roofline', chips: ['caches'], headings: [{ id: 'cache-lines', text: 'Cache lines' }, { id: 'the-roofline-model', text: 'The roofline model' }], Component },
  { path: '/course/06-cuda', group: 'course', order: 6, number: '06', title: 'GPUs and CUDA', headings: [{ id: 'warps', text: 'Warps and divergence' }], Component },
  { path: '/deep/flash/02-online-softmax', group: 'flash', order: 1, number: '02', title: 'From safe softmax to online softmax', headings: [], Component },
]
const index = buildIndex(entries)

describe('search index', () => {
  it('indexes pages and headings with anchors', () => {
    expect(index).toHaveLength(6)
    const h = index.find((i) => i.title === 'Cache lines')
    expect(h).toMatchObject({ kind: 'heading', path: '/course/02-memory-roofline', hash: 'cache-lines' })
  })
  it('returns nothing for an empty query', () => {
    expect(search(index, '   ')).toEqual([])
  })
  it('ranks the page above its headings for the same word', () => {
    const r = search(index, 'roofline')
    expect(r[0].kind).toBe('page')
    expect(r.map((x) => x.title)).toContain('The roofline model')
  })
  it('requires all tokens and ignores case', () => {
    expect(search(index, 'ONLINE softmax').map((x) => x.path)).toEqual(['/deep/flash/02-online-softmax'])
    expect(search(index, 'cuda cache')).toEqual([])
  })
  it('matches chips and numbers on pages', () => {
    expect(search(index, 'caches')[0].path).toBe('/course/02-memory-roofline')
    expect(search(index, '06')[0].path).toBe('/course/06-cuda')
  })
  it('respects the limit', () => {
    expect(search(index, 'o', 2)).toHaveLength(2)
  })
  it('indexes glossary terms by name and aka, linking to the glossary anchor', () => {
    const withTerms = buildIndex(entries, [{ id: 'false-sharing', term: 'False sharing', aka: ['cache-line ping-pong'], def: 'Two threads write different variables on one cache line.', where: '/course/04-threads' }])
    const r = search(withTerms, 'ping-pong')
    expect(r[0]).toMatchObject({ kind: 'term', title: 'False sharing', path: '/glossary', hash: 'false-sharing' })
  })
})
