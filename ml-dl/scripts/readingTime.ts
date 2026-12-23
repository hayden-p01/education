// Reading-time estimate for a lesson page, computed at build time from the page source.
// The same file lives in every course; keep the copies identical.
//
// Rule (documented in the root AGENTS.md):
//   minutes = prose words / 200 + 2.5 per interactive widget + 1 per code block, rounded to the nearest minute.
// - Prose is every word the page shows as text: JSX text, plus string props of components (titles, captions,
//   "why" lines). Code blocks (<Code>) are not prose; they cost a flat minute each. A runnable step (<PyStep>, linear-algebra only)
//   is one code block too (1 minute); its JSX children, the "predict first" prompt, are prose. Inline math (<M>) counts as one
//   word and a display equation (<Math>) as ten. Inline SVG and the inside of widgets are not prose.
// - An interactive widget is any lesson component that renders the shared <Widget> frame or animation <Controls>, or
//   keeps state (useState, useSweep, useAnimation), found by following the page's imports. A static figure (a <Fig>, an inline
//   <svg>, or an imported non-interactive lesson component) adds only its caption, as prose. Figures are counted
//   and reported, but carry no time of their own.
// - The closed "Peek under the hood" fold of a Ms. Snowman lesson (<Peek>) is optional and is not counted.
// - src/track holds building blocks like src/components: their text counts as prose.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { parseAst } from 'rolldown/parseAst'
import type { Plugin } from 'vite'

export const RULE = { wordsPerMinute: 200, widgetMinutes: 2.5, codeBlockMinutes: 1, displayMathWords: 10 } as const

/** Lessons longer than this fail the reading-time test in every course. */
export const MAX_MINUTES = 35

export type PageEstimate = { words: number; widgets: number; codeBlocks: number; figures: number; minutes: number }

type Node = { type: string; [key: string]: unknown }

const isNode = (v: unknown): v is Node => !!v && typeof v === 'object' && typeof (v as Node).type === 'string'

/** Every child node of `n`, in source order. */
function children(n: Node): Node[] {
  const out: Node[] = []
  for (const [k, v] of Object.entries(n)) {
    if (k === 'type' || k === 'start' || k === 'end' || k === 'range' || k === 'loc') continue
    if (Array.isArray(v)) for (const x of v) if (isNode(x)) out.push(x)
    if (isNode(v)) out.push(v)
  }
  return out
}

const parseCache = new Map<string, Node>()
function parse(file: string): Node {
  let ast = parseCache.get(file)
  if (!ast) {
    ast = parseAst(readFileSync(file, 'utf8'), { lang: file.endsWith('x') ? 'tsx' : 'ts' }, file) as unknown as Node
    parseCache.set(file, ast)
  }
  return ast
}

function resolveModule(from: string, spec: string): string | undefined {
  if (!spec.startsWith('.')) return undefined
  const base = resolve(dirname(from), spec)
  for (const f of [base, `${base}.tsx`, `${base}.ts`, join(base, 'index.tsx'), join(base, 'index.ts')])
    if (existsSync(f) && !f.endsWith('/')) {
      try {
        readFileSync(f)
        return f
      } catch {
        /* a directory */
      }
    }
  return undefined
}

function jsxName(n: Node): string {
  const name = (n.openingElement as Node | undefined)?.name as Node | undefined
  if (!name) return ''
  if (name.type === 'JSXIdentifier') return name.name as string
  if (name.type === 'JSXMemberExpression') return `${jsxName({ type: 'x', openingElement: { type: 'o', name: name.object as Node } })}.${(name.property as Node).name as string}`
  return ''
}

/** Shared building blocks, as opposed to a lesson's own widgets and figures. */
const SHARED = /[\\/]src[\\/](components|track)[\\/]/

type Binding = { kind: 'local'; node: Node } | { kind: 'import'; file: string; name: string }

