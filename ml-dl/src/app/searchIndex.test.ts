import { describe, expect, it } from 'vitest'
import { snowmanEntries } from '../content/snowman'
import { ML_TERMS } from '../track/mlTerms'
import { buildIndex, search } from './searchIndex'

describe('search', () => {
  const index = buildIndex(snowmanEntries, ML_TERMS)
  it('finds lessons, sections and words', () => {
    expect(search(index, 'apple banana')[0].path).toBe('/snowman/03-drawing-the-line')
    expect(search(index, 'analogy breaks')[0].hash).toBe('where-the-analogy-breaks')
    expect(search(index, 'overfitting')[0]).toMatchObject({ kind: 'term', hash: 'memorizing' })
    expect(search(index, 'zzz')).toEqual([])
  })
})
