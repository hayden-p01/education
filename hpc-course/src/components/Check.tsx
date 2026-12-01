import type { ReactNode } from 'react'

/** One expandable question. Wrap several in <Checks>. Put the answer in <p> tags. */
export function Check({ q, children }: { q: ReactNode; children: ReactNode }) {
  return (
    <details>
      <summary>{q}</summary>
      <div className="ans">{children}</div>
    </details>
  )
}

export function Checks({ title = 'Check yourself', children }: { title?: string; children: ReactNode }) {
  return (
    <div className="check">
      <h4>{title}</h4>
      {children}
    </div>
  )
}
