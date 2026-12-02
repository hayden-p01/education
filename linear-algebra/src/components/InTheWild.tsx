import type { ReactNode } from 'react'

export type InTheWildProps = {
  /** Headline of the application, e.g. "PageRank is an eigenvector". */
  title: ReactNode
  /** Where it shows up: "Search", "Vision", "LLMs", "Robotics", "Graphics"... */
  field?: string
  /** Eyebrow text. Default "In the wild". */
  label?: string
  /** Skeleton phase: dashed frame and a "Draft" badge. */
  draft?: boolean
  /** Prose, and optionally a small <Fig> or <Widget>. */
  children: ReactNode
}

/** Callout that shows where an idea from the page runs in real CS and AI systems. */
export function InTheWild({ title, field, label = 'In the wild', draft, children }: InTheWildProps) {
  return (
    <aside className={draft ? 'wild is-draft' : 'wild'} aria-label={`${label}: ${typeof title === 'string' ? title : ''}`.replace(/: $/, '')}>
      <div className="wild-head">
        <svg className="wild-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M2.8 10h14.4M10 2.8c2.2 2 3.2 4.4 3.2 7.2s-1 5.2-3.2 7.2M10 2.8C7.8 4.8 6.8 7.2 6.8 10s1 5.2 3.2 7.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="wild-lab">{label}</span>
        {field && <span className="wild-field">{field}</span>}
        {draft && <span className="wild-draft">Draft</span>}
      </div>
      <strong className="wild-title">{title}</strong>
      <div className="wild-body">{children}</div>
    </aside>
  )
}
