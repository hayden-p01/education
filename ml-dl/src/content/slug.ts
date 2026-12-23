import type { Heading } from '../track/types'

/** Turns heading text into a URL-safe id. `H3` uses the same function when no `id` is given. */
export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  )
}

/** Build a `headings` array from plain heading texts, or from explicit `[id, text]` pairs. */
export function heads(...items: (string | [string, string])[]): Heading[] {
  return items.map((it) => (typeof it === 'string' ? { id: slugify(it), text: it } : { id: it[0], text: it[1] }))
}
