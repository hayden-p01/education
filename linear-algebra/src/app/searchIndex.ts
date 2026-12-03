import { AREAS } from '../content/areas'
import type { GlossaryTerm } from '../content/glossary'
import type { Intuition } from '../content/intuitions/types'
import type { RouteEntry } from '../content/types'

export type SearchItem = {
  kind: 'page' | 'heading' | 'term' | 'idea'
  /** text shown as the main line */
  title: string
  /** secondary line: group and number, or the page a heading belongs to */
  subtitle: string
  path: string
  hash?: string
  haystack: string
  /** page or heading of an advanced-track page */
  advanced?: boolean
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

export function buildIndex(entries: RouteEntry[], terms: GlossaryTerm[] = [], ideas: Intuition[] = []): SearchItem[] {
  const items: SearchItem[] = []
  for (const e of entries) {
    const label = e.number ? `${e.number} ${e.title}` : e.title
    items.push({
      kind: 'page',
      title: e.title,
      subtitle: `${AREAS[e.group].label}${e.number ? ' · ' + e.number : ''}`,
      path: e.path,
      haystack: norm(`${label} ${e.short ?? ''} ${(e.chips ?? []).join(' ')}`),
      ...(e.track === 'advanced' ? { advanced: true } : {}),
    })
    for (const h of e.headings) {
      items.push({
        kind: 'heading',
        title: h.text,
        subtitle: label,
        path: e.path,
        hash: h.id,
        haystack: norm(h.text),
        ...(e.track === 'advanced' ? { advanced: true } : {}),
      })
    }
  }
  for (const t of terms) {
    items.push({
      kind: 'term',
      title: t.term,
      subtitle: 'Glossary',
      path: '/glossary',
      hash: t.id,
      haystack: norm(`${t.term} ${(t.aka ?? []).join(' ')}`),
      ...(t.advanced ? { advanced: true } : {}),
    })
  }
  for (const x of ideas) {
    items.push({ kind: 'idea', title: x.name, subtitle: 'Intuition', path: '/intuitions', hash: x.id, haystack: norm(`${x.name} ${x.summary}`) })
  }
  return items
}

function scoreItem(item: SearchItem, tokens: string[]): number {
  let total = 0
  for (const tok of tokens) {
    const i = item.haystack.indexOf(tok)
    if (i < 0) return -1
    let s = 10
    if (i === 0) s += 30
    else if (/[^a-z0-9]/.test(item.haystack[i - 1])) s += 18
    total += s
  }
  if (item.kind === 'page') total += 12
  return total - Math.min(item.haystack.length / 40, 5)
}

/** All-tokens-must-match search. Pages rank above headings; prefix and word-start matches rank higher. */
export function search(index: SearchItem[], query: string, limit = 12): SearchItem[] {
  const tokens = norm(query).split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []
  return index
    .map((item, i) => ({ item, s: scoreItem(item, tokens), i }))
    .filter((r) => r.s >= 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map((r) => r.item)
}
