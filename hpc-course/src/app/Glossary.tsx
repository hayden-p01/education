import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { GLOSSARY, type GlossaryTerm } from '../content/glossary'
import { AREAS } from '../content/areas'
import { findEntry } from '../content/registry'

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

function whereLabel(where: string): string {
  const e = findEntry(where.split('#')[0])
  if (!e) return where
  const base = e.number ? `${e.number} ${e.title}` : e.title
  return e.group === 'course' ? base : `${AREAS[e.group].label}: ${base}`
}

function Entry({ t }: { t: GlossaryTerm }) {
  return (
    <div className="gl-entry" id={t.id}>
      <dt>
        {t.term}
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
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const k = norm(q.trim())
    return k ? GLOSSARY.filter((t) => norm(`${t.term} ${(t.aka ?? []).join(' ')} ${t.def}`).includes(k)) : GLOSSARY
  }, [q])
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
        <p className="lede">Every term the course defines, in one line, with a link to the section that explains it. Search here or with ⌘K.</p>
        <div className="gl-tools">
          <label htmlFor="gl-filter">Filter</label>
          <input id="gl-filter" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. coalescing" autoComplete="off" spellCheck={false} />
          <span className="gl-count">
            {shown.length} of {GLOSSARY.length} terms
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
