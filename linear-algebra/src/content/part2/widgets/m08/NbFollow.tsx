import { useEffect, useRef } from 'react'
import { useNotebookValue, type Notebook } from '../../../../components'

/**
 * Follows a numeric array variable of a notebook and reports its flat entries when they change.
 * A run republishes every variable of the notebook, so this compares with the last entries it reported
 * (see 06's NbFollow): a widget that follows several variables then reacts only to the one a run changed.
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

/** Follows a plain number (a Python float or int) of a notebook and reports it when it changes. Other types are ignored. */
export function NbFollowNumber({ nb, name, onValue }: { nb: Notebook; name: string; onValue: (x: number) => void }) {
  const v = useNotebookValue(nb, name)
  const cb = useRef(onValue)
  const last = useRef<number | null>(null)
  useEffect(() => {
    cb.current = onValue
  })
  useEffect(() => {
    if (v && v.kind === 'scalar' && typeof v.value === 'number' && Number.isFinite(v.value)) {
      if (v.value === last.current) return
      last.current = v.value
      cb.current(v.value)
    }
  }, [v])
  return null
}
