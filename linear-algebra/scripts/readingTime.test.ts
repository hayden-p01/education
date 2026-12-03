// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { estimatePage, MAX_MINUTES, readingTimes, routePages } from './readingTime.ts'

/** Lessons known to run past MAX_MINUTES, waiting on a decision to split them. Each must still be over the limit. */
const KNOWN_OVER: string[] = ['/course/13-pca-and-low-rank', '/advanced/random-projections', '/advanced/randomized-svd', '/advanced/sparse-and-schur']

const root = join(import.meta.dirname, '..')

describe('reading-time rule', () => {
  it('counts prose at 200 words a minute, 2.5 minutes per widget and 1 per code block', () => {
    const dir = mkdtempSync(join(tmpdir(), 'reading-time-'))
    mkdirSync(join(dir, 'components'))
    mkdirSync(join(dir, 'widgets'))
    writeFileSync(join(dir, 'components', 'Widget.tsx'), 'export function Widget({ children }) { return <div className="widget">{children}</div> }\n')
    writeFileSync(join(dir, 'widgets', 'Lab.tsx'), "import { Widget } from '../components/Widget'\nexport function Lab() { return <Widget title=\"a long widget title\"><p>labels inside a widget are not prose</p></Widget> }\n")
    writeFileSync(join(dir, 'widgets', 'Figure.tsx'), 'export function Figure() { return <svg><text>not prose</text></svg> }\n')
    const prose = Array.from({ length: 600 }, () => 'word').join(' ')
    writeFileSync(
      join(dir, 'Page.tsx'),
      [
        "import { Lab } from './widgets/Lab'",
        "import { Figure } from './widgets/Figure'",
        'const SNIPPET = `print("this is code")\\nprint("and more code")`',
        'export default function Page() {',
        '  return (',
        '    <div>',
        `      <p>${prose}</p>`,
        '      <Lab />',
        '      <Lab />',
        '      <Figure />',
        '      <Code lang="python">{SNIPPET}</Code>',
        '      <Code lang="python">{`x = 1`}</Code>',
        `      <PyStep nb={nb} id="one"><p>${Array.from({ length: 200 }, () => 'guess').join(' ')}</p></PyStep>`,
        '    </div>',
        '  )',
        '}',
      ].join('\n'),
    )
    const e = estimatePage(join(dir, 'Page.tsx'))
    expect(e).toMatchObject({ words: 800, widgets: 2, codeBlocks: 3, figures: 1 })
    expect(e.words).toBe(800) // the PyStep's predict prompt is prose
    expect(e.minutes).toBe(12) // 800 / 200 + 2 * 2.5 + 3 * 1
  })
})

describe('lesson length', () => {
  const times = readingTimes(root)
  it('finds a page for every lesson route', () => {
    expect(Object.keys(times).length).toBe(routePages(root).size)
    expect(Object.keys(times).length).toBeGreaterThan(20)
  })
  it(`keeps every lesson at or under ${MAX_MINUTES} minutes`, () => {
    const over = Object.entries(times).filter(([p, e]) => e.minutes > MAX_MINUTES && !KNOWN_OVER.includes(p))
    expect(over.map(([p, e]) => `${p}: ${e.minutes} min`)).toEqual([])
    const long = Object.entries(times).filter(([, e]) => e.minutes > 30)
    if (long.length) console.warn(`Lessons over 30 minutes (allowed up to ${MAX_MINUTES}):\n` + long.map(([p, e]) => `  ${e.minutes} min  ${p}`).join('\n'))
  })
  it('keeps the known-over list honest', () => {
    for (const p of KNOWN_OVER) {
      expect(times[p], p).toBeDefined()
      expect(times[p].minutes, `${p} is no longer over ${MAX_MINUTES} min: remove it from KNOWN_OVER`).toBeGreaterThan(MAX_MINUTES)
    }
  })
})
