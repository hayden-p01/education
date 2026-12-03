// Notebook definitions: pure data, no React, no Pyodide. Lesson data modules call `notebook({...})`;
// the page renders steps with <PyStep nb={...} id="...">, and the Node test runs the same code.

/** Symbol colour slots, mapped to --sym-a ... --sym-e by the stylesheet. */
export type ColorSlot = 'a' | 'b' | 'c' | 'd' | 'e'
export const COLOR_SLOTS: readonly ColorSlot[] = ['a', 'b', 'c', 'd', 'e']

/** How to draw a variable. Defaults depend on type and shape (see `defaultKind`). */
export type RenderHint = 'arrow' | 'arrow3' | 'vector' | 'grid' | 'columns' | 'warp' | 'image' | 'heatmap'

export type BugSpec = {
  /** Exception class name the buggy code must raise, e.g. 'ValueError'. */
  error: string
  /** One line that helps read the error message. */
  hint: string
  /** Corrected code; "Show the fix" loads it, and the Node test runs it. */
  fix: string
}

export type StepDef = {
  /** Unique within the notebook. */
  id: string
  title: string
  /** Python source. Use String.raw. */
  code: string
  /** Variables to draw. Default: the names this step assigned. */
  show?: string[]
  /** Render hints per variable name. */
  as?: Record<string, RenderHint>
  /** Symbol colour slot per variable name. */
  colors?: Record<string, ColorSlot>
  /** Substrings the Node test requires in this step's printed output. */
  expect?: string[]
  /** Marks a step that must raise `bug.error` when run. */
  bug?: BugSpec
}

export type NotebookDef = {
  /** Unique in the course. */
  id: string
  /** Shown in the step strip. */
  title: string
  /** Route of the lesson that uses this notebook, e.g. '/course/01-vectors-and-spaces'. */
  lesson: string
  steps: StepDef[]
}

export type Notebook = Readonly<NotebookDef> & { readonly isNotebook: true }

export const isNotebook = (v: unknown): v is Notebook =>
  !!v && typeof v === 'object' && (v as { isNotebook?: unknown }).isNotebook === true

/** Trim the leading newline and trailing whitespace of a String.raw template. */
export const trimCode = (s: string): string => s.replace(/^\n+/, '').replace(/\s+$/, '')

/** Validate and freeze a notebook definition. Throws on duplicate step ids or empty notebooks. */
export function notebook(def: NotebookDef): Notebook {
  if (def.steps.length === 0) throw new Error(`notebook ${def.id}: no steps`)
  const seen = new Set<string>()
  const steps = def.steps.map((s) => {
    if (seen.has(s.id)) throw new Error(`notebook ${def.id}: duplicate step id "${s.id}"`)
    seen.add(s.id)
    return { ...s, code: trimCode(s.code), bug: s.bug && { ...s.bug, fix: trimCode(s.bug.fix) } }
  })
  return Object.freeze({ ...def, steps, isNotebook: true as const })
}

export function stepIndex(nb: Notebook, id: string): number {
  const i = nb.steps.findIndex((s) => s.id === id)
  if (i < 0) throw new Error(`notebook ${nb.id}: no step "${id}"`)
  return i
}

/** DOM id of a rendered step, used by the progress dots to scroll to it. */
export const stepAnchor = (nb: Notebook, id: string): string => `py-${nb.id}-${id}`
