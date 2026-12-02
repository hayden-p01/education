import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAdvancedMode } from '../app/advancedMode'
import { findEntry } from '../content/registry'

export type GoDeeperProps = {
  /** Path of an advanced page, optionally with a #section hash. */
  to: string
  /** One short sentence on what the advanced section adds. */
  children: ReactNode
}

/** Callout that points from a core section to an advanced-track section. Renders nothing when advanced mode is off. */
export function GoDeeper({ to, children }: GoDeeperProps) {
  const [on] = useAdvancedMode()
  if (!on) return null
  const [path, hash = ''] = to.split('#')
  const entry = findEntry(path)
  if (!entry) return null
  const section = entry.headings.find((h) => h.id === hash)
  return (
    <aside className="note go-deeper" aria-label="Go deeper (advanced)">
      <span className="lab">Go deeper · Advanced {entry.number}</span>
      <p className="gd-target">
        <Link to={to}>
          {entry.title}
          {section ? `: ${section.text}` : ''}
        </Link>
      </p>
      <p>{children}</p>
    </aside>
  )
}
