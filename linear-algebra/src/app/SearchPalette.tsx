import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { INTUITIONS } from '../content/intuitions'
import { visibleTerms } from '../content/glossary'
import { visibleEntries } from '../content/registry'
import { useAdvancedMode } from './advancedMode'
import { buildIndex, search, type SearchItem } from './searchIndex'

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  return open ? <PaletteBody onClose={onClose} /> : null
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const [advancedMode] = useAdvancedMode()
  const index = useMemo(() => buildIndex(visibleEntries(advancedMode), visibleTerms(advancedMode), INTUITIONS), [advancedMode])
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const navigate = useNavigate()

  const results: SearchItem[] = useMemo(() => (q.trim() ? search(index, q, 14) : index.filter((i) => i.kind === 'page').slice(0, 14)), [index, q])

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const go = (item: SearchItem | undefined) => {
    if (!item) return
    onClose()
    navigate({ pathname: item.path, hash: item.hash ? '#' + item.hash : '' })
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(results[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'Tab') {
      e.preventDefault() // keep focus in the input
    }
  }

  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search the course" onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <div className="palette-input">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setActive(0)
            }}
            placeholder="Search lessons, sections, terms and ideas"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[active] ? `pal-${active}` : undefined}
            aria-label="Search"
            spellCheck={false}
            autoComplete="off"
          />
          <kbd>esc</kbd>
        </div>
        <ul id="palette-list" className="palette-list" role="listbox" ref={listRef}>
          {results.map((r, i) => (
            <li
              key={r.path + (r.hash ?? '')}
              id={`pal-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'on' : undefined}
              onMouseMove={() => active !== i && setActive(i)}
              onClick={() => go(r)}
            >
              <span className={r.kind === 'page' ? 'kind is-page' : r.kind === 'term' || r.kind === 'idea' ? 'kind is-term' : 'kind'}>{r.kind === 'page' ? 'Page' : r.kind === 'term' ? 'Term' : r.kind === 'idea' ? 'Idea' : '#'}</span>
              <span className="pl-main">
                {r.title}
                {r.advanced && <span className="adv-badge" title="Advanced track">Advanced</span>}
              </span>
              <span className="sub">{r.subtitle}</span>
            </li>
          ))}
          {results.length === 0 && <li className="empty">No matches for “{q}”.</li>}
        </ul>
        <div className="palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>
  )
}
