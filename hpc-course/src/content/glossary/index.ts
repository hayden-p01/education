import { terms as c0002 } from './course-00-02'
import { terms as c0305 } from './course-03-05'
import { terms as c0609 } from './course-06-09'
import { terms as flash } from './flash'
import { terms as mmBeyond } from './matmul-beyond'
import { terms as mmKernels } from './matmul-kernels'
import { terms as ms0107 } from './mindset-01-07'
import { terms as ms0813 } from './mindset-08-13'
import type { GlossaryTerm } from './types'

export type { GlossaryTerm } from './types'

/** Every glossary term, sorted by display name. One file per writer, so parallel edits never collide. */
export const GLOSSARY: GlossaryTerm[] = [...c0002, ...c0305, ...c0609, ...ms0107, ...ms0813, ...mmKernels, ...mmBeyond, ...flash].sort((a, b) =>
  a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }),
)

export const glossaryById = new Map(GLOSSARY.map((t) => [t.id, t]))
