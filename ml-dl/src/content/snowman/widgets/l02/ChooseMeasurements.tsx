import { useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { countKinds, MEASURED, mixOf, MYSTERIES, nearest, PAIRS, pairKey, pairName, type Mix, type MysteryFruit, type Pair } from '../../logic/measure'
import { FruitIcon } from '../FruitIcon'
import { spot } from './mapGeometry'
import { MapPlot } from './MapPlot'

const GUESSES: { mix: Mix; label: string }[] = [
  { mix: 'apart', label: 'Clearly apart' },
  { mix: 'partly', label: 'Partly' },
  { mix: 'jumbled', label: 'Jumbled' },
]

const WHY: Record<string, string> = {
  'length-yellow': 'Both measurements say something about the kind of fruit, and together they pull most apples and bananas apart.',
  'length-weight': 'Length helps: the very long fruit are bananas. Weight runs about the same for both kinds, so it only scatters them up and down.',
  'weight-yellow': 'Color helps a little. Weight runs about the same for both kinds, so it only scatters them left and right.',
  'length-sticker': 'Whatever separation you see comes from length. The sticker number is just the order in which the stickers were put on.',
  'sticker-yellow': 'Whatever separation you see comes from color. The sticker number only scatters the fruit left and right.',
  'sticker-weight': 'Neither number has anything to do with the kind of fruit, so being close here means nothing.',
}

const HEAD: Record<Mix, string> = { apart: 'Apples and bananas sit clearly apart.', partly: 'They are partly mixed.', jumbled: 'They are jumbled together.' }

export function ChooseMeasurements() {
  const [pair, setPair] = useState<Pair>(PAIRS[0])
  const [asking, setAsking] = useState<Pair>()
  const [guesses, setGuesses] = useState<Record<string, Mix>>({})
  const [seen, setSeen] = useState<Pair[]>([PAIRS[0]])
  const [mystery, setMystery] = useState<MysteryFruit>()

  const key = pairKey(pair)
  const near = mystery ? nearest(pair, mystery) : []
  const guess = guesses[key]

  const choose = (p: Pair) => {
    if (seen.includes(p)) {
      setPair(p)
      setAsking(undefined)
    } else setAsking(p)
  }
  const answer = (p: Pair, mix: Mix) => {
    setGuesses({ ...guesses, [pairKey(p)]: mix })
    setSeen([...seen, p])
    setPair(p)
    setAsking(undefined)
  }

  return (
    <Widget id="choose-measurements" title="Which two measurements make the map?">
      <div className="l02-pairs" role="group" aria-label="The two measurements that make the map">
        {PAIRS.map((p) => {
          const on = pairKey(asking ?? pair) === pairKey(p)
          return (
            <button key={pairKey(p)} type="button" className={on ? 'btn on' : 'btn'} aria-pressed={on} onClick={() => choose(p)}>
              {pairName(p)}
            </button>
          )
        })}
      </div>

      {asking ? (
        <div className="l02-ask">
          <p>
            <b>Guess first.</b> On a map of {pairName(asking)}, how will the apples and bananas sit?
          </p>
          <div className="btnrow" role="group" aria-label="Your guess">
            {GUESSES.map((g) => (
              <button key={g.mix} type="button" className="btn" onClick={() => answer(asking, g.mix)}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="l02-say" aria-live="polite">
          <p data-testid="map-verdict">
            {guess && (guess === mixOf(pair) ? 'You called it. ' : `You guessed “${GUESSES.find((g) => g.mix === guess)!.label.toLowerCase()}”. `)}
            <b>{HEAD[mixOf(pair)]}</b> {WHY[key]}
          </p>
        </div>
      )}

      <p className="l02-step">Now tap a “?” fruit, or pick one here:</p>
      <div className="btnrow l02-actions" role="group" aria-label="Mystery fruit">
        {MYSTERIES.map((m) => (
          <button key={m.id} type="button" className={mystery === m ? 'btn on' : 'btn'} aria-pressed={mystery === m} onClick={() => setMystery(m)}>
            Mystery fruit {m.id}
          </button>
        ))}
      </div>

      <MapPlot pair={pair} label={`Map of ${pairName(pair)} with ${MEASURED.length} fruit and two mystery fruit`}>
        {mystery && near.map((f) => <path key={MEASURED.indexOf(f)} className="l02-link" d={`M${spot(pair, mystery).join(' ')}L${spot(pair, f).join(' ')}`} />)}
        {MEASURED.map((f, n) => {
          const [x, y] = spot(pair, f)
          return (
            <g key={n} className="l02-move" style={{ transform: `translate(${x}px, ${y}px)` }}>
              {near.includes(f) && <circle className="l02-ring" r="17" data-neighbor={f.kind} />}
              <FruitIcon kind={f.kind} yellow={f.yellow} />
            </g>
          )
        })}
        {MYSTERIES.map((m) => {
          const [x, y] = spot(pair, m)
          return (
            <g key={m.id} className={mystery === m ? 'l02-mystery l02-move is-picked' : 'l02-mystery l02-move'} style={{ transform: `translate(${x}px, ${y}px)` }} onClick={() => setMystery(m)}>
              <circle className="l02-hit" r="28" />
              <circle className="l02-q" r="15" />
              <text textAnchor="middle" y="6">
                ?{m.id}
              </text>
            </g>
          )
        })}
      </MapPlot>

      <div className="l02-neighbors" aria-live="polite">
        {mystery ? (
          <>
            <p>
              Three closest to mystery fruit {mystery.id} on this map: <b data-testid="neighbors">{countKinds(near)}</b>
            </p>
            <p className="l02-history-title">The same mystery fruit on the maps you have looked at</p>
            <ul className="l02-history">
              {seen.map((p) => (
                <li key={pairKey(p)}>
                  <span>{pairName(p)}</span>
                  <b>{countKinds(nearest(p, mystery))}</b>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>No mystery fruit picked yet. Its three closest neighbors will be ringed.</p>
        )}
      </div>
      <p className="lab-note">All measurements are invented for this lesson, including the mystery fruit’s. Each axis is stretched to fill the map.</p>
    </Widget>
  )
}
