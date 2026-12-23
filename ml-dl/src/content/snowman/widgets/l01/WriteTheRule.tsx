import { useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { PARADE, rightCount, RULE_LENGTH, RULE_YELLOW, ruleSays, START_RULE, WARMUP, type Named, type Rule } from '../../logic/examples'
import { FruitPic } from './FruitPic'

const ODD = new Set(['green banana', 'yellow apple', 'tiny banana'])

function Card({ fruit, rule, sent, marked }: { fruit: Named; rule: Rule; sent: boolean; marked: boolean }) {
  const said = ruleSays(rule, fruit)
  const right = said === fruit.kind
  return (
    <li className={`l01-card${sent ? (right ? ' l01-right' : ' l01-wrong') : ''}${marked ? ' l01-marked' : ''}`}>
      <FruitPic fruit={fruit} />
      <span className="l01-name">{fruit.name}</span>
      <span className="l01-nums">
        {fruit.length} cm
        <br />
        yellow {fruit.yellow}
      </span>
      <span className="l01-say">{sent ? `${right ? '✓' : '✗'} “${said}”` : 'waiting'}</span>
    </li>
  )
}

export function WriteTheRule() {
  const [rule, setRule] = useState<Rule>(START_RULE)
  const [sent, setSent] = useState(false)
  const [full, setFull] = useState(false)
  const [best, setBest] = useState(0)
  const [why, setWhy] = useState(false)
  const fruit = full ? PARADE : WARMUP
  const right = rightCount(rule, fruit)

  const change = (next: Rule) => {
    setRule(next)
    if (full) setBest((b) => Math.max(b, rightCount(next, PARADE)))
  }
  const sendRest = () => {
    setFull(true)
    setBest(rightCount(rule, PARADE))
  }

  return (
    <Widget id="write-the-rule" title="Your rule, on trial">
      <p className="l01-rule">Call it a banana if it is…</p>
      <label className="l01-slider">
        <span>
          longer than <b>{rule.length} cm</b>
        </span>
        <input type="range" {...RULE_LENGTH} value={rule.length} aria-label="Banana if longer than, in cm" onChange={(e) => change({ ...rule, length: Number(e.target.value) })} />
      </label>
      <label className="l01-slider">
        <span>
          <em>and</em> yellower than <b>{rule.yellow}</b> out of 10
        </span>
        <input type="range" {...RULE_YELLOW} value={rule.yellow} aria-label="Banana if yellower than, from 0 to 10" onChange={(e) => change({ ...rule, yellow: Number(e.target.value) })} />
      </label>
      <p className="l01-rule">Otherwise it is an apple.</p>

      {!sent && (
        <div className="btnrow">
          <button type="button" className="btn l01-btn" onClick={() => setSent(true)}>
            Send the parade through
          </button>
        </div>
      )}
      <p className="l01-score" aria-live="polite" data-testid="l01-rule-score">
        {sent ? (
          <>
            <b>{right}</b> of {fruit.length} named correctly
            {full && <span className="l01-best"> (your best: {best})</span>}
          </>
        ) : (
          'Set your rule, then send these four through.'
        )}
      </p>
      <ul className="l01-grid" aria-label="The parade of fruit">
        {fruit.map((f) => (
          <Card key={f.name} fruit={f} rule={rule} sent={sent} marked={why && ODD.has(f.name)} />
        ))}
      </ul>

      {sent && !full && (
        <div className="l01-next">
          {right === WARMUP.length ? (
            <>
              <p>All four. Four more are waiting. Will your rule get all eight?</p>
              <div className="btnrow">
                <button type="button" className="btn l01-btn" onClick={sendRest}>
                  Yes, send them
                </button>
                <button type="button" className="btn l01-btn" onClick={sendRest}>
                  I doubt it, send them
                </button>
              </div>
            </>
          ) : (
            <>
              <p>Move the sliders until all four are right. The answers change as you slide.</p>
              <div className="btnrow">
                <button type="button" className="btn l01-btn" onClick={sendRest}>
                  Skip to all eight fruit
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {full && (
        <div className="l01-next">
          <p>Now try to get all eight. Take your time.</p>
          <div className="btnrow">
            <button type="button" className="btn l01-btn" aria-expanded={why} onClick={() => setWhy(true)}>
              I give up. Is there a setting that works?
            </button>
            <button
              type="button"
              className="btn l01-btn"
              onClick={() => {
                setRule(START_RULE)
                setSent(false)
                setFull(false)
                setWhy(false)
              }}
            >
              Start over
            </button>
          </div>
          <div aria-live="polite">
            {why && (
              <div className="l01-why">
                <p>
                  <b>No, there is none.</b> Look at the three outlined fruit.
                </p>
                <p>
                  To let the tiny banana in, your length limit has to be lower than the tiny banana. To let the green banana in, your
                  yellow limit has to be lower than the green banana. But the yellow apple is longer than the tiny banana and yellower
                  than the green one, so it gets in too.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      <p className="l01-note">Fruit measurements are invented for this lesson. A longer fruit is drawn bigger.</p>
    </Widget>
  )
}
