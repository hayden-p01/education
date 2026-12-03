import { describe, expect, it } from 'vitest'
import { findEntry } from './registry'

// Every page carries the lesson elements from AGENTS.md in finished form.
const pages = import.meta.glob<string>('./*/pages/*.tsx', { query: '?raw', import: 'default', eager: true })
const indexes = import.meta.glob<string>('./*/index.ts', { query: '?raw', import: 'default', eager: true })
const count = (src: string, re: RegExp) => src.match(re)?.length ?? 0
const isAdv = (file: string) => file.startsWith('./adv')

// Which pages are still outlines: an entry block in index.ts that has status: 'outline' and imports ./pages/<Name>.
const outline = new Set<string>()
for (const [idx, text] of Object.entries(indexes)) {
  const dir = idx.replace('/index.ts', '')
  for (const block of text.split(/\n  \{/)) {
    const m = block.match(/import\('\.\/pages\/([A-Za-z0-9]+)'\)/)
    if (m && /status: 'outline'/.test(block)) outline.add(`${dir}/pages/${m[1]}.tsx`)
  }
}

/** Components a page imports from a widgets folder, and how many of them it renders. */
function widgetUses(src: string): number {
  const names = [...src.matchAll(/import\s*\{([^}]+)\}\s*from\s*'[./]+\/widgets\/(?![^']*figures')[^']+'/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()!).filter((x) => /^[A-Z]/.test(x)))
  return names.reduce((n, name) => n + count(src, new RegExp(`<${name}\\b`, 'g')), 0)
}

const hasPython = (src: string) => count(src, /<Code lang="python"/g) + count(src, /<PyStep\b/g) > 0
const derivations = (src: string) => count(src, /<h4>Derivation\b/g) + count(src, /<Algebra\b[^>]*\bkind="derivation"/g)
/** A page is migrated to the intuition-first format once it uses stepped Pyodide cells. */
const isMigrated = (src: string) => src.includes('<PyStep')

/** Extra rules for migrated lessons: the intuition marks vocabulary. Returns the rules that fail. */
export function migratedProblems(src: string): string[] {
  const bad: string[] = []
  if (count(src, /<KeyIdea\b/g) < 3) bad.push('at least 3 <KeyIdea>')
  if (!/<KeyIdea\b[^>]*\bbreaks=/.test(src)) bad.push('at least one KeyIdea with breaks=')
  const cs = count(src, /<CanSay\b/g)
  if (cs !== 1) bad.push('exactly one <CanSay>')
  else if (src.indexOf('<CanSay') > src.indexOf('<Checks')) bad.push('<CanSay> before <Checks>')
  if (count(src, /<ExplainBack\b/g) < 1) bad.push('at least one <ExplainBack>')
  if (count(src, /<PaperWrites\b/g) !== 1) bad.push('exactly one <PaperWrites>')
  if (count(src, /<Hi>/g) < 1) bad.push('at least one <Hi>')
  for (const m of src.matchAll(/<Note\b([^>]*)>/g)) {
    const kind = m[1].match(/\bkind="([a-z]+)"/)?.[1]
    if (kind === 'key' || (kind === undefined && !/label="Practical takeaway"/.test(m[1]))) bad.push(`no <Note kind="key"> for named intuitions: <Note${m[1]}>`)
  }
  return bad
}

