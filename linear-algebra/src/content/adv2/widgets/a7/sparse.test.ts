import { describe, expect, it } from 'vitest'
import { baCost, baSpy, chainSpy, eliminate, gauss2, gridSpy, handSolve, minDegreeOrder, orderOf, presetAdj, scalarDim, scalarNnz, schur2 } from './sparse'

describe('sparsity patterns', () => {
  it('BA matrix has dense camera diagonal, block diagonal points, coupling where seen', () => {
    const s = baSpy(3, 10, 'all')
    expect(s.n).toBe(13)
    expect(scalarDim(s)).toBe(6 * 3 + 3 * 10)
    // camera-camera off-diagonal is empty
    expect(s.cells[1]).toBe(0)
    // point-point off-diagonal is empty
    expect(s.cells[3 * 13 + 4]).toBe(0)
    expect(s.cells[3]).toBe(3)
  })
  it('1 percent style claim: 200 cameras, 100000 points', () => {
    const unknowns = 6 * 200 + 3 * 100000
    expect(unknowns).toBe(301200)
    expect(unknowns ** 2).toBeGreaterThan(9e10)
  })
  it('chain and grid are sparse', () => {
    expect(scalarNnz(chainSpy(10, false))).toBe((10 + 18) * 36)
    const g = gridSpy(4)
    expect(scalarNnz(g)).toBe(16 + 2 * 24) // diag + 24 edges, both directions
  })
})

describe('fill-in', () => {
  it('arrowhead: hub first fills everything, hub last fills nothing', () => {
    const a = presetAdj('arrowhead')
    const first = eliminate(a, orderOf(a, 'natural'), 9)
    const last = eliminate(a, orderOf(a, 'reversed'), 9)
    expect(first.origCount).toBe(8)
    expect(first.fillCount).toBe(8 * 7 / 2)
    expect(last.fillCount).toBe(0)
    expect(eliminate(a, orderOf(a, 'mindegree'), 9).fillCount).toBe(0)
  })
  it('min degree beats natural order on the grid', () => {
    const a = presetAdj('grid')
    const nat = eliminate(a, orderOf(a, 'natural'), 16).fillCount
    const md = eliminate(a, minDegreeOrder(a), 16).fillCount
    expect(md).toBeLessThan(nat)
  })
})

describe('Schur complement', () => {
  it('2 x 2 elimination matches direct solve', () => {
    const r = schur2(4, 1, 2, 3, 1)
    expect(4 * r.x + 1 * r.y).toBeCloseTo(3, 12)
    expect(1 * r.x + 2 * r.y).toBeCloseTo(1, 12)
    expect(r.S).toBeCloseTo(3.5, 12)
  })
  it('Gaussian: marginal variance is 1/S, conditional is 1/a, conditioning shrinks', () => {
    const g = gauss2(2, 1, 2)
    expect(g.pd).toBe(true)
    expect(g.margVar).toBeCloseTo(g.sxx, 12)
    expect(g.condVar).toBeLessThan(g.margVar)
    expect(gauss2(1, 2, 1).pd).toBe(false)
  })
  it('hand example: S, step and full system agree', () => {
    const h = handSolve()
    expect(h.S).toEqual([[1.5, -0.5], [-0.5, 1.5]])
    expect(h.r).toEqual([1, -2])
    expect(h.dc[0]).toBeCloseTo(0.25, 12)
    expect(h.dc[1]).toBeCloseTo(-1.25, 12)
    expect(h.dp[0]).toBeCloseTo(1.5, 12)
    expect(h.dp[1]).toBeCloseTo(0.75, 12)
    expect(h.dp[2]).toBeCloseTo(3.25, 12)
    // check the first full row: 3 c1 + 0 c2 + 1 p1 + 1 p2 + 0 p3 = 3
    expect(3 * h.dc[0] + h.dp[0] + h.dp[1]).toBeCloseTo(3, 12)
  })
})

describe('BA cost', () => {
  it('Schur is far cheaper as points grow', () => {
    const a = baCost(3, 10, 'all')
    const b = baCost(3, 40, 'all')
    expect(b.denseFlops / b.schurFlops).toBeGreaterThan(a.denseFlops / a.schurFlops)
    expect(baCost(5, 40, 'local').nnzS).toBeLessThan(5 * 5 * 36 + 1)
  })
  it('local visibility keeps S banded', () => {
    const c = baCost(8, 40, 'local')
    expect(c.coupled.every(([i, j]) => j - i <= 2)).toBe(true)
  })
})
