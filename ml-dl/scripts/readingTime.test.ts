// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { estimatePage, MAX_MINUTES, readingTimes, routePages } from './readingTime.ts'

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

describe('Ms. Snowman pages', () => {
  it('counts the text of src/track building blocks and skips the Peek fold', () => {
    const dir = mkdtempSync(join(tmpdir(), 'reading-time-'))
    mkdirSync(join(dir, 'src', 'track'), { recursive: true })
    writeFileSync(join(dir, 'src', 'track', 'lesson.tsx'), 'export function Analogy({ children }) { return <div>{children}</div> }\nexport function Peek({ children }) { return <details>{children}</details> }\n')
    const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ')
    writeFileSync(
      join(dir, 'src', 'Page.tsx'),
      `import { Analogy, Peek } from './track/lesson'\nexport default function P() { return <><Analogy breaks={<p>${words(100)}</p>}><p>${words(300)}</p></Analogy><Peek><p>${words(999)}</p><Widget /></Peek></> }\n`,
    )
    expect(estimatePage(join(dir, 'src', 'Page.tsx'))).toMatchObject({ words: 400, widgets: 0, figures: 0, minutes: 2 })
  })
})

describe('lesson length', () => {
  const times = readingTimes(root)
  it('finds a page for every written lesson', () => {
    expect(Object.keys(times).length).toBe(routePages(root).size)
    expect(Object.keys(times)).toContain('/snowman/03-drawing-the-line')
  })
  it(`keeps every lesson at or under ${MAX_MINUTES} minutes`, () => {
    expect(Object.values(times).filter((e) => e.minutes > MAX_MINUTES)).toEqual([])
  })
})
