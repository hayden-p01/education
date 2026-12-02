import { describe, expect, it } from 'vitest'
import { BASE_BUFFER, indices, isContiguous, makeLayout, offsetOf, readCells, rowMajorStrides } from './layoutMath'
import { broadcast, parseShape, prod } from './broadcastMath'
import { analyzeEinsum, parseShapes } from './einsumMath'

describe('layout math', () => {
  it('row-major strides and the offset of x[1,2,3] in (2,3,4)', () => {
    expect(rowMajorStrides([2, 3, 4])).toEqual([12, 4, 1])
    expect(offsetOf([1, 2, 3], [12, 4, 1])).toBe(23)
  })
  it('transpose is a non-contiguous view, reshape is a contiguous view', () => {
    expect(makeLayout('transpose').contiguous).toBe(false)
    expect(isContiguous([4, 3], [3, 1])).toBe(true)
    expect(makeLayout('reshape').copied).toBe(false)
  })
  it('x.T.reshape(12) copies in the order x.T reads', () => {
    const l = makeLayout('treshape')
    expect(l.copied).toBe(true)
    expect(l.buffer.slice(0, 6)).toEqual([0, 4, 8, 1, 5, 9])
    expect(makeLayout('tcontig').contiguous).toBe(true)
  })
  it('slice reads six of the twelve cells', () => {
    expect(new Set(readCells(makeLayout('slice'))).size).toBe(6)
    expect(indices([3, 4]).length).toBe(BASE_BUFFER.length)
  })
})

describe('broadcast math', () => {
  it('(8,) with (8,1) gives (8,8)', () => {
    const r = broadcast([8], [8, 1])
    expect(r.result).toEqual([8, 8])
    expect(prod(r.result as number[])).toBe(64)
  })
  it('pairwise and error cases', () => {
    expect(broadcast([5, 1, 4], [1, 3, 4]).result).toEqual([5, 3, 4])
    expect(broadcast([4, 3], [4]).ok).toBe(false)
    expect(broadcast([32, 10], [10]).result).toEqual([32, 10])
  })
  it('parses shapes', () => {
    expect(parseShape('(8,)')).toEqual([8])
    expect(parseShape('3, 4')).toEqual([3, 4])
    expect(parseShape('()')).toEqual([])
    expect(parseShape('a')).toBeNull()
  })
})

describe('einsum math', () => {
  it('matrix product sums k', () => {
    const i = analyzeEinsum('ik,kj->ij', [[2, 3], [3, 5]])
    expect(i.outShape).toEqual([2, 5])
    expect(i.letters.filter((l) => !l.kept).map((l) => l.ch)).toEqual(['k'])
    expect(i.cost).toBe(30)
  })
  it('attention scores', () => {
    const i = analyzeEinsum('bhqd,bhkd->bhqk', [[2, 4, 6, 8], [2, 4, 7, 8]])
    expect(i.outShape).toEqual([2, 4, 6, 7])
  })
  it('trace and errors', () => {
    expect(analyzeEinsum('ii->', [[4, 4]]).outShape).toEqual([])
    expect(analyzeEinsum('ij,jk->ik', [[2, 3], [4, 5]]).error).toBeTruthy()
    expect(parseShapes('(3, 4); (4,)')).toEqual([[3, 4], [4]])
  })
})
