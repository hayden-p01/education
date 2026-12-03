import { useEffect, useRef } from 'react'
import { useNotebookValue, type Notebook } from '../../../../components'

/** Follows a numeric array variable of a notebook (any shape) and reports its flat entries after every run. */
export function NbFollow({ nb, name, shape, onValue }: { nb: Notebook; name: string; shape: number[]; onValue: (flat: number[]) => void }) {
  const v = useNotebookValue(nb, name)
  const cb = useRef(onValue)
  useEffect(() => {
    cb.current = onValue
  })
  useEffect(() => {
    if (v && v.kind === 'ndarray' && v.shape.length === shape.length && v.shape.every((n, i) => n === shape[i]) && v.data.every((d) => d !== null)) {
      cb.current(v.data as number[])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, shape.join(',')])
  return null
}
