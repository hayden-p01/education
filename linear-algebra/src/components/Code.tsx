import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import cpp from 'highlight.js/lib/languages/cpp'
import python from 'highlight.js/lib/languages/python'
import { useMemo, useRef, useState } from 'react'

hljs.registerLanguage('cpp', cpp)
hljs.registerLanguage('python', python)
hljs.registerLanguage('bash', bash)

export type CodeProps = {
  lang?: 'cpp' | 'python' | 'bash' | 'text'
  /** File name shown in the header, e.g. "sum_ilp.cpp" */
  file?: string
  /**
   * The source text. Use a String.raw template literal:
   *   <Code lang="cpp" file="x.cu">{String.raw`...`}</Code>
   * Inside it, escape a backtick as \` and `${` as \${ . Backslashes are literal.
   */
  children: string
}

const trimSource = (s: string): string => s.replace(/^\n+/, '').replace(/\s+$/, '')

export function Code({ lang = 'cpp', file, children }: CodeProps) {
  const src = useMemo(() => trimSource(children), [children])
  const codeRef = useRef<HTMLElement>(null)
  const [label, setLabel] = useState('Copy')

  const html = useMemo(() => {
    if (lang === 'text') return null
    try {
      return hljs.highlight(src, { language: lang, ignoreIllegals: true }).value
    } catch {
      return null
    }
  }, [src, lang])

  const flash = (msg: string) => {
    setLabel(msg)
    window.setTimeout(() => setLabel('Copy'), 1600)
  }
  const selectIt = () => {
    const el = codeRef.current
    const sel = window.getSelection()
    if (el && sel) {
      const r = document.createRange()
      r.selectNodeContents(el)
      sel.removeAllRanges()
      sel.addRange(r)
    }
    flash('Selected')
  }
  const copy = () => {
    try {
      navigator.clipboard.writeText(src).then(() => flash('Copied'), selectIt)
    } catch {
      selectIt()
    }
  }

  return (
    <div className="code">
      <div className="code-head">
        <span>{file ?? lang}</span>
        <button type="button" className="copy" onClick={copy} aria-label={`Copy ${file ?? 'code'} to clipboard`}>
          {label}
        </button>
      </div>
      <pre>
        {html != null ? (
          <code ref={codeRef} className={`hljs language-${lang}`} dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code ref={codeRef}>{src}</code>
        )}
      </pre>
    </div>
  )
}
