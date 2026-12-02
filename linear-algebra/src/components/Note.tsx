import type { ReactNode } from 'react'

export type NoteProps = {
  /** key = accent callout, warn = heat/magenta, mac = setup notes, question = the page's opening question. Default "key". */
  kind?: 'key' | 'warn' | 'mac' | 'question'
  label?: string
  children: ReactNode
}

const DEFAULT_LABEL = { key: 'Key idea', warn: 'Watch out', mac: 'Setting up', question: 'The question' } as const

export function Note({ kind = 'key', label, children }: NoteProps) {
  return (
    <div className={kind === 'key' ? 'note' : `note ${kind}`}>
      <span className="lab">{label ?? DEFAULT_LABEL[kind]}</span>
      {children}
    </div>
  )
}
