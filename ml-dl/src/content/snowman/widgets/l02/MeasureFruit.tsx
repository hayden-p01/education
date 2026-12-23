import { useState, type KeyboardEvent } from 'react'
import { Widget } from '../../../../components/Widget'
import { MEASURED, PAIRS, type Measured } from '../../logic/measure'
import { FruitIcon } from '../FruitIcon'
import { placeAt, placeStyle, placeXY, spot, type Place } from './mapGeometry'
import { MapPlot } from './MapPlot'
import { SliderBar } from './SliderBar'

const CHART = PAIRS[0]
/** Fruit someone else has already measured, so the map does not start empty. */
const SEEDS = [2, 9, 22, 27]
const BY_HAND: { i: number; after: string }[] = [
  { i: 7, after: 'A short red apple: little length and little yellow, so it lands low on the left.' },
  { i: 26, after: 'A long yellow banana: it lands far to the right and high up.' },
  { i: 4, after: 'This one is an apple, but a yellow one. It lands high up, among the short yellow bananas. The map only knows what you measured.' },
]
const RULER_MAX = 24
const START = { length: 2, yellow: 5 }

type Phase = 'measure' | 'guess' | 'landed' | 'all'

/** One step of the color strip. A banana is one color all over; an apple shows how much of it is yellow. */
const shade = (kind: Measured['kind'], percent: number) =>
  kind === 'banana'
    ? `color-mix(in oklab, var(--fruit-yellow) ${percent}%, var(--fruit-green))`
    : `linear-gradient(to top, var(--fruit-yellow) ${percent}%, var(--fruit-red) ${percent}%)`

function BigFruit({ fruit }: { fruit: Measured }) {
  const apple = fruit.kind === 'apple'
  return (
    <svg
      className={`l02-big l02-big-${fruit.kind}`}
      style={{ width: `${(fruit.length / RULER_MAX) * 100}%` }}
      viewBox={apple ? '-11 -13.5 22 25.5' : '-14 -11 28 21.5'}
      preserveAspectRatio="none"
      role="img"
      aria-label={`A drawn ${fruit.kind} lying on the ruler, its left end at 0`}
    >
      <FruitIcon kind={fruit.kind} yellow={fruit.yellow} />
    </svg>
  )
}

