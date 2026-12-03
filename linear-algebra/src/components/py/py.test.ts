import { describe, expect, it } from 'vitest'
import { fit, niceCeil, placeLabels, planeExtent, project3, ticks } from './geometry'
import { notebook } from './notebook'
import { dotState, planRun, priorMessage, type StepRecord } from './stepStatus'
import { allowedNames, numpyNames, untaught } from './taught'
import { cellTone, defaultKind, fmtNum, maxAbs, resolveKind, shapeLabel, type NdArrayValue } from './values'

const nd = (shape: number[], dtype = 'float64'): NdArrayValue => ({ kind: 'ndarray', shape, dtype, data: [], dataShape: shape, size: shape.reduce((a, b) => a * b, 1) })

describe('values', () => {
  it('formats numbers', () => {
    expect([fmtNum(3), fmtNum(0.1 + 0.2), fmtNum(-0.5), fmtNum(1 / 3), fmtNum(1234.5678), fmtNum(1e-5), fmtNum(2.5e7 + 0.5), fmtNum(null), fmtNum(Infinity)]).toEqual(['3', '0.3', '-0.5', '0.3333', '1235', '1e-5', '2.5e7', 'NaN', '∞'])
  })
  it('labels shapes like NumPy', () => {
    expect([shapeLabel([3]), shapeLabel([3, 2])]).toEqual(['(3,)', '(3, 2)'])
  })
  it('picks a default drawing by type and shape', () => {
    expect(defaultKind(nd([2]))).toBe('arrow')
    expect(defaultKind(nd([3]))).toBe('arrow3')
    expect(defaultKind(nd([5]))).toBe('vector')
    expect(defaultKind(nd([2], 'bool'))).toBe('vector')
    expect(defaultKind(nd([2, 2]))).toBe('grid')
    expect(defaultKind(nd([4, 4, 3], 'uint8'))).toBe('image')
    expect(defaultKind(nd([4, 4, 3]))).toBe('nd')
    expect(defaultKind(nd([2, 2, 2, 2]))).toBe('nd')
  })
  it('honours hints only when they fit', () => {
    expect(resolveKind(nd([4, 4, 3]), 'image')).toBe('image')
    expect(resolveKind(nd([3, 2]), 'columns')).toBe('columns')
    expect(resolveKind(nd([3, 2]), 'warp')).toBe('grid')
    expect(resolveKind(nd([2, 2]), 'warp')).toBe('warp')
    expect(resolveKind(nd([5]), 'arrow')).toBe('vector')
  })
  it('scales colour around zero', () => {
    expect(cellTone(0, 4)).toEqual({ tone: 'zero', t: 0 })
    expect(cellTone(2, 4)).toEqual({ tone: 'pos', t: 0.5 })
    expect(cellTone(-8, 4)).toEqual({ tone: 'neg', t: 1 })
    expect(cellTone(null, 4).tone).toBe('zero')
    expect(maxAbs([1, -3, null, 2])).toBe(3)
  })
})

describe('geometry', () => {
  it('rounds up to nice numbers', () => {
    expect([niceCeil(0.7), niceCeil(1.3), niceCeil(2.2), niceCeil(3.1), niceCeil(7), niceCeil(0)]).toEqual([1, 2, 2.5, 5, 10, 1])
  })
  it('auto-scales a plane to hold every arrow with room for labels', () => {
    const R = planeExtent([[2, 0], [0, -3.5]])
    expect(R).toBeGreaterThanOrEqual(3.5 * 1.2 - 1e-9)
    expect(R).toBe(5)
    expect(planeExtent([[0, 0]])).toBe(1)
  })
  it('makes ticks inside the plane', () => {
    expect(ticks(5)).toEqual([2, 4])
    expect(ticks(1).every((t) => t <= 1)).toBe(true)
  })
  it('fits projected points inside the box', () => {
    const pts = [project3([1, 1, 1]), project3([-1, -1, -1]), project3([2, 0, 0])]
    const f = fit(pts, 320, 260, 30)
    for (const [x, y] of pts) {
      expect(f.ox + f.s * x).toBeGreaterThanOrEqual(30 - 1e-6)
      expect(f.ox + f.s * x).toBeLessThanOrEqual(290 + 1e-6)
      expect(f.oy + f.s * y).toBeGreaterThanOrEqual(30 - 1e-6)
      expect(f.oy + f.s * y).toBeLessThanOrEqual(230 + 1e-6)
    }
  })
})

