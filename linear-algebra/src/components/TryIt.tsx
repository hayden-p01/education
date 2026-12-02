import type { ReactNode } from 'react'

/** "Try it" box. Children are the <li> items of an ordered list. */
export function TryIt({ label = 'Try it', children }: { label?: string; children: ReactNode }) {
  return (
    <div className="tryit">
      <span className="lab">{label}</span>
      <ol>{children}</ol>
    </div>
  )
}