export function MeasureFruit() {
  const [turn, setTurn] = useState(0)
  const [phase, setPhase] = useState<Phase>('measure')
  const [reading, setReading] = useState(START)
  const [hint, setHint] = useState('')
  const [guess, setGuess] = useState<Place>([0.5, 0.5])
  const [guessed, setGuessed] = useState(false)

  const { i, after } = BY_HAND[turn]
  const fruit = MEASURED[i]
  const handDone = turn + (phase === 'landed' ? 1 : 0)
  const onMap = phase === 'all' ? MEASURED.map((_, n) => n) : [...SEEDS, ...BY_HAND.slice(0, handDone).map((h) => h.i)]

  const done = () => {
    const off = reading.length - fruit.length
    if (Math.abs(off) > 0.5) return setHint(off < 0 ? 'The ruler marker stops short of the tip of the fruit. Move it right.' : 'The ruler marker is past the tip of the fruit. Move it left.')
    const shade = reading.yellow - fruit.yellow
    if (Math.abs(shade) > 1) return setHint(shade < 0 ? 'The fruit is yellower than your mark on the strip. Move the color marker right.' : 'The fruit is less yellow than your mark on the strip. Move the color marker left.')
    setHint('')
    setPhase('guess')
  }
  const moveGuess = (p: Place) => {
    setGuess(p)
    setGuessed(true)
  }
  const next = () => {
    setTurn(turn + 1)
    setPhase('measure')
    setReading(START)
    setGuess([0.5, 0.5])
    setGuessed(false)
  }
  const reset = () => {
    setTurn(0)
    setPhase('measure')
    setReading(START)
    setHint('')
    setGuess([0.5, 0.5])
    setGuessed(false)
  }
  const keys = (e: KeyboardEvent) => {
    const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0
    if (!dx && !dy) return
    e.preventDefault()
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    moveGuess([clamp(guess[0] + dx * 0.05), clamp(guess[1] + dy * 0.05)])
  }

  const read = `${fruit.length} cm long, yellowness ${fruit.yellow}`
  const [gx, gy] = placeXY(guess)
  const [fx, fy] = spot(CHART, fruit)

  return (
    <Widget id="measure-fruit" title="Measure a fruit, then watch it land">
      {phase !== 'all' && (
        <>
          <p className="l02-step">
            Fruit {turn + 1} of {BY_HAND.length}: {fruit.kind === 'apple' ? 'an apple' : 'a banana'}
          </p>
          <div className="l02-bench">
            <div className="l02-table">
              <BigFruit fruit={fruit} />
              {phase === 'measure' && <span className="l02-drop-line" style={{ left: `${(reading.length / RULER_MAX) * 100}%` }} aria-hidden="true" />}
            </div>
            {phase === 'measure' && (
              <>
                <SliderBar
                  className="l02-ruler"
                  label="Ruler marker: length of the fruit"
                  value={reading.length}
                  max={RULER_MAX}
                  step={0.2}
                  text={`${reading.length.toFixed(1)} cm`}
                  less="Shorter on the ruler"
                  more="Longer on the ruler"
                  onChange={(length) => setReading((r) => ({ ...r, length }))}
                >
                  {Array.from({ length: RULER_MAX + 1 }, (_, t) => (
                    <span key={t} className={t % 4 === 0 ? 'l02-tick l02-tick-big' : 'l02-tick'} style={{ left: `${(t / RULER_MAX) * 100}%` }} aria-hidden="true">
                      {t % 4 === 0 ? <i>{t}</i> : null}
                    </span>
                  ))}
                </SliderBar>
                <p className="l02-strip-name">
                  {fruit.kind === 'apple' ? 'Color strip: how much of the skin is yellow?' : 'Color strip: match the fruit’s skin'}
                </p>
                <SliderBar
                  className="l02-strip"
                  label="Color strip marker: yellowness of the fruit"
                  value={reading.yellow}
                  max={10}
                  step={0.5}
                  text={`yellowness ${reading.yellow}`}
                  less="Less yellow on the strip"
                  more="More yellow on the strip"
                  onChange={(yellow) => setReading((r) => ({ ...r, yellow }))}
                >
                  {Array.from({ length: 20 }, (_, n) => (
                    <span
                      key={n}
                      className="l02-shade"
                      style={{ background: shade(fruit.kind, n * 5 + 2) }}
                      aria-hidden="true"
                    />
                  ))}
                </SliderBar>
              </>
            )}
          </div>
        </>
      )}

      <div className="l02-say" aria-live="polite">
        {phase === 'measure' && <p>{hint || 'Slide the ruler marker to the tip of the fruit, then mark its color on the strip.'}</p>}
        {phase === 'guess' && (
          <p>
            Measured: {read}. <b>Where on the map will it land?</b> Tap the spot, or move the round marker with the arrow keys. Then drop it.
          </p>
        )}
        {phase === 'landed' && (
          <p>
            {read}. {after}
          </p>
        )}
        {phase === 'all' && <p>All 30 are on the map. Apples gather toward the lower left. Bananas spread to the right and upward, and a few fruit sit in the other kind’s neighborhood.</p>}
      </div>

      <div className="btnrow l02-actions">
        {phase === 'measure' && (
          <button type="button" className="btn on" onClick={done}>
            Done measuring
          </button>
        )}
        {phase === 'guess' && (
          <button type="button" className="btn on" onClick={() => setPhase('landed')}>
            Drop it
          </button>
        )}
        {phase === 'landed' && turn < BY_HAND.length - 1 && (
          <button type="button" className="btn on" onClick={next}>
            Next fruit
          </button>
        )}
        {phase === 'landed' && (
          <button type="button" className="btn" onClick={() => setPhase('all')}>
            Measure the rest
          </button>
        )}
        {(turn > 0 || phase !== 'measure') && (
          <button type="button" className="btn" onClick={reset}>
            Start over
          </button>
        )}
      </div>

      <MapPlot
        pair={CHART}
        label={`Map of length and yellowness with ${onMap.length} fruit on it`}
        onPick={phase === 'guess' ? moveGuess : undefined}
        overlay={
          phase === 'guess' ? (
            <button
              type="button"
              className="handle"
              style={placeStyle(guess)}
              aria-label="Your guess on the map. Move it with the arrow keys."
              onKeyDown={keys}
              onPointerDown={(e) => {
                e.preventDefault()
                e.currentTarget.focus()
                e.currentTarget.setPointerCapture?.(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) return
                const svg = e.currentTarget.parentElement!.querySelector('svg')!
                moveGuess(placeAt(svg.getBoundingClientRect(), e.clientX, e.clientY))
              }}
            />
          ) : undefined
        }
      >
        {onMap.map((n, order) => {
          const f = MEASURED[n]
          const [x, y] = spot(CHART, f)
          return (
            <g key={n} transform={`translate(${x} ${y})`} data-dot={f.kind}>
              <g className={SEEDS.includes(n) ? undefined : 'l02-land'} style={phase === 'all' ? { animationDelay: `${order * 40}ms` } : undefined}>
                <FruitIcon kind={f.kind} yellow={f.yellow} />
              </g>
            </g>
          )
        })}
        {phase === 'landed' && (
          <>
            {guessed && (
              <>
                <path className="l02-miss" d={`M${gx} ${gy}L${fx} ${fy}`} />
                <path className="l02-cross" d={`M${gx - 8} ${gy - 8}l16 16M${gx + 8} ${gy - 8}l-16 16`} />
              </>
            )}
            <circle className="l02-ring" cx={fx} cy={fy} r="19" />
          </>
        )}
      </MapPlot>
      <p className="lab-note">
        {phase === 'landed' && guessed ? 'The cross is your guess. ' : ''}The four fruit on the map at the start were measured for you. All measurements are invented for this lesson.
      </p>
    </Widget>
  )
}