/** Top-level bindings of a module: local declarations and relative imports (named, default, and re-exports). */
const bindingCache = new Map<string, Map<string, Binding>>()
function bindings(file: string): Map<string, Binding> {
  const cached = bindingCache.get(file)
  if (cached) return cached
  const map = new Map<string, Binding>()
  bindingCache.set(file, map)
  const program = parse(file)
  const declare = (d: Node | undefined) => {
    if (!d) return
    if ((d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') && d.id) map.set((d.id as Node).name as string, { kind: 'local', node: d })
    if (d.type === 'VariableDeclaration')
      for (const v of d.declarations as Node[]) if ((v.id as Node).type === 'Identifier') map.set((v.id as Node).name as string, { kind: 'local', node: v })
  }
  for (const s of program.body as Node[]) {
    if (s.type === 'ImportDeclaration') {
      const target = resolveModule(file, (s.source as Node).value as string)
      if (!target) continue
      for (const sp of s.specifiers as Node[]) {
        const local = (sp.local as Node).name as string
        if (sp.type === 'ImportSpecifier') map.set(local, { kind: 'import', file: target, name: ((sp.imported as Node).name ?? (sp.imported as Node).value) as string })
        else if (sp.type === 'ImportDefaultSpecifier') map.set(local, { kind: 'import', file: target, name: 'default' })
      }
    } else if (s.type === 'ExportNamedDeclaration') {
      declare(s.declaration as Node | undefined)
      const from = s.source ? resolveModule(file, (s.source as Node).value as string) : undefined
      for (const sp of (s.specifiers as Node[]) ?? []) {
        const exported = ((sp.exported as Node).name ?? (sp.exported as Node).value) as string
        const local = ((sp.local as Node).name ?? (sp.local as Node).value) as string
        if (from) map.set(exported, { kind: 'import', file: from, name: local })
        else if (exported !== local) {
          const b = map.get(local)
          if (b) map.set(exported, b)
        }
      }
    } else if (s.type === 'ExportDefaultDeclaration') {
      const d = s.declaration as Node
      declare(d)
      map.set('default', { kind: 'local', node: d })
    } else declare(s)
  }
  return map
}

// A component is an interactive widget when it renders the <Widget> frame or animation <Controls>, or keeps state.
const WIDGET_MARKERS = new Set(['Widget', 'Controls'])
const STATE_HOOKS = new Set(['useState', 'useReducer', 'useSweep', 'useAnimation'])

/** Does `name` in `file` render the shared <Widget> frame, directly or through components it uses? */
const widgetCache = new Map<string, boolean>()
function rendersWidget(file: string, name: string, depth = 0): boolean {
  const key = `${file}#${name}`
  const hit = widgetCache.get(key)
  if (hit !== undefined) return hit
  widgetCache.set(key, false) // breaks cycles
  let result = false
  const b = bindings(file).get(name.split('.')[0])
  if (b && depth < 8) {
    // Shared UI components (src/components) are building blocks, not widgets: only their markers count.
    if (b.kind === 'import') result = SHARED.test(b.file) ? WIDGET_MARKERS.has(name) : rendersWidget(b.file, b.name, depth + 1)
    else {
      const stack = [b.node]
      while (stack.length && !result) {
        const n = stack.pop()!
        if (n.type === 'JSXElement') {
          const tag = jsxName(n)
          if (WIDGET_MARKERS.has(tag)) result = true
          else if (/^[A-Z]/.test(tag) && tag !== name) result = rendersWidget(file, tag, depth + 1)
        } else if (n.type === 'CallExpression' && (n.callee as Node).type === 'Identifier' && STATE_HOOKS.has((n.callee as Node).name as string)) result = true
        stack.push(...children(n))
      }
    }
  }
  widgetCache.set(key, result)
  return result
}

/** A component imported from a lesson file (not the shared src/components kit). */
function isContentComponent(file: string, tag: string): boolean {
  if (!/^[A-Z]/.test(tag)) return false
  const b = bindings(file).get(tag.split('.')[0])
  return !!b && b.kind === 'import' && !SHARED.test(b.file)
}

const countWords = (s: string): number => (s.match(/[A-Za-z0-9À-ɏ]+(?:['’.,-][A-Za-z0-9]+)*/g) ?? []).length

// Props that hold markup or identifiers, never prose.
const NON_PROSE_PROPS = new Set(['className', 'id', 'to', 'href', 'src', 'lang', 'file', 'key', 'style', 'd', 'viewBox', 'points', 'transform', 'fill', 'stroke', 'mode', 'variant', 'kind', 'size', 'tone', 'width', 'height', 'role', 'aria-hidden'])
const CODE_TAGS = new Set(['Code'])
const SKIPPED_TAGS = new Set(['Peek'])
// A runnable step counts as one code block, but its children (the predict prompt) are prose.
const STEP_TAGS = new Set(['PyStep'])
const FIGURE_TAGS = new Set(['Fig'])
const INLINE_MATH = new Set(['M'])
const DISPLAY_MATH = new Set(['Math'])

/** Estimate the reading time of one page file. */
export function estimatePage(file: string): PageEstimate {
  const program = parse(file)
  let words = 0
  let widgets = 0
  let codeBlocks = 0
  let figures = 0
  let inFigure = 0
  // Identifiers rendered inside <Code>: module-level snippet constants that are code, not prose.
  const codeIdents = new Set<string>()
  const findCodeIdents = (n: Node, inCode: boolean) => {
    if (n.type === 'JSXElement' && CODE_TAGS.has(jsxName(n))) inCode = true
    if (inCode && n.type === 'Identifier') codeIdents.add(n.name as string)
    for (const c of children(n)) findCodeIdents(c, inCode)
  }
  findCodeIdents(program, false)

  const visit = (n: Node, inJsx: boolean): void => {
    switch (n.type) {
      case 'ImportDeclaration':
      case 'TSTypeAliasDeclaration':
      case 'TSInterfaceDeclaration':
      case 'TaggedTemplateExpression': // String.raw`...`: TeX or code
        return
      case 'VariableDeclarator':
        if ((n.id as Node).type === 'Identifier' && codeIdents.has((n.id as Node).name as string)) return
        break
      case 'JSXText':
        words += countWords(n.value as string)
        return
      case 'Literal':
        if (inJsx && typeof n.value === 'string' && /\s/.test(n.value.trim()) && /[a-z]/i.test(n.value)) words += countWords(n.value)
        return
      case 'TemplateLiteral':
        if (inJsx) for (const q of n.quasis as Node[]) {
          const s = ((q.value as { cooked?: string }).cooked ?? '') as string
          if (!s.includes('\n')) words += countWords(s)
        }
        for (const e of n.expressions as Node[]) visit(e, inJsx)
        return
      case 'JSXAttribute': {
        const name = (n.name as Node).name as string
        if (NON_PROSE_PROPS.has(name) || name.startsWith('on') || name.startsWith('data-') || name.startsWith('aria-')) return
        if (n.value) visit(n.value as Node, true)
        return
      }
      case 'JSXElement': {
        const tag = jsxName(n)
        if (SKIPPED_TAGS.has(tag)) return
        if (CODE_TAGS.has(tag)) {
          codeBlocks++
          return
        }
        if (STEP_TAGS.has(tag)) {
          codeBlocks++
          for (const c of n.children as Node[]) visit(c, true)
          return
        }
        if (INLINE_MATH.has(tag)) {
          words += 1
          return
        }
        if (DISPLAY_MATH.has(tag)) {
          words += RULE.displayMathWords
          return
        }
        if (WIDGET_MARKERS.has(tag) || (/^[A-Z]/.test(tag) && rendersWidget(file, tag))) {
          widgets++
          return
        }
        if (FIGURE_TAGS.has(tag)) {
          // A framed figure: its caption is prose; it costs a figure unless it frames a widget.
          const before = widgets
          inFigure++
          for (const a of (n.openingElement as Node).attributes as Node[]) visit(a, true)
          for (const c of n.children as Node[]) visit(c, true)
          inFigure--
          if (widgets === before && !inFigure) figures++
          return
        }
        if (/^[a-z]/.test(tag) && ['svg', 'canvas', 'style', 'script'].includes(tag)) {
          if (tag === 'svg' && !inFigure) figures++
          return
        }
        if (isContentComponent(file, tag)) {
          // An imported, non-interactive lesson component is a static figure; its labels are not prose.
          if (!inFigure) figures++
          return
        }
        // Intrinsic elements: only their children are prose. Components: string props are prose too.
        const open = n.openingElement as Node
        if (/^[A-Z]/.test(tag)) for (const a of open.attributes as Node[]) visit(a, true)
        for (const c of n.children as Node[]) visit(c, true)
        return
      }
    }
    for (const c of children(n)) visit(c, inJsx || n.type === 'JSXFragment' || n.type === 'JSXExpressionContainer')
  }
  visit(program, false)

  const minutes = words / RULE.wordsPerMinute + widgets * RULE.widgetMinutes + codeBlocks * RULE.codeBlockMinutes
  return { words, widgets, codeBlocks, figures, minutes: Math.max(1, Math.round(minutes)) }
}

/**
 * Route path -> page file, read from the route tables `src/content/<area>/index.ts`: every object literal with a
 * string `path` and a `Component` that lazy-imports `./pages/<File>`.
 */
export function routePages(root: string): Map<string, string> {
  const content = join(root, 'src/content')
  const out = new Map<string, string>()
  for (const d of readdirSync(content, { withFileTypes: true })) {
    if (!d.isDirectory()) continue
    const table = join(content, d.name, 'index.ts')
    if (!existsSync(table)) continue
    const stack: Node[] = [parse(table)]
    while (stack.length) {
      const n = stack.pop()!
      if (n.type === 'ObjectExpression') {
        let path: string | undefined
        let page: string | undefined
        for (const p of n.properties as Node[]) {
          const key = ((p.key as Node | undefined)?.name ?? (p.key as Node | undefined)?.value) as string | undefined
          if (key === 'path' && (p.value as Node).type === 'Literal') path = (p.value as Node).value as string
          if (key === 'Component') {
            const inner: Node[] = [p.value as Node]
            while (inner.length && !page) {
              const m = inner.pop()!
              if (m.type === 'ImportExpression' && (m.source as Node).type === 'Literal') page = resolveModule(table, (m.source as Node).value as string)
              inner.push(...children(m))
            }
          }
        }
        if (path && page) out.set(path, page)
      }
      stack.push(...children(n))
    }
  }
  return out
}

/** Route path -> estimate, for every lesson page of the course at `root`. */
export function readingTimes(root: string): Record<string, PageEstimate> {
  const out: Record<string, PageEstimate> = {}
  for (const [path, file] of routePages(root)) out[path] = estimatePage(file)
  return out
}

const VIRTUAL = 'virtual:reading-times'

/** Vite plugin: `import minutes from 'virtual:reading-times'` gives `Record<routePath, minutes>`, computed at build time. */
export function readingTimePlugin(): Plugin {
  let root = process.cwd()
  return {
    name: 'reading-times',
    configResolved(config) {
      root = config.root
    },
    resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : undefined),
    load(id) {
      if (id !== `\0${VIRTUAL}`) return undefined
      parseCache.clear()
      bindingCache.clear()
      widgetCache.clear()
      const minutes: Record<string, number> = {}
      for (const [path, file] of routePages(root)) {
        minutes[path] = estimatePage(file).minutes
        this.addWatchFile(file)
      }
      return `export default ${JSON.stringify(minutes)}`
    },
  }
}

// `node scripts/readingTime.ts` prints a table of every lesson.
if (import.meta.url === `file://${process.argv[1]}`) {
  const rows = Object.entries(readingTimes(process.cwd()))
  for (const [path, e] of rows) console.log(`${String(e.minutes).padStart(3)} min  ${String(e.words).padStart(5)} w  ${e.widgets} wid  ${e.codeBlocks} code  ${e.figures} fig  ${path}`)
}
