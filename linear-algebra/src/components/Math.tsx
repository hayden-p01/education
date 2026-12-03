import katex from 'katex'
import { useMemo, type ReactNode } from 'react'

/** Colour-coded symbols: \ca{\mathbf{u}} wraps its argument in class sym-a (colour from --sym-a). a..e map to five fixed hues. */
const MACROS = Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((k) => [`\\c${k}`, `\\htmlClass{sym-${k}}{#1}`]))

type Rendered = { html: string } | { error: string }

function render(tex: string, displayMode: boolean): Rendered {
  try {
    return { html: katex.renderToString(tex, {
        displayMode,
        throwOnError: true,
        // \htmlClass is trusted only for the five symbol classes; its "htmlExtension" strictness note is silenced, everything else still warns.
        trust: (ctx) => ctx.command === '\\htmlClass' && /^sym-[a-e]$/.test(String(ctx.class)),
        strict: (code) => (code === 'htmlExtension' ? 'ignore' : 'warn'),
        macros: { ...MACROS },
        output: 'htmlAndMathml',
      }) }
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e)
    if (import.meta.env.DEV) console.error(`KaTeX: ${error}`)
    return { error }
  }
}

function useTex(children: ReactNode, displayMode: boolean) {
  const tex = typeof children === 'string' ? children : Array.isArray(children) ? children.join('') : String(children ?? '')
  return { tex, out: useMemo(() => render(tex, displayMode), [tex, displayMode]) }
}

/** Inline math: <M>{String.raw`K = \begin{bmatrix} f_x & 0 \end{bmatrix}`}</M> */
export function M({ children }: { children: ReactNode }) {
  const { tex, out } = useTex(children, false)
  if ('error' in out)
    return (
      <code className="katex-error" title={out.error}>
        {tex}
      </code>
    )
  return <span className="math-inline" dangerouslySetInnerHTML={{ __html: out.html }} />
}

/** Display math, centered, scrolls sideways on overflow. Optional `label` is a right-aligned tag such as "(1)". */
export function Math({ children, label }: { children: ReactNode; label?: string }) {
  const { tex, out } = useTex(children, true)
  return (
    <div className="math-block">
      {'error' in out ? (
        <code className="katex-error math-scroll" title={out.error}>
          {tex}
        </code>
      ) : (
        <div className="math-scroll" dangerouslySetInnerHTML={{ __html: out.html }} />
      )}
      {label != null && <span className="math-tag">{label}</span>}
    </div>
  )
}
