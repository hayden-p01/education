import { terms as core } from './core'
import { terms as a02a } from './advanced/a02a'
import { terms as a04a } from './advanced/a04a'
import { terms as a04b } from './advanced/a04b'
import { terms as a07a } from './advanced/a07a'
import { terms as a07b } from './advanced/a07b'
import { terms as a08a } from './advanced/a08a'
import { terms as a10a } from './advanced/a10a'
import { terms as a10b } from './advanced/a10b'
import { terms as a10c } from './advanced/a10c'
import { terms as a10d } from './advanced/a10d'
import { terms as a10e } from './advanced/a10e'
import type { GlossaryTerm } from './types'

export type { GlossaryTerm } from './types'

const advanced: GlossaryTerm[] = [...a02a, ...a04a, ...a04b, ...a07a, ...a07b, ...a08a, ...a10a, ...a10b, ...a10c, ...a10d, ...a10e].map((t) => ({ ...t, advanced: true }))

/** Every glossary term, sorted by display name. */
export const GLOSSARY: GlossaryTerm[] = [...core, ...advanced].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }))

export const glossaryById = new Map(GLOSSARY.map((t) => [t.id, t]))

/** Terms shown for the current mode: advanced terms only when advanced mode is on. */
export const visibleTerms = (advancedMode: boolean) => (advancedMode ? GLOSSARY : GLOSSARY.filter((t) => !t.advanced))
