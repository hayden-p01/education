// Building blocks of a Ms. Snowman lesson.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { findWord, type Word } from './mlTerms'

/** The main analogy. `breaks` is required: simple must not mean false. */
export function Analogy({ children, breaks, breaksId = 'where-the-analogy-breaks' }: { children: ReactNode; breaks: ReactNode; breaksId?: string }) {
  return (
    <div className="analogy">
      <div className="analogy-main">{children}</div>
      <div className="analogy-breaks">
        <h3 id={breaksId} className="h3">
          Where the analogy breaks
        </h3>
        {breaks}
      </div>
    </div>
  )
}

/** A new word with its plain definition. Give `id` for a word of the shared list, or `word` for a course's own. */
export function NewWord({ id, word }: { id?: string; word?: Pick<Word, 'id' | 'term' | 'aka' | 'def'> }) {
  const w = word ?? findWord(id ?? '')
  if (!w) throw new Error(`NewWord: unknown word "${id}"`)
  return (
    <p className="new-word">
      <span className="new-word-k">New word</span>
      <Link to={{ pathname: '/glossary', hash: w.id }}>{w.term}</Link>
      {w.aka ? ` (engineers say “${w.aka}”)` : ''}: {w.def}.
    </p>
  )
}

/** "Trust it for / Be careful when". */
export function Trust({ can, careful }: { can: string[]; careful: string[] }) {
  return (
    <div className="trust">
      <div className="trust-can">
        <h4>Trust it for</h4>
        <ul>
          {can.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <div className="trust-careful">
        <h4>Be careful when</h4>
        <ul>
          {careful.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** One prompt to retell the idea, with a model answer behind a click. */
export function TellAFriend({ prompt, answer }: { prompt: string; answer: string }) {
  return (
    <div className="tell">
      <p className="tell-q">{prompt}</p>
      <details>
        <summary>Show one way to say it</summary>
        <p>{answer}</p>
      </details>
    </div>
  )
}

/** Closed, optional fold for a little formula or code. The reading-time estimate skips it. */
export function Peek({ children }: { children: ReactNode }) {
  return (
    <details className="peek">
      <summary>Peek under the hood (optional)</summary>
      <div className="peek-body">{children}</div>
    </details>
  )
}

/** A fact that can go stale, with the date it was checked. */
export function DatedBox({ date, children }: { date: string; children: ReactNode }) {
  return (
    <aside className="dated">
      <p className="dated-k">Fact checked {date}</p>
      {children}
    </aside>
  )
}
