import type { ReactNode } from 'react'

/** Scrollable table frame. Children are <thead>/<tbody>. Add className="num" on numeric <td>s. */
export function Table({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="tbl" role={label ? 'region' : undefined} aria-label={label} tabIndex={label ? 0 : undefined}>
      <table>{children}</table>
    </div>
  )
}