describe('upgraded marker', () => {
  // `upgraded: true` in a registry entry (counted on the home page) must agree with the page using stepped <PyStep> cells.
  it('is set exactly on the pages that use <PyStep>', () => {
    const marked = new Set<string>()
    for (const [idx, text] of Object.entries(indexes)) {
      const dir = idx.replace('/index.ts', '')
      for (const block of text.split(/\n  \{/)) {
        const m = block.match(/import\('\.\/pages\/([A-Za-z0-9]+)'\)/)
        if (m && /^\s*upgraded: true/m.test(block)) marked.add(`${dir}/pages/${m[1]}.tsx`)
      }
    }
    const migrated = Object.entries(pages).filter(([, src]) => isMigrated(src)).map(([file]) => file)
    expect([...marked].sort()).toEqual(migrated.sort())
  })
})

describe('finished lessons', () => {
  const filled = Object.entries(pages).filter(([file]) => !outline.has(file))
  it('leaves no page in outline status', () => {
    expect([...outline]).toEqual([])
    expect(filled.length).toBe(Object.keys(pages).length)
  })
  for (const [file, src] of filled) {
    describe(file, () => {
      it('has no outline components, placeholders or open verification flags', () => {
        expect(src).not.toMatch(/<(Planned|Covers|Questions|UM|UEq)\b/)
        expect(src).not.toContain('outline-page')
        expect(src).not.toMatch(/\(verify\)|\bTODO\b|\bTBD\b|\bFIXME\b/)
        expect(src).not.toContain('—')
        expect(src).not.toMatch(/<InTheWild[^>]*\bdraft\b/)
      })
      it('opens with one refresher before the first section', () => {
        expect(count(src, /<Refresher\b/g)).toBe(1)
        expect(src.indexOf('<Refresher')).toBeLessThan(src.indexOf('<H3'))
      })
      it('has 3 to 5 sections, 1 or 2 derivations and 2 to 4 widgets', () => {
        const h3 = count(src, /<H3\b/g)
        expect(h3).toBeGreaterThanOrEqual(3)
        expect(h3).toBeLessThanOrEqual(5)
        const d = derivations(src)
        expect(d, 'derivations as <h4>Derivation: ...</h4> or <Algebra kind="derivation">').toBeGreaterThanOrEqual(1)
        expect(d).toBeLessThanOrEqual(2)
        const w = widgetUses(src)
        expect(w, 'widgets rendered from the widgets folder').toBeGreaterThanOrEqual(2)
        expect(w).toBeLessThanOrEqual(4)
      })
      it('has In the wild, 1 to 3 "How this goes wrong" boxes and runnable Python', () => {
        expect(count(src, /<InTheWild\b/g)).toBeGreaterThanOrEqual(1)
        const g = count(src, /<GoesWrong\b/g)
        expect(g).toBeGreaterThanOrEqual(1)
        expect(g).toBeLessThanOrEqual(3)
        expect(hasPython(src), '<Code lang="python"> or <PyStep>').toBe(true)
      })
      if (isMigrated(src))
        it('follows the intuition marks rules of migrated lessons', () => {
          expect(migratedProblems(src)).toEqual([])
        })
      it('ends with further reading, an optional paper guide, the takeaway and three checks', () => {
        expect(count(src, /<FurtherReading\b/g)).toBe(1)
        expect(count(src.split('<FurtherReading')[1] ?? '', /href:/g)).toBeLessThanOrEqual(3)
        const papers = count(src, /<ReadingPaper\b/g)
        expect(papers).toBeLessThanOrEqual(1)
        if (isAdv(file)) expect(papers, 'advanced lessons guide one paper').toBe(1)
        expect(src).toContain('label="Practical takeaway"')
        expect(count(src, /<Checks\b/g)).toBe(1)
        expect(count(src, /<Check\b/g)).toBe(3)
      })
    })
  }
})

describe('Go deeper callouts', () => {
  const targets = Object.entries(pages).flatMap(([file, src]) => [...src.matchAll(/<GoDeeper to="([^"]+)"/g)].map((m) => ({ file, to: m[1] })))
  it('appear only on core pages', () => {
    for (const { file } of targets) expect(isAdv(file), file).toBe(false)
  })
  it('number 18, and each points at an advanced lesson and one of its headings', () => {
    expect(targets).toHaveLength(18)
    for (const { file, to } of targets) {
      const [path, hash] = to.split('#')
      const e = findEntry(path)
      expect(e?.track, `${file} -> ${to}`).toBe('advanced')
      expect(e!.headings.map((h) => h.id), `${file} -> ${to}`).toContain(hash)
    }
  })
  it('reach every advanced lesson', () => {
    const reached = new Set(targets.map((t) => t.to.split('#')[0]))
    expect(reached.size).toBe(8)
  })
})

describe('migrated lesson rules', () => {
  const good = `<KeyIdea id="a" breaks={<p>x</p>}>1</KeyIdea><KeyIdea id="b">2</KeyIdea><KeyIdea id="c">3</KeyIdea>
    <p><Hi>aha</Hi></p><ExplainBack prompt="p">m</ExplainBack><PaperWrites paper="p" href="h" tex="x">d</PaperWrites>
    <Note label="Practical takeaway">t</Note><Note kind="question" label="Predict first">q</Note><CanSay><li>x</li></CanSay><Checks></Checks>`
  it('accepts a page that follows them', () => {
    expect(migratedProblems(good)).toEqual([])
  })
  it('flags missing marks, key notes and a CanSay after the checks', () => {
    expect(migratedProblems('<KeyIdea id="a">1</KeyIdea>').length).toBeGreaterThanOrEqual(6)
    expect(migratedProblems(good + '<Note kind="key">x</Note>')).toHaveLength(1)
    expect(migratedProblems(good.replace('<Note label="Practical takeaway">', '<Note label="Other">'))).toHaveLength(1)
    expect(migratedProblems(good.replace('<CanSay><li>x</li></CanSay><Checks></Checks>', '<Checks></Checks><CanSay><li>x</li></CanSay>'))).toEqual(['<CanSay> before <Checks>'])
  })
  it('treats a page with <PyStep as migrated', () => {
    expect(isMigrated('<PyStep')).toBe(true)
    expect(isMigrated('<Code lang="python"')).toBe(false)
  })
})
