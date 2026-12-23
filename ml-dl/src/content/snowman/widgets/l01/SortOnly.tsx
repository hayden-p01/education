import { useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { answers, CORRECT_CRATES, EMPTY_CRATES, NEW_FRUIT, TO_SORT, type Crates } from '../../logic/examples'
import type { Kind } from '../../logic/fruit'
import { FruitPic } from './FruitPic'

const KINDS: Kind[] = ['apple', 'banana']

function status(crates: Crates, wrong: number): string {
  const sorted = crates.filter(Boolean).length
  if (sorted === 0) return 'Sort fruit 1 to 4. The program starts answering as soon as you do.'
  if (sorted < crates.length) return 'The program is already answering, using only what you have sorted. Keep sorting.'
  if (crates.every((k, i) => k === CORRECT_CRATES[i]))
    return 'All four are in the right crate. Now make one mistake on purpose: move one fruit to the other crate. First guess how many answers will change.'
  return wrong ? 'Follow the “like 1, 2, 3, 4” tags to see where the wrong answers come from.' : 'Every answer is right.'
}

export function SortOnly() {
  const [crates, setCrates] = useState<Crates>(EMPTY_CRATES)
  const [changed, setChanged] = useState<number[]>([])
  const [moved, setMoved] = useState(false)
  const now = answers(crates)
  const rightN = now.filter((a, i) => a?.kind === NEW_FRUIT[i].kind).length
  const wrongN = now.filter((a, i) => a && a.kind !== NEW_FRUIT[i].kind).length

  const put = (next: Crates) => {
    const after = answers(next)
    const diff = after.flatMap((a, i) => (now[i] && a && a.kind !== now[i].kind ? [i] : []))
    setChanged(diff)
    setMoved(now.some(Boolean))
    setCrates(next)
  }

  return (
    <Widget id="sort-only" title="You sort, the program answers">
      <p className="l01-rule">Your crates. Put each of these fruit in one:</p>
      <ul className="l01-grid l01-sort">
        {TO_SORT.map((f, i) => (
          <li key={i} className={`l01-card${crates[i] ? ` l01-in-${crates[i]}` : ''}`}>
            <span className="l01-num">{i + 1}</span>
            <FruitPic fruit={f} />
            {KINDS.map((k) => (
              <button
                key={k}
                type="button"
                className={crates[i] === k ? 'btn on l01-crate' : 'btn l01-crate'}
                aria-pressed={crates[i] === k}
                aria-label={`Fruit ${i + 1}: put in the ${k} crate`}
                onClick={() => {
                  if (crates[i] !== k) put(crates.map((c, j) => (j === i ? k : c)))
                }}
              >
                {k === 'apple' ? 'Apple' : 'Banana'}
              </button>
            ))}
          </li>
        ))}
      </ul>
      <div className="btnrow">
        <button type="button" className="btn l01-btn" onClick={() => put(CORRECT_CRATES)}>
          Sort these for me
        </button>
        <button
          type="button"
          className="btn l01-btn"
          onClick={() => {
            setCrates(EMPTY_CRATES)
            setChanged([])
            setMoved(false)
          }}
        >
          Empty the crates
        </button>
      </div>
      <div aria-live="polite">
        <p className="l01-status">{status(crates, wrongN)}</p>
        <p className="l01-score" data-testid="l01-sort-score">
          {now.some(Boolean) ? (
            <>
              <b>{rightN}</b> of {NEW_FRUIT.length} new fruit named correctly
              {moved && <span className="l01-best"> (your last move changed {changed.length})</span>}
            </>
          ) : (
            'New fruit, not yet named:'
          )}
        </p>
      </div>
      <ul className="l01-grid" aria-label="New fruit and the program’s answers">
        {NEW_FRUIT.map((f, i) => {
          const a = now[i]
          const right = a?.kind === f.kind
          return (
            <li key={i} className={`l01-card${a ? (right ? ' l01-right' : ' l01-wrong') : ''}${changed.includes(i) ? ' l01-marked' : ''}`}>
              <FruitPic fruit={f} />
              <span className="l01-say">{a ? `${right ? '✓' : '✗'} “${a.kind}”` : '?'}</span>
              <span className="l01-nums">{a ? `like ${a.from + 1}` : '\u00a0'}</span>
            </li>
          )
        })}
      </ul>
      <p className="l01-note">
        “like 2” means the answer was copied from your fruit 2, the sorted fruit closest to it in length and yellowness. A thick outline
        marks an answer your last move changed.
      </p>
    </Widget>
  )
}
