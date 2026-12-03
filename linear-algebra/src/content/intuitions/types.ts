import type { ReactElement } from 'react'

/** A named mental model. One `<KeyIdea id>` on the lesson page `lesson` explains it; this entry feeds the Intuitions page and ⌘K. */
export type Intuition = {
  /** kebab-case, unique across the course; the anchor on the page is `idea-<id>`. */
  id: string
  /** Shown as the title of the box and the card. */
  name: string
  /** Route of the lesson that explains it, e.g. "/course/01-vectors-and-spaces". */
  lesson: string
  /** One or two plain sentences. No markup, no TeX. */
  summary: string
  /** Ids of intuitions this one builds on (same or earlier lesson). */
  builds?: string[]
  /** Small SVG thumbnail, viewBox about 160x100, role="img" and aria-label, tokens and .sym-* classes only. */
  Picture?: () => ReactElement
}
