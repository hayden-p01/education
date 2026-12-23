import { useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { HIDDEN, mark, PRACTICE, SETTINGS } from '../../logic/memorize'
import { AreaKey, FruitMap } from './FruitMap'

const LAST = SETTINGS.length - 1
const GUESSES = ['Nearly all of them', 'About three in four', 'About half']

export function FullMarks() {
  const [at, setAt] = useState(0)
  const [guess, setGuess] = useState<string>()
  const [won, setWon] = useState(false)
  const [seen, setSeen] = useState<number[]>([])
  const k = SETTINGS[at]
  const practice = mark(PRACTICE, k)
  const hidden = mark(HIDDEN, k)
  const shown = guess !== undefined
  const asks = k === 1 ? 'the single most similar practice fruit' : `the ${k} most similar practice fruit`

  const move = (to: number) => {
    const next = Math.min(LAST, Math.max(0, to))
    setAt(next)
    if (next === LAST) setWon(true)
    if (shown) setSeen((s) => (s.includes(next) ? s : [...s, next]))
  }
  const reveal = (g: string) => {
    setGuess(g)
    setAt(LAST)
    setSeen([LAST])
  }
  const best = Math.max(0, ...seen.map((i) => mark(HIDDEN, SETTINGS[i]).right))
  const atOne = mark(HIDDEN, 1)

  return (
    <Widget id="full-marks" title="Chase a perfect practice score">
      <p className="lab-task">
        {shown
          ? 'Now move the slider again. Can you find a setting that does better on the boxed fruit, the ones it never practiced on?'
          : 'Your challenge: get every practice fruit right. A dashed red ring marks each one it gets wrong.'}
      </p>
      <div className="l05-slider">
        <label htmlFor="l05-follow">How closely may the boundary follow the practice fruit?</label>
        <div className="l05-row">
          <button type="button" className="btn" aria-label="Follow less closely" disabled={at === 0} onClick={() => move(at - 1)}>
            −
          </button>
          <input
            id="l05-follow"
            type="range"
            min={0}
            max={LAST}
            step={1}
            value={at}
            aria-valuetext={`asks ${asks}`}
            onChange={(e) => move(Number(e.target.value))}
          />
          <button type="button" className="btn" aria-label="Follow more closely" disabled={at === LAST} onClick={() => move(at + 1)}>
            +
          </button>
        </div>
        <p className="l05-ends" aria-hidden="true">
          <span>loosely</span>
          <span>closely</span>
        </p>
        <p className="l05-asks">To name a spot, it asks {asks}{k === 1 ? '' : ' and goes with the majority'}.</p>
      </div>

      <dl className="l05-scores" aria-live="polite">
        <div>
          <dt>Practice fruit right</dt>
          <dd data-score="practice">
            {practice.right} of {practice.total} <span>({practice.percent}%)</span>
          </dd>
        </div>
        {shown && (
          <div className="l05-new">
            <dt>Hidden fruit right</dt>
            <dd data-score="hidden">
              {hidden.right} of {hidden.total} <span>({hidden.percent}%)</span>
            </dd>
          </div>
        )}
      </dl>

      {won && !shown && (
        <div className="l05-say">
          <p>
            <b>{k === 1 ? 'Full marks. Every practice fruit is right.' : 'You reached full marks at the closest setting.'}</b> Now take {HIDDEN.length} fruit it has
            never seen. Guess first: how many will it name correctly when it follows the practice fruit as closely as it can?
          </p>
          <div className="btnrow" role="group" aria-label="Your guess">
            {GUESSES.map((g) => (
              <button key={g} type="button" className="btn" onClick={() => reveal(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>
      )}
      {shown && (
        <div className="l05-say" aria-live="polite">
          <p>
            You guessed “{guess.toLowerCase()}”. With full marks in practice, it gets {atOne.right} of the {atOne.total} hidden fruit right.
            {best > atOne.right && ' You found a looser setting that does much better on them, although it gets more practice fruit wrong.'}
          </p>
          <p>We picked the hidden fruit to make this gap easy to see. With real data it is usually smaller or less clear-cut.</p>
          {seen.length >= 3 && (
            <p className="l05-fair">
              <b>One catch.</b> You have now tried several settings against the same boxed fruit and can pick the winner. Those fruit helped you choose, so they
              are no longer a fair test of your choice. That would take new hidden fruit that nobody has looked at.
            </p>
          )}
        </div>
      )}

      <AreaKey />
      <FruitMap
        label={`Fruit chart. The model asks ${asks} and gets ${practice.right} of ${practice.total} practice fruit right${shown ? ` and ${hidden.right} of ${hidden.total} hidden fruit` : ''}.`}
        areas={k}
        practice={PRACTICE}
        wrong={shown ? [] : practice.missed}
        faded={shown}
        boxed={shown ? HIDDEN : []}
        missed={hidden.missed}
      />
      {shown && <p className="lab-note">Boxed: hidden fruit. A red cross marks each one it names wrongly. Practice fruit are faded.</p>}
    </Widget>
  )
}
