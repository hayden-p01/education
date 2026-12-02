export type GlossaryTerm = {
  /** kebab-case, unique across the whole glossary; used as /glossary#id */
  id: string
  /** display name, e.g. "Nyquist frequency" */
  term: string
  /** other names a learner might search for */
  aka?: string[]
  /** one or two plain sentences, no TeX, no markup */
  def: string
  /** where the term is defined: a route path, optionally with #h3-id */
  where: string
  /** set by index.ts for terms from advanced lessons (adv1, adv2) */
  advanced?: boolean
}
