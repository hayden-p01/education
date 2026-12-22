import { useEffect, useRef } from 'react'
import { useNotebookValue, type Notebook } from '../../../../components'

/**
 * Follows a numeric array variable of a notebook (any shape) and reports its flat entries when they change.
 * A run republishes every variable of the notebook, so this compares the entries with the last ones it reported:
 * a widget that follows several variables (06's ProjectionPlayground follows `a`, `b` and `report`) then reacts only to
 * the one the run actually changed.
 */
export function NbFollow({ nb, name, shape, onValue }: { nb: Notebook; name: string; shape: number[]; onValue: (flat: number[]) => void }) {
  const v = useNotebookValue(nb, name)
  const cb = useRef(onValue)
  const last = useRef<string | null>(null)
  useEffect(() => {
    cb.current = onValue
  })
  useEffect(() => {
    if (v && v.kind === 'ndarray' && v.shape.length === shape.length && v.shape.every((n, i) => n === shape[i]) && v.data.every((d) => d !== null)) {
      const key = v.data.join(',')
      if (key === last.current) return
      last.current = key
      cb.current(v.data as number[])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, shape.join(',')])
  return null
}