describe('step status', () => {
  const nb = notebook({
    id: 't',
    title: 't',
    lesson: '/x',
    steps: [
      { id: 'one', title: 'one', code: 'a = 1' },
      { id: 'two', title: 'two', code: 'b = 2' },
      { id: 'bug', title: 'bug', code: 'c = a +', bug: { error: 'SyntaxError', hint: 'h', fix: 'c = a + 1' } },
      { id: 'four', title: 'four', code: 'd = 4' },
    ],
  })
  const rec = (code: string, ranCode: string | null): StepRecord => ({ code, ranCode })
  it('runs every earlier step that has not run', () => {
    expect(planRun(nb, {}, 1)).toEqual([0, 1])
    expect(planRun(nb, {}, 0)).toEqual([0])
  })
  it('skips steps that ran with their current code and re-runs edited ones', () => {
    expect(planRun(nb, { one: rec('a = 1', 'a = 1') }, 1)).toEqual([1])
    expect(planRun(nb, { one: rec('a = 5', 'a = 1') }, 1)).toEqual([0, 1])
  })
  it('does not run an unfixed bug step as a prerequisite, but does once it is edited', () => {
    expect(planRun(nb, {}, 3)).toEqual([0, 1, 3])
    expect(planRun(nb, { bug: rec('c = a + 1', null) }, 3)).toEqual([0, 1, 2, 3])
  })
  it('shows done, stale and todo dots', () => {
    const r = { one: rec('a = 1', 'a = 1'), two: rec('b = 3', 'b = 2') }
    expect([0, 1, 2].map((i) => dotState(nb, r, i))).toEqual(['done', 'stale', 'todo'])
  })
  it('words the prior-steps message', () => {
    expect(priorMessage([0, 1, 2])).toBe('Running steps 1 and 2 first…')
    expect(priorMessage([1])).toBeNull()
    expect(priorMessage([0, 1])).toBe('Running step 1 first…')
    expect(priorMessage([0, 1, 2, 3])).toBe('Running steps 1, 2 and 3 first…')
  })
  it('rejects duplicate step ids', () => {
    expect(() => notebook({ id: 'd', title: 'd', lesson: '/x', steps: [{ id: 'a', title: 'a', code: '' }, { id: 'a', title: 'b', code: '' }] })).toThrow(/duplicate/)
  })
})

describe('taught tools', () => {
  it('finds numpy names', () => {
    expect(numpyNames('x = np.linalg.solve(A, b) + np.zeros(3) + np.random.default_rng(0).normal() + np.pi')).toEqual(['np.linalg.solve', 'np.zeros', 'np.random.default_rng', 'np.pi'])
  })
  it('allows baseline names and names from this lesson and earlier ones only', () => {
    const order = ['/a', '/b', '/c']
    const allowed = allowedNames(order, '/b')!
    expect(untaught('np.zeros(2); np.linalg.norm(x)', allowed)).toEqual(['np.linalg.norm'])
    expect(allowedNames(order, '/nope')).toBeNull()
  })
})

describe('placeLabels', () => {
  it('separates overlapping labels and keeps them inside the drawing', () => {
    const out = placeLabels([
      { x: 150, y: 100, anchor: 'middle', text: 'e1 -> (0, 1)' },
      { x: 150, y: 100, anchor: 'middle', text: 'e2 -> (-1, 1)' },
      { x: 318, y: 50, anchor: 'start', text: 'far right label' },
    ], 320, 300)
    expect(Math.abs(out[0].y - out[1].y)).toBeGreaterThanOrEqual(13)
    expect(out[2].x + 'far right label'.length * 7).toBeLessThanOrEqual(318)
    for (const l of out) expect(l.y).toBeGreaterThanOrEqual(13)
  })
})
