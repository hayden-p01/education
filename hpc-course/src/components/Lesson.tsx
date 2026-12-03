import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { glossaryById } from '../content/glossary'

/** Two or three lines at the top of a lesson that recall what it needs, with links. */
export function Refresher({ children }: { children: ReactNode }) {
  return (
    <aside className="lx lx-refresh" aria-label="Refresher">
      <span className="lx-lab">Refresher</span>
      {children}
    </aside>
  )
}

/** A real application of the idea, in CS, AI or industry. Every claim must be verified. */
export function InTheWild({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="lx lx-wild" aria-label={`In the wild: ${title}`}>
      <span className="lx-lab">In the wild</span>
      <b className="lx-title">{title}</b>
      {children}
    </aside>
  )
}

/** The practical takeaway: what this changes about how you build or choose systems. */
export function InPractice({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="lx lx-practice" aria-label={title ? `In practice: ${title}` : 'In practice'}>
      <span className="lx-lab">In practice</span>
      {title && <b className="lx-title">{title}</b>}
      {children}
    </aside>
  )
}

/** A common mistake: what you see, why it happens, and the fix. */
export function GoesWrong({ title, symptom, cause, fix, children }: { title: string; symptom: ReactNode; cause: ReactNode; fix: ReactNode; children?: ReactNode }) {
  return (
    <aside className="lx lx-wrong" aria-label={`How this goes wrong: ${title}`}>
      <span className="lx-lab">How this goes wrong</span>
      <b className="lx-title">{title}</b>
      <dl className="lx-dl">
        <dt>Symptom</dt>
        <dd>{symptom}</dd>
        <dt>Cause</dt>
        <dd>{cause}</dd>
        <dt>Fix</dt>
        <dd>{fix}</dd>
      </dl>
      {children}
    </aside>
  )
}

export type ReadingItem = { title: string; href: string; why: ReactNode }

/** At most three curated links, each with one line on why it is worth the time. */
export function FurtherReading({ items }: { items: ReadingItem[] }) {
  return (
    <div className="lx lx-reading">
      <h4>Further reading</h4>
      <ul>
        {items.map((it) => (
          <li key={it.href}>
            <a href={it.href} target="_blank" rel="noreferrer">
              {it.title}
            </a>
            <span className="lx-why"> {it.why}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export type ReadingPaperProps = {
  /** Short paper title, e.g. "Roofline (Williams et al., CACM 2009)" */
  paper: string
  href: string
  /** Sections worth reading, in order, with one line each. */
  read: ReactNode[]
  /** Sections to skip on a first pass, with one line on why. */
  skip: ReactNode[]
  /** Paper symbol, lesson symbol, meaning. Symbols are plain text or <code> nodes. */
  notation: [ReactNode, ReactNode, ReactNode][]
  /** The one figure or equation that matters, and what to look for. */
  keyFigure: ReactNode
  /** What the paper claims, and the evidence that backs it. */
  claims: [ReactNode, ReactNode][]
}

/** Guided reading of the lesson's key paper. */
export function ReadingPaper({ paper, href, read, skip, notation, keyFigure, claims }: ReadingPaperProps) {
  return (
    <section className="lx lx-paper" aria-label={`Reading the paper: ${paper}`}>
      <span className="lx-lab">Reading the paper</span>
      <b className="lx-title">
        <a href={href} target="_blank" rel="noreferrer">
          {paper}
        </a>
      </b>
      <div className="lx-paper-grid">
        <div>
          <h5>Read</h5>
          <ul>
            {read.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
        <div>
          <h5>Skip on a first pass</h5>
          <ul>
            {skip.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      </div>
      <h5>Notation map</h5>
      <div className="lx-scroll">
        <table className="tbl lx-notation">
          <thead>
            <tr>
              <th>Paper</th>
              <th>This lesson</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            {notation.map(([p, l, m], i) => (
              <tr key={i}>
                <td>{p}</td>
                <td>{l}</td>
                <td>{m}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h5>The one figure that matters</h5>
      <div className="lx-key">{keyFigure}</div>
      <h5>Claims and evidence</h5>
      <ul className="lx-claims">
        {claims.map(([c, e], i) => (
          <li key={i}>
            <span className="lx-claim">Claim: {c}</span>
            <span className="lx-evidence">Evidence: {e}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Link a term's first use in a lesson to its glossary entry. */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const t = glossaryById.get(id)
  return (
    <Link className="term" to={`/glossary#${id}`} title={t?.def}>
      {children ?? t?.term ?? id}
    </Link>
  )
}
