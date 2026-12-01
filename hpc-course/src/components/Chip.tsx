import type { ReactNode } from 'react'

export function Chip({ flynn, children }: { flynn?: boolean; children: ReactNode }) {
  return <span className={flynn ? 'chip flynn' : 'chip'}>{children}</span>
}
