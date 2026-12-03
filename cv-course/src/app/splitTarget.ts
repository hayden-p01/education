import { findEntry } from '../content/registry'

/** Pick the part that holds `hash` (a heading id of the old page), or part 1. */
export function splitTarget(parts: string[], hash: string): string {
  const id = decodeURIComponent(hash.replace(/^#/, ''))
  const holder = id ? parts.find((p) => findEntry(p)?.headings.some((h) => h.id === id)) : undefined
  return holder ?? parts[0]
}
