import { useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { BIN, cheapest, CLIPS, cost, COSTS, CUT, FALLS, NO_FALL, tally } from '../../logic/alarm'

const W = 340
const X = 10
const BASE = 100
const TALL = 84
const at = (score: number) => X + (score / 100) * W
const num = (n: number) => n.toLocaleString('en-US')

/** Every clip by score: bars for the clips with no fall, one dot for each fall. */
function Scores({ cut }: { cut: number }) {
  const most = Math.max(...NO_FALL)
  return (
    <svg className="l07-scores" viewBox="0 0 360 178" role="img" aria-label={`All ${num(CLIPS)} clips by score. The alarm sounds from score ${cut} upward.`}>
      <rect className="l07-zone" x={at(cut)} y="18" width={Math.max(0, at(100) - at(cut))} height="126" />
      <text className="l07-text" x={X} y="15">
        clips with no fall
      </text>
      {NO_FALL.map((n, i) =>
        n ? <rect key={i} className={i * BIN >= cut ? 'l07-bar is-alarm' : 'l07-bar'} x={at(i * BIN) + 1} width={(W * BIN) / 100 - 2} y={BASE - Math.sqrt(n / most) * TALL} height={Math.sqrt(n / most) * TALL} /> : null,
      )}
      <text className="l07-text" x={X} y="119">
        the {FALLS.length} falls
      </text>
      {FALLS.map((s) => (
        <circle key={s} className={s >= cut ? 'l07-dot' : 'l07-dot is-missed'} cx={at(s)} cy="132" r="6" />
      ))}
      <path className="l07-axis" d={`M${X} 144H${X + W}`} />
      <path className="l07-cut" d={`M${at(cut)} 18V144`} />
      {[0, 50, 100].map((s) => (
        <text key={s} className="l07-text" x={at(s)} y="160" textAnchor={s === 0 ? 'start' : s === 100 ? 'end' : 'middle'}>
          {s}
        </text>
      ))}
      <text className="l07-text" x={at(25)} y="174" textAnchor="middle">
        fall score →
      </text>
    </svg>
  )
}

/** One figure for each fall: standing if the alarm caught it, left on the floor if it did not. */
function People({ cut }: { cut: number }) {
  return (
    <svg className="l07-people" viewBox="0 0 340 34" aria-hidden="true">
      {FALLS.map((s, i) => (
        <g key={s} transform={`translate(${i * 34 + 17} 17)`} className={s >= cut ? 'l07-person' : 'l07-person is-missed'}>
          {s >= cut ? (
            <>
              <circle cy="-10" r="5" />
              <path d="M0 -4V6M-7 -1H7M0 6L-6 15M0 6L6 15" />
            </>
          ) : (
            <>
              <circle cx="-10" cy="10" r="4.5" />
              <path d="M-5 12H6L14 9M6 12L14 14M0 12L3 4" />
              <path className="l07-floor" d="M-16 17H16" />
            </>
          )}
        </g>
      ))}
    </svg>
  )
}

const ACROSS = 55
/** Rows enough for every clip with no fall to be a false alarm, so the grid never changes height. */
const DOWN = Math.ceil(NO_FALL.reduce((a, b) => a + b, 0) / ACROSS)

/** One square for each time someone was disturbed for nothing. */
function Nights({ count }: { count: number }) {
  const d = Array.from({ length: count }, (_, i) => `M${(i % ACROSS) * 8 + 1} ${Math.floor(i / ACROSS) * 8 + 1}h6v6h-6z`).join('')
  return (
    <svg className="l07-nights" viewBox={`0 0 ${ACROSS * 8} ${DOWN * 8}`} aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export function WhichMistake() {
  const [cut, setCut] = useState<number>(CUT.max)
  const [miss, setMiss] = useState<number>(COSTS[1])
  const [show, setShow] = useState(false)
  const t = tally(cut)
  const percent = ((100 * t.right) / CLIPS).toFixed(t.right % 10 ? 1 : 0)
  const move = (to: number) => setCut(Math.min(CUT.max, Math.max(CUT.min, to)))
  const best = cheapest(miss)

  return (
    <Widget id="sort-the-clips" title="Which mistake?">
      <p className="l07-task">
        Start here: the cut-off is so high that the alarm never sounds. Lower it until no fall is missed, and watch what else
        happens.
      </p>
      <p className="l07-label">Lower cut-off = more sensitive alarm: fewer misses, more false alarms</p>
      <div className="l07-slide">
        <button type="button" className="btn" aria-label="Lower the cut-off" onClick={() => move(cut - CUT.step)}>
          −
        </button>
        <input type="range" {...CUT} value={cut} aria-label="Cut-off" aria-valuetext={`alarm from score ${cut}`} onChange={(e) => move(Number(e.target.value))} />
        <button type="button" className="btn" aria-label="Raise the cut-off" onClick={() => move(cut + CUT.step)}>
          +
        </button>
      </div>
      <p className="l07-acc" aria-live="polite">
        Cut-off <b data-testid="cut">{cut}</b>. Right on <b data-testid="right">{num(t.right)}</b> of {num(CLIPS)} clips (<span data-testid="percent">{percent}%</span>).
      </p>
      <Scores cut={cut} />
      <p className="l07-head">
        <b data-testid="missed">{t.missed}</b> of {FALLS.length} people who fell got no help
      </p>
      <People cut={cut} />
      <p className="l07-head">
        <b data-testid="false">{num(t.falseAlarms)}</b> nights disturbed for nothing
      </p>
      <p className="lab-note">Each square is one disturbed night: a resident woken and a carer sent for no reason.</p>
      <Nights count={t.falseAlarms} />

      <div className="l07-costs">
        <p className="l07-q">How bad is one missed fall? As bad as this many false alarms:</p>
        <div className="btnrow" role="group" aria-label="Cost of a missed fall">
          {COSTS.map((c) => (
            <button key={c} type="button" className={miss === c ? 'btn on' : 'btn'} aria-pressed={miss === c} onClick={() => setMiss(c)}>
              {c}
            </button>
          ))}
        </div>
        <p data-testid="cost">
          Your cut-off costs {num(cost(cut, miss))} false alarms’ worth.
          {show && (
            <>
              {' '}
              The cheapest cut-off for this choice is <b data-testid="best">{best}</b>, at {num(cost(best, miss))}.
            </>
          )}
        </p>
        <div className="btnrow">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setShow(true)
              setCut(best)
            }}
          >
            Go to the cheapest cut-off
          </button>
        </div>
      </div>
      <p className="lab-note">The clips and their scores are invented; nothing is fitted here.</p>
    </Widget>
  )
}
