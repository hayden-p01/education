import { useState } from 'react'
import { bestSingle, flatLine, GOOD_LINE, judge, uprightLine, type Line } from '../logic/fruit'

export type Mode = 'length' | 'yellow' | 'both'

const START = {
  length: uprightLine(14),
  yellow: flatLine(5),
  both: [
    { length: 22, yellow: 1.5 },
    { length: 5, yellow: 7.7 },
  ] as Line,
}

export const BEST_LINE: Record<Mode, () => Line> = {
  length: () => uprightLine(bestSingle('length').at),
  yellow: () => flatLine(bestSingle('yellow').at),
  both: () => GOOD_LINE,
}

/** The reader's three lines, shared by both widgets of the lesson. */
export function useLineLab() {
  const [mode, setMode] = useState<Mode>('length')
  const [lines, setLines] = useState<Record<Mode, Line>>(START)
  const [found, setFound] = useState<Partial<Record<Mode, number>>>({})
  const setLine = (m: Mode, line: Line) => {
    setLines((all) => ({ ...all, [m]: line }))
    const n = judge(line).wrong.length
    setFound((f) => ({ ...f, [m]: Math.min(n, f[m] ?? n) }))
  }
  return {
    mode,
    setMode,
    lines,
    setLine,
    found,
    reset() {
      setLines(START)
      setFound({})
    },
  }
}

export type LineLab = ReturnType<typeof useLineLab>
