// @vitest-environment node
/// <reference types="node" />
// Runs every lesson notebook in real Pyodide (from node_modules and vendor/, no network):
// non-bug steps must run clean and print their `expect` substrings, bug steps must raise `bug.error` and then run
// clean once fixed, and only NumPy already taught (components/py/taught.ts) may be used.
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { checkNotebook } from '../components/py/checkNotebook'
import { createEngine, type Engine } from '../components/py/engine'
import { demoNb } from '../components/py/fixtures/demo'
import { isNotebook, type Notebook } from '../components/py/notebook'
import { allowedNames } from '../components/py/taught'
import { allEntries } from './registry'

const root = join(import.meta.dirname, '../..')
const mods = import.meta.glob<Record<string, unknown>>('./*/notebooks/*.ts', { eager: true })
const notebooks: Notebook[] = Object.values(mods).flatMap((m) => Object.values(m).filter(isNotebook))
const order = allEntries.filter((e) => e.group === 'course').map((e) => e.path)

let engine: Engine
beforeAll(async () => {
  const { loadPyodide } = await import('pyodide')
  const py = await loadPyodide({ indexURL: join(root, 'node_modules/pyodide') + '/', stdout: () => {}, stderr: () => {} })
  const wheel = readdirSync(join(root, 'vendor/pyodide')).find((f) => /^numpy-.*\.whl$/.test(f))!
  await py.loadPackage(join(root, 'vendor/pyodide', wheel), { messageCallback: () => {}, errorCallback: () => {} })
  engine = createEngine(py)
}, 180_000)

describe('notebook harness', () => {
  it('runs the fixture notebook, including its bug step and fix', () => {
    expect(checkNotebook(engine, demoNb, allowedNames(order, demoNb.lesson))).toEqual([])
  })
  it('catches an unfixable bug step and an untaught name', () => {
    const bad: Notebook = { ...demoNb, id: 'fixture-bad', steps: [{ id: 's', title: 's', code: 'import numpy as np\nx = np.linalg.inv(np.eye(2))\nprint(1)', expect: ['nope'] }] }
    const problems = checkNotebook(engine, bad, allowedNames(order, bad.lesson))
    expect(problems.some((p) => p.includes('np.linalg.inv'))).toBe(true)
    expect(problems.some((p) => p.includes('lacks "nope"'))).toBe(true)
  })
  it('reports assigned names, stdout and drawable values', () => {
    const g = engine.newGlobals()
    const res = engine.run(g, 'import numpy as np\nA = np.array([[1.0, -2.0], [0.0, np.nan]])\nn = 3\nprint("hi")\nA.T')
    expect(res.error).toBeNull()
    expect(res.assigned).toEqual(['A', 'n'])
    expect(res.stdout).toContain('hi')
    const vals = engine.describe(g, ['A', 'n'])
    expect(vals[0].value).toMatchObject({ kind: 'ndarray', shape: [2, 2], dtype: 'float64', data: [1, -2, 0, null] })
    expect(vals[1].value).toMatchObject({ kind: 'scalar', value: 3 })
  })
  it('shows the cell frames of an error, not Pyodide internals', () => {
    const g = engine.newGlobals()
    const res = engine.run(g, 'import numpy as np\nx = np.zeros((2, 3)) @ np.zeros((2, 3))')
    expect(res.error?.type).toBe('ValueError')
    expect(res.error?.frames).toEqual([{ line: 2, text: 'x = np.zeros((2, 3)) @ np.zeros((2, 3))' }])
  })
})

describe('lesson notebooks', () => {
  it('has unique ids', () => {
    const ids = notebooks.map((n) => n.id)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })
  for (const nb of notebooks)
    it(`${nb.id} runs, raises its bugs and uses only taught tools`, () => {
      expect(checkNotebook(engine, nb, allowedNames(order, nb.lesson))).toEqual([])
    }, 60_000)
})
