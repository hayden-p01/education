import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { GLOSSARY, visibleTerms, type GlossaryTerm } from '../content/glossary'
import { findEntry } from '../content/registry'
import { useAdvancedMode } from './advancedMode'

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

function whereLabel(where: string): string {
  const e = findEntry(where.split('#')[0])
  if (!e) return where
  return e.number ? `${e.number} ${e.title}` : e.title
}

function Entry({ t }: { t: GlossaryTerm }) {
  return (
    <div className="gl-entry" id={t.id}>
      <dt>
        {t.term}
        {t.advanced && (
          <span className="adv-badge" title="Advanced track">
            Adv
          </span>
        )}
        {t.aka && t.aka.length > 0 && <span className="gl-aka"> also: {t.aka.join(', ')}</span>}
      </dt>
      <dd>
        {t.def}{' '}
        <Link className="gl-where" to={t.where}>
          {whereLabel(t.where)}
        </Link>
      </dd>
    </div>
  )
}

export function Glossary() {
  const [advancedMode, setAdvancedMode] = useAdvancedMode()
  const { hash } = useLocation()
  // The filter belongs to the hash it was typed under: following a term link (a new hash) clears it,
  // so the target term is never filtered out.
  const [filter, setFilter] = useState({ q: '', hash })
  const q = filter.hash === hash ? filter.q : ''
  const setQ = (v: string) => setFilter({ q: v, hash })
  useEffect(() => {
    const prev = document.title
    document.title = 'Glossary · Grids to Gradients'
    return () => {
      document.title = prev
    }
  }, [])
  const terms = visibleTerms(advancedMode)
  const hidden = GLOSSARY.length - terms.length
  const wantedHidden = !advancedMode && !!hash && GLOSSARY.some((t) => t.advanced && t.id === hash.slice(1))
  const shown = useMemo(() => {
    const k = norm(q.trim())
    return k ? terms.filter((t) => norm(`${t.term} ${(t.aka ?? []).join(' ')} ${t.def}`).includes(k)) : terms
  }, [terms, q])
  const groups = useMemo(() => {
    const m = new Map<string, GlossaryTerm[]>()
    for (const t of shown) {
      const c = /[a-z]/i.test(t.term[0]) ? t.term[0].toUpperCase() : '#'
      m.set(c, [...(m.get(c) ?? []), t])
    }
    return [...m.entries()]
  }, [shown])

  return (
    <div className="page">
      <article className="page-main glossary">
        <p className="eyebrow">Reference</p>
        <h1>Glossary</h1>
        <p className="lede">
          Every term the course defines, in one line, with a link to the section that explains it. Search here or with ⌘K.
        </p>
        {wantedHidden && (
          <div className="adv-banner" role="note">
            <p>This term belongs to the optional advanced track, which is hidden while advanced mode is off.</p>
            <button type="button" className="btn" onClick={() => setAdvancedMode(true)}>
              Turn on advanced mode
            </button>
          </div>
        )}
        <div className="gl-tools">
          <label htmlFor="gl-filter">Filter</label>
          <input id="gl-filter" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. null space" autoComplete="off" spellCheck={false} />
          <span className="gl-count">
            {shown.length} of {terms.length} terms
            {hidden > 0 && !advancedMode ? ` (${hidden} advanced terms hidden)` : ''}
          </span>
        </div>
        {groups.map(([letter, list]) => (
          <section key={letter} className="gl-group" aria-label={letter}>
            <h2 className="gl-letter">{letter}</h2>
            <dl>
              {list.map((t) => (
                <Entry key={t.id} t={t} />
              ))}
            </dl>
          </section>
        ))}
        {shown.length === 0 && <p className="gl-empty">No terms match “{q}”.</p>}
      </article>
    </div>
  )
}
