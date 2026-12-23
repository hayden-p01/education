import { useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { fromTiltPosition, mistakes, PLAY1_START, POSITION, TILT, wrongness } from '../../logic/train'
import { DialChart } from './DialChart'
import { Meter } from './Meter'

type Guess = 'still' | 'moves'
type Seen = { count: number; from: number; note?: string }

const look = (tilt: number, position: number) => {
  const d = fromTiltPosition(tilt, position)
  return { count: mistakes(d), w: wrongness(d) }
}
const firstSeen = (): Seen => {
  const { count, w } = look(PLAY1_START.tilt, PLAY1_START.position)
  return { count, from: w }
}

export function TurnDials() {
  const [{ tilt, position }, setDials] = useState(PLAY1_START)
  const [guess, setGuess] = useState<Guess>()
  const [seen, setSeen] = useState(firstSeen)

  const turn = (next: typeof PLAY1_START) => {
    setDials(next)
    const { count, w } = look(next.tilt, next.position)
    setSeen((s) => {
      if (count !== s.count) return { count, from: w, note: s.note }
      if (Math.abs(w - s.from) < 0.02) return s
      return { ...s, note: `Caught it: at one point the count stayed at ${count} while wrongness went from ${s.from.toFixed(2)} to ${w.toFixed(2)}.` }
    })
  }

  return (
    <Widget id="turn-the-dials" title="Two dials and a wrongness bar">
      <p className="l04-ask">First guess. You move the line a little and no fruit changes sides. What does the wrongness bar do?</p>
      <div className="btnrow" role="group" aria-label="Your guess">
        {(['still', 'moves'] as const).map((g) => (
          <button key={g} type="button" className={guess === g ? 'btn on' : 'btn'} aria-pressed={guess === g} onClick={() => setGuess(g)}>
            {g === 'still' ? 'It stays still' : 'It moves'}
          </button>
        ))}
      </div>
      <p className="l04-task">Now test it: turn a dial slowly and watch both numbers. Then get the wrongness as low as you can.</p>
      <label className="l04-slider">
        <span>Tilt</span>
        <input type="range" {...TILT} value={tilt} aria-label="Tilt of the line" aria-valuetext={`${tilt} degrees`} onChange={(e) => turn({ tilt: Number(e.target.value), position })} />
      </label>
      <label className="l04-slider">
        <span>Position</span>
        <input type="range" {...POSITION} value={position} aria-label="Position of the line" onChange={(e) => turn({ tilt, position: Number(e.target.value) })} />
      </label>
      <Meter dials={fromTiltPosition(tilt, position)} />
      <p className="l04-note" aria-live="polite">
        {seen.note
          ? `${seen.note}${guess ? (guess === 'moves' ? ' You guessed right.' : ' Not what you guessed.') : ''}`
          : 'Keep an eye on the count while the bar moves.'}
      </p>
      <DialChart dials={fromTiltPosition(tilt, position)} />
      <div className="btnrow">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setDials(PLAY1_START)
            setSeen(firstSeen())
            setGuess(undefined)
          }}
        >
          Start over
        </button>
      </div>
    </Widget>
  )
}
