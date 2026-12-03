import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Shown } from './Shown'
import './py.css'
import { stepAnchor, stepIndex, type Notebook } from './notebook'
import { PHASE_TEXT, LOAD_SIZE_MB } from './runtime'
import { resetStep, runStep, setCode } from './runner'
import { dotState } from './stepStatus'
import { useNotebookState, useRuntimeStatus, useStepState } from './store'

hljs.registerLanguage('python', python)

export type PyStepProps = {
  nb: Notebook
  /** Step id within the notebook. */
  id: string
  /** Optional "Predict first" prompt shown above the code. */
  children?: ReactNode
}

export function PyStep({ nb, id, children }: PyStepProps) {
  const k = stepIndex(nb, id)
  const def = nb.steps[k]
  const st = useStepState(nb, id)
  const all = useNotebookState(nb)
  const rt = useRuntimeStatus()
  const [editing, setEditing] = useState(false)
  const [copyLabel, setCopyLabel] = useState('Copy')

  const html = useMemo(() => {
    try {
      return hljs.highlight(st.code, { language: 'python', ignoreIllegals: true }).value
    } catch {
      return null
    }
  }, [st.code])

  const busy = all.busy
  const run = () => void runStep(nb, id)
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault()
      if (!busy) run()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setEditing(false)
    }
  }
  const copy = () => {
    const done = (m: string) => {
      setCopyLabel(m)
      window.setTimeout(() => setCopyLabel('Copy'), 1500)
    }
    try {
      navigator.clipboard.writeText(st.code).then(() => done('Copied'), () => done('Copy failed'))
    } catch {
      done('Copy failed')
    }
  }
  const loading = st.running && rt.phase !== 'ready' && rt.phase !== 'idle'
  const rows = Math.max(3, st.code.split('\n').length + 1)

  return (
    <section className={`py-step${def.bug ? ' py-bug' : ''}`} id={stepAnchor(nb, id)} aria-label={`${nb.title}, step ${k + 1} of ${nb.steps.length}: ${def.title}`}>
      <div className="py-strip-head">
        <div className="py-strip-text">
          <span className="py-nbtitle">{nb.title}</span>
          <span className="py-stepof">
            Step {k + 1} of {nb.steps.length}: {def.title}
          </span>
        </div>
        <ol className="py-dots" aria-label="Steps">
          {nb.steps.map((s, i) => {
            const state = dotState(nb, all.steps, i)
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className={`py-dot ${state}${i === k ? ' current' : ''}`}
                  aria-current={i === k ? 'step' : undefined}
                  title={`Step ${i + 1}: ${s.title}${state === 'done' ? ' (run)' : ''}`}
                  aria-label={`Step ${i + 1}: ${s.title}${state === 'done' ? ', run' : ''}`}
                  onClick={() => document.getElementById(stepAnchor(nb, s.id))?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                />
              </li>
            )
          })}
        </ol>
      </div>
      {def.bug && (
        <div className="py-banner" role="note">
          <strong>This cell has a bug:</strong> run it, read the error, fix it.
        </div>
      )}
      {children && <div className="py-predict"><span className="py-predict-label">Predict first</span>{children}</div>}
      <div className="py-codebox">
        {editing ? (
          <textarea className="py-edit" value={st.code} rows={rows} spellCheck={false} aria-label="Python code" onChange={(e) => setCode(nb, id, e.target.value)} onKeyDown={onKey} autoFocus />
        ) : (
          <pre className="py-code">{html != null ? <code className="hljs language-python" dangerouslySetInnerHTML={{ __html: html }} /> : <code>{st.code}</code>}</pre>
        )}
      </div>
      <div className="py-buttons">
        <button type="button" className="py-btn primary" onClick={run} disabled={busy}>
          {st.running ? 'Running…' : st.hasRun ? 'Run again' : 'Run'}
        </button>
        <button type="button" className="py-btn" onClick={() => setEditing((e) => !e)} aria-pressed={editing}>
          {editing ? 'Done' : 'Edit'}
        </button>
        <button type="button" className="py-btn" onClick={() => resetStep(nb, id)} disabled={busy}>
          Reset
        </button>
        <button type="button" className="py-btn" onClick={copy}>{copyLabel}</button>
        {def.bug && (
          <button type="button" className="py-btn" onClick={() => setCode(nb, id, def.bug!.fix)} disabled={busy || st.code === def.bug.fix}>
            Show the fix
          </button>
        )}
        {editing && <span className="py-keys">Shift+Enter runs, Esc leaves</span>}
      </div>
      <div className="py-output" aria-live="polite">
        {loading && (
          <div className="py-status">
            <span className="py-spin" aria-hidden="true" />
            Loading Python and NumPy, about {LOAD_SIZE_MB} MB, once per visit. {PHASE_TEXT[rt.phase]}
          </div>
        )}
        {rt.phase === 'error' && st.running === false && !st.hasRun && rt.error && (
          <div className="py-error" role="alert">
            <strong>Could not load Python.</strong> {rt.error}
          </div>
        )}
        {st.note && !loading && <div className="py-status">{st.note}</div>}
        {st.running && !loading && !st.note && <div className="py-status"><span className="py-spin" aria-hidden="true" />Running…</div>}
        {st.stdout && <pre className="py-stdout">{st.stdout}</pre>}
        {st.error && (
          <div className="py-error" role="alert">
            <div className="py-errtitle">{st.error.type}: {st.error.message}</div>
            {st.error.frames.map((f, i) => (
              <div key={i} className="py-frame-line">
                line {f.line}: <code>{f.text}</code>
              </div>
            ))}
            {def.bug && <div className="py-hint">{def.bug.hint}</div>}
          </div>
        )}
        {st.shown.length > 0 && !st.error && <div className="py-shown"><Shown values={st.shown} step={def} /></div>}
      </div>
    </section>
  )
}
