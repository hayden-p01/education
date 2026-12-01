import type { ReactNode } from 'react'

export function WalkRoot({ children }: { children: ReactNode }) {
  return <ol className="walk">{children}</ol>
}
export function WalkStep({ children }: { children: ReactNode }) {
  return (
    <li>
      <span>{children}</span>
    </li>
  )
}
