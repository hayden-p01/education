import { describe, expect, it } from 'vitest'
import { curvature, flatOrder, kron, matmul, matvec, maxAbsDiff, randMat, transpose, vecCol, vecRow } from './vec'

describe('vec and Kronecker', () => {
  const X = [
    [1, 2],
    [3, 4],
    [5, 6],
  ]
  it('column-major vec versus row-major flatten', () => {
    expect(vecCol(X)).toEqual([1, 3, 5, 2, 4, 6])
    expect(vecRow(X)).toEqual([1, 2, 3, 4, 5, 6])
    expect(vecRow(X)).toEqual(vecCol(transpose(X)))
    expect(flatOrder(3, 2, 'col').slice(0, 4)).toEqual([[0, 0], [1, 0], [2, 0], [0, 1]])
  })
  it('kron shape and values', () => {
    const K = kron([[1, 2], [3, -1]], [[1, 0], [2, 1]])
    expect(K.length).toBe(4)
    expect(K[0]).toEqual([1, 0, 2, 0])
    expect(K[3]).toEqual([6, 3, -2, -1])
  })
  it('vec trick holds for column-major and fails for row-major', () => {
    for (let s = 1; s < 8; s++) {
      const A = randMat(2, 3, s)
      const Xr = randMat(3, 4, s + 50)
      const B = randMat(4, 3, s + 99)
      const K = kron(transpose(B), A)
      const Y = matmul(matmul(A, Xr), B)
      expect(maxAbsDiff(vecCol(Y), matvec(K, vecCol(Xr)))).toBeLessThan(1e-9)
    }
    const A = randMat(2, 3, 5)
    const Xr = randMat(3, 4, 6)
    const B = randMat(4, 3, 7)
    const K = kron(transpose(B), A)
    expect(maxAbsDiff(vecRow(matmul(matmul(A, Xr), B)), matvec(K, vecRow(Xr)))).toBeGreaterThan(1e-3)
  })
})

describe('Kronecker curvature', () => {
  it('error is small when independent and grows with coupling', () => {
    const e0 = curvature(0).relErr
    const e1 = curvature(1).relErr
    expect(e0).toBeLessThan(0.15)
    expect(e1).toBeGreaterThan(2 * e0)
    expect(curvature(0).F.length).toBe(6)
  })
})
