import { useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { CRATE_K, GREEN_CRATE, mark, YELLOW_HIDDEN, YELLOW_PRACTICE } from '../../logic/memorize'
import { FruitIcon } from '../FruitIcon'
import { AreaKey, FruitMap } from './FruitMap'

const GUESSES = ['Nearly all of them', 'About half', 'Hardly any']

function Crate() {
  return (
    <svg className="l05-crate" viewBox="0 0 220 106" role="img" aria-label={`A crate holding ${GREEN_CRATE.length} green bananas`}>
      <rect className="l05-wood-back" x="10" y="30" width="200" height="66" rx="3" />
      {GREEN_CRATE.map((f, i) => (
        <g key={f.length} transform={`translate(${40 + (i % 4) * 47} ${i < 4 ? 24 : 44}) rotate(${(i % 3) * 6 - 6}) scale(1.6)`}>
          <FruitIcon kind="banana" yellow={f.yellow} />
        </g>
      ))}
      {[58, 80].map((y) => (
        <rect key={y} className="l05-wood" x="6" y={y} width="208" height="17" rx="3" />
      ))}
      {[10, 196].map((x) => (
        <rect key={x} className="l05-wood" x={x} y="52" width="14" height="50" rx="3" />
      ))}
    </svg>
  )
}

export function GreenCrate() {
  const [tested, setTested] = useState(false)
  const [guess, setGuess] = useState<string>()
  const practice = mark(YELLOW_PRACTICE, CRATE_K, YELLOW_PRACTICE)
  const yellow = mark(YELLOW_HIDDEN, CRATE_K, YELLOW_PRACTICE)
  const green = mark(GREEN_CRATE, CRATE_K, YELLOW_PRACTICE)
  const arrived = guess !== undefined

  return (
    <Widget id="green-crate" title="Yellow bananas only">
      <p className="lab-task">
        This time every practice banana is yellow. To name a new fruit, the model asks the {CRATE_K} most similar practice fruit.
      </p>
      <dl className="l05-scores" aria-live="polite">
        <div>
          <dt>Practice fruit right</dt>
          <dd>
            {practice.right} of {practice.total}
          </dd>
        </div>
        {tested && (
          <div className="l05-new">
            <dt>New yellow fruit right</dt>
            <dd data-score="yellow">
              {yellow.right} of {yellow.total}
            </dd>
          </div>
        )}
        {arrived && (
          <div className="l05-new">
            <dt>Green bananas right</dt>
            <dd data-score="green">
              {green.right} of {green.total}
            </dd>
          </div>
        )}
      </dl>
      {!tested && (
        <button type="button" className="btn l05-go" onClick={() => setTested(true)}>
          Test it on hidden yellow fruit
        </button>
      )}
      {tested && !arrived && (
        <div className="l05-say">
          <p>
            <b>A fine result on fruit it never saw.</b> Then a crate of green bananas arrives. Guess first: how many will it call bananas?
          </p>
          <Crate />
          <div className="btnrow" role="group" aria-label="Your guess about the green bananas">
            {GUESSES.map((g) => (
              <button key={g} type="button" className="btn" onClick={() => setGuess(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>
      )}
      {arrived && (
        <div className="l05-say" aria-live="polite">
          <p>
            You guessed “{guess.toLowerCase()}”. It calls every one of the {green.total} an apple. It does not say that it has never seen a green banana. It
            answers anyway.
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTested(false)
              setGuess(undefined)
            }}
          >
            Start over
          </button>
        </div>
      )}
      {arrived && <AreaKey />}
      <FruitMap
        label={
          arrived
            ? `Fruit chart. All ${green.total} green bananas land in the area called apple.`
            : `Fruit chart of the practice fruit: apples and yellow bananas${tested ? ', with hidden fruit in boxes' : ''}.`
        }
        areas={arrived ? CRATE_K : undefined}
        practice={YELLOW_PRACTICE}
        faded={tested}
        boxed={arrived ? GREEN_CRATE : tested ? YELLOW_HIDDEN : []}
        missed={arrived ? green.missed : yellow.missed}
      />
      {tested && <p className="lab-note">Boxed: fruit it did not practice on. {arrived && 'A red cross marks each one it names wrongly.'}</p>}
    </Widget>
  )
}
