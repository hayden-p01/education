import { describe, expect, it } from 'vitest'
import type { RouteEntry } from '../content/types'
import { buildIndex, search } from './searchIndex'

const Component = (() => null) as unknown as RouteEntry['Component']
const entries: RouteEntry[] = [
  { path: '/course/01-image-formation', group: 'course', order: 1, number: '01', title: 'Image formation', chips: ['pinhole'], headings: [{ id: 'intrinsics-k', text: 'Intrinsics K' }, { id: 'lens-distortion', text: 'Lens distortion' }, { id: 'the-pinhole-model', text: 'The pinhole model' }], Component },
  { path: '/course/06-segmentation', group: 'course', order: 6, number: '06', title: 'Segmentation', headings: [{ id: 'masks', text: 'From masks to measurements' }], Component },
  { path: '/deep/shelf/02-dense-detection', group: 'shelf', order: 2, number: '02', title: 'Detecting dense, small products', headings: [], Component },
]
const index = buildIndex(entries)

describe('search index', () => {
  it('indexes pages and headings with anchors', () => {
    expect(index).toHaveLength(7)
    const h = index.find((i) => i.title === 'Intrinsics K')
    expect(h).toMatchObject({ kind: 'heading', path: '/course/01-image-formation', hash: 'intrinsics-k' })
  })
  it('returns nothing for an empty query', () => {
    expect(search(index, '   ')).toEqual([])
  })
  it('ranks the page above its headings for the same word', () => {
    const r = search(index, 'pinhole')
    expect(r[0].kind).toBe('page')
    expect(r.map((x) => x.title)).toContain('The pinhole model')
  })
  it('requires all tokens and ignores case', () => {
    expect(search(index, 'DENSE products').map((x) => x.path)).toEqual(['/deep/shelf/02-dense-detection'])
    expect(search(index, 'pinhole masks')).toEqual([])
  })
  it('matches chips and numbers on pages', () => {
    expect(search(index, 'pinhole')[0].path).toBe('/course/01-image-formation')
    expect(search(index, '06')[0].path).toBe('/course/06-segmentation')
  })
  it('respects the limit', () => {
    expect(search(index, 'o', 2)).toHaveLength(2)
  })
})
