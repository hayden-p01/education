import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { intuitionById } from '../content/intuitions'
import { Math as MathBlock } from './Math'

/**
 * A named intuition. `id` must exist in src/content/intuitions (the name comes from there).
 * Renders the box with anchor `idea-<id>`, picked up by the margin mini-map and by skim mode.
 * `breaks` is the footer "Where the picture breaks".
 */
export function KeyIdea({ id, breaks, children }: { id: string; breaks?: ReactNode; children: ReactNode }) {
  const name = intuitionById.get(id)?.name ?? id
  return (
    <section className="keyidea" id={`idea-${id}`} data-key-idea={id} data-name={name} aria-label={`Key idea: ${name}`}>
      <p className="ki-lab">Key idea</p>
      <p className="ki-title">{name}</p>
      <div className="ki-body">{children}</div>
      {breaks != null && (
        <div className="ki-breaks">
          <p className="ki-breaks-lab">Where the picture breaks</p>
          <div className="ki-breaks-body">{breaks}</div>
        </div>
      )}
      <p className="ki-more">
        <Link to={`/intuitions#${id}`}>On the intuitions map</Link>
      </p>
    </section>
  )
}

/** Highlighter for a rare "aha" line. */
export function Hi({ children }: { children: ReactNode }) {
  return <mark className="hi">{children}</mark>
}

/** Inline colour-coded name in prose (plain text or code), same colour as the matching `\ca{}`..`\ce{}` symbol. Bold-ish so colour is not the only cue. */
export function Sym({ c, children }: { c: 'a' | 'b' | 'c' | 'd' | 'e'; children: ReactNode }) {
  return <span className={`sym sym-${c} sym-strong`}>{children}</span>
}

/**
 * "Show the algebra" fold for derivations and long side notes. Closed by default; opens when the URL hash
 * targets something inside it, and while printing.
 */
export function Algebra({ title, kind, children }: { title: string; kind?: 'derivation'; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const { hash } = useLocation()

  useEffect(() => {
    const d = ref.current
    if (!d || !hash) return
    let id = hash.slice(1)
    try {
      id = decodeURIComponent(id)
    } catch {
      /* keep raw */
    }
    const target = document.getElementById(id)
    if (target && d.contains(target)) d.open = true
  }, [hash])

  useEffect(() => {
    let reopen = false
    const before = () => {
      const d = ref.current
      if (d && !d.open) {
        d.open = true
        reopen = true
      }
    }
    const after = () => {
      if (reopen && ref.current) ref.current.open = false
      reopen = false
    }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [])

  return (
    <details className={kind === 'derivation' ? 'algebra is-derivation' : 'algebra'} ref={ref}>
      <summary>
        <span className="alg-lab">{kind === 'derivation' ? 'Derivation' : 'Show the algebra'}</span>
        <span className="sr-only">: </span>
        <span className="alg-title">{title}</span>
      </summary>
      <div className="alg-body">{children}</div>
    </details>
  )
}

/** "Explain it back": the reader writes two sentences, then reveals a model answer. Local state only. */
export function ExplainBack({ prompt, children }: { prompt: ReactNode; children: ReactNode }) {
  const uid = useId()
  const [shown, setShown] = useState(false)
  return (
    <aside className="xb" aria-label="Explain it back">
      <p className="xb-lab">Explain it back</p>
      <div className="xb-prompt">{prompt}</div>
      <label className="sr-only" htmlFor={`${uid}-t`}>
        Explain it in two sentences
      </label>
      <textarea id={`${uid}-t`} className="xb-text" rows={3} placeholder="Explain it in two sentences" spellCheck />
      <button type="button" className="btn xb-btn" aria-expanded={shown} aria-controls={`${uid}-a`} onClick={() => setShown((s) => !s)}>
        {shown ? 'Hide the model answer' : 'Show a model answer'}
      </button>
      {shown && (
        <div className="xb-answer" id={`${uid}-a`}>
          <p className="xb-lab">Model answer</p>
          {children}
        </div>
      )}
    </aside>
  )
}

/** "How a paper writes this": one real line of notation (TeX), its citation, and a symbol-by-symbol decoding. */
export function PaperWrites({ paper, href, tex, where, children }: { paper: string; href: string; tex: string; where?: string; children: ReactNode }) {
  return (
    <aside className="pw" aria-label="How a paper writes this">
      <p className="pw-lab">How a paper writes this</p>
      <MathBlock>{tex}</MathBlock>
      <p className="pw-cite">
        <a href={href} target="_blank" rel="noreferrer">
          {paper}
        </a>
        {where != null && <span className="pw-where">, {where}</span>}
      </p>
      <div className="pw-decode">{children}</div>
    </aside>
  )
}

/** "You can now say" list near the end of a lesson. Children are `<li>` items. */
export function CanSay({ children }: { children: ReactNode }) {
  return (
    <aside className="cansay" aria-label="You can now say">
      <p className="cs-lab">You can now say</p>
      <ul>{children}</ul>
    </aside>
  )
}
