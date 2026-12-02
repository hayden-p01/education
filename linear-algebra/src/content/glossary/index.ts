import { terms as a1 } from './advanced/a1'
import { terms as a2 } from './advanced/a2'
import { terms as a3 } from './advanced/a3'
import { terms as a4 } from './advanced/a4'
import { terms as a5 } from './advanced/a5'
import { terms as a6 } from './advanced/a6'
import { terms as a7 } from './advanced/a7'
import { terms as a8 } from './advanced/a8'
import { terms as d1 } from './lessons/d1'
import { terms as d2 } from './lessons/d2'
import { terms as d3 } from './lessons/d3'
import { terms as m00 } from './lessons/m00'
import { terms as m01 } from './lessons/m01'
import { terms as m02 } from './lessons/m02'
import { terms as m02t } from './lessons/m02t'
import { terms as m03 } from './lessons/m03'
import { terms as m04 } from './lessons/m04'
import { terms as m05a } from './lessons/m05a'
import { terms as m05b } from './lessons/m05b'
import { terms as m06 } from './lessons/m06'
import { terms as m07 } from './lessons/m07'
import { terms as m08 } from './lessons/m08'
import { terms as m09 } from './lessons/m09'
import { terms as m10a } from './lessons/m10a'
import { terms as m10b } from './lessons/m10b'
import { terms as m11 } from './lessons/m11'
import { terms as m12a } from './lessons/m12a'
import { terms as m12b } from './lessons/m12b'
import { terms as m13 } from './lessons/m13'
import { terms as m14 } from './lessons/m14'
import { terms as m15a } from './lessons/m15a'
import { terms as m15b } from './lessons/m15b'
import { terms as m16a } from './lessons/m16a'
import { terms as m16b } from './lessons/m16b'
import { terms as m17 } from './lessons/m17'
import type { GlossaryTerm } from './types'

export type { GlossaryTerm } from './types'

// One file per lesson: lessons/<code>.ts (core lessons and deep dives) and advanced/<code>.ts (advanced track).
const core: GlossaryTerm[] = [...d1, ...d2, ...d3, ...m00, ...m01, ...m02, ...m02t, ...m03, ...m04, ...m05a, ...m05b, ...m06, ...m07, ...m08, ...m09, ...m10a, ...m10b, ...m11, ...m12a, ...m12b, ...m13, ...m14, ...m15a, ...m15b, ...m16a, ...m16b, ...m17]
const advanced: GlossaryTerm[] = [...a1, ...a2, ...a3, ...a4, ...a5, ...a6, ...a7, ...a8].map((t) => ({ ...t, advanced: true }))

/** Every glossary term, sorted by display name. */
export const GLOSSARY: GlossaryTerm[] = [...core, ...advanced].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }))

export const glossaryById = new Map(GLOSSARY.map((t) => [t.id, t]))

/** Terms shown for the current mode: advanced terms only when advanced mode is on. */
export const visibleTerms = (advancedMode: boolean): GlossaryTerm[] => (advancedMode ? GLOSSARY : GLOSSARY.filter((t) => !t.advanced))
