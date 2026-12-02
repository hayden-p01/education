// Outline-phase components (Planned, Covers, Questions, UM, UEq) are deprecated: none may remain in a finished page.
import type { ReactNode } from 'react'

const PLANNED_LABEL = {
  widget: 'Planned widget',
  figure: 'Planned figure',
  code: 'Planned code',
  table: 'Planned table',
  derivation: 'Planned derivation',
  refresher: 'Planned refresher',
  example: 'Running example',
  wrong: 'How this goes wrong',
  reading: 'Further reading',
  paper: 'Reading the paper',
} as const

export type PlannedProps = {
  kind: keyof typeof PLANNED_LABEL
  title: string
  /** A short description of what the finished element shows. */
  children?: ReactNode
}

/** Placeholder card for an element the finished page will contain. */
export function Planned({ kind, title, children }: PlannedProps) {
  return (
    <aside className={`planned planned-${kind}`} aria-label={`${PLANNED_LABEL[kind]}: ${title}`}>
      <span className="planned-lab">{PLANNED_LABEL[kind]}</span>
      <strong className="planned-title">{title}</strong>
      {children != null && <div className="planned-body">{children}</div>}
    </aside>
  )
}

/** "This section will cover" bullets. Children are <li>. */
export function Covers({ children }: { children: ReactNode }) {
  return <ul className="covers">{children}</ul>
}

/** Check-yourself block for an outline page. Children are <li> questions, without answers. */
export function Questions({ children }: { children: ReactNode }) {
  return (
    <section className="questions" aria-label="Check yourself (planned)">
      <h4>Check yourself (planned)</h4>
      <ol>{children}</ol>
    </section>
  )
}

/** @deprecated Outline-phase Unicode equation. Replace with `<Math>` (KaTeX). */
export function UEq({ children }: { children: ReactNode }) {
  return (
    <div className="eq" role="math">
      {children}
    </div>
  )
}

/** @deprecated Outline-phase Unicode math. Replace with `<M>` (KaTeX). */
export function UM({ children }: { children: ReactNode }) {
  return <span className="m">{children}</span>
}
