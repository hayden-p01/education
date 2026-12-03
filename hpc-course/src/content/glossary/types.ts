export type GlossaryTerm = {
  /** kebab-case, unique across the whole glossary; used as /glossary#id */
  id: string
  /** display name, e.g. "Arithmetic intensity" */
  term: string
  /** other names a learner might search for */
  aka?: string[]
  /** one or two plain sentences, no TeX, no markup */
  def: string
  /** where the term is explained: a route path, optionally with #h3-id */
  where: string
}
