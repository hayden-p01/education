import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAnimation } from '../../../../components/useAnimation'
import { Widget } from '../../../../components/Widget'
import { PEACHES, type Spot } from '../../logic/fence'
import { CHOICES, fit, netMissed, report, SAVED, saysGood, start, STARTS, type Step } from '../../logic/network'
import { area, place } from '../grid'
import { PeachChart } from './PeachChart'

const LAST = SAVED.length - 1
const reducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** One step's own line, with the side it reports on shaded. */
function OwnLine({ step }: { step: Step }) {
  const shade = useMemo(() => area((soft, sweet) => report(step, { soft, sweet }) > 0), [step])
  const len = Math.hypot(step.x, step.y) || 1
  // the line x·u + y·v + bias = 0 in the network's measurements, drawn long enough to cross the chart
  const [mu, mv] = [(-step.bias * step.x) / len ** 2, (-step.bias * step.y) / len ** 2]
  const at = (t: number) => place(5 + 4 * (mu - (t * step.y) / len), 5 + 4 * (mv + (t * step.x) / len))
  const [[x1, y1], [x2, y2]] = [at(-10), at(10)]
  return (
    <>
      <path className="l06-own-side" d={shade} />
      <path className="l06-own-line" d={`M${x1} ${y1}L${x2} ${y2}`} />
    </>
  )
}

export function TrainNet() {
  const [count, setCount] = useState<number>(CHOICES[0])
  const [seed, setSeed] = useState(1)
  const [trained, setTrained] = useState(false)
  const [shown, setShown] = useState<number>()
  const run = useMemo(() => fit(start(count, seed)), [count, seed])
  const anim = useAnimation({ steps: LAST, intervalMs: 200, autoplay: false, hold: LAST * 100, initial: 0, onFrame: () => {} })
  const net = run[trained ? anim.t : 0]
  const wrong = netMissed(net)
  const running = trained && anim.playing && anim.t < LAST
  const done = trained && anim.t === LAST

  const { pause, playing, t } = anim
  useEffect(() => {
    if (playing && t >= LAST) pause()
  }, [playing, t, pause])

  const inside = useCallback((p: Spot) => shown === undefined && saysGood(net, p), [net, shown])
  const step = shown === undefined ? undefined : net.steps[shown]

  const reset = (next: { count?: number; seed?: number }) => {
    anim.reset()
    setTrained(false)
    setShown(undefined)
    if (next.count !== undefined) setCount(next.count)
    if (next.seed !== undefined) setSeed(next.seed)
  }
  const train = () => {
    setTrained(true)
    setShown(undefined)
    if (reducedMotion()) return anim.goto(LAST)
    anim.goto(0)
    anim.play()
  }

  return (
    <Widget id="train-a-network" title="Let it find the lines itself" ref={anim.ref}>
      <p className="l06-task">Choose how many steps the network has, guess whether it will manage, then press Train.</p>
      <div className="btnrow l06-tabs" role="group" aria-label="Number of steps">
        {CHOICES.map((n) => (
          <button key={n} type="button" className={count === n ? 'btn on' : 'btn'} aria-pressed={count === n} onClick={() => reset({ count: n })}>
            {n === 1 ? '1 step' : `${n} steps`}
          </button>
        ))}
      </div>
      <div className="btnrow l06-tabs">
        <button type="button" className={running ? 'btn on' : 'btn l06-train'} onClick={train}>
          Train
        </button>
        <button type="button" className="btn" onClick={() => reset({ seed: (seed % STARTS) + 1 })}>
          New start
        </button>
      </div>
      <p className="l06-score" aria-live="polite">
        <b data-testid="net-wrong">{wrong.length}</b> of {PEACHES.length} peaches named wrong
        <span className="l06-nudges">
          {' '}
          · start {seed}, <span data-testid="net-nudges">{SAVED[trained ? anim.t : 0]}</span> nudges
        </span>
      </p>
      <p className="l06-result" data-testid="net-result">
        {!done
          ? trained
            ? 'Training…'
            : 'Not trained yet: this is only its starting guess.'
          : wrong.length === 0
            ? 'It fenced them in. Now open each step below and see what it drew.'
            : `Stuck at ${wrong.length} wrong. More nudging will not get it there: try more steps.`}
      </p>
      <div className="btnrow l06-tabs" role="group" aria-label="What to show">
        <button type="button" className={shown === undefined ? 'btn on' : 'btn'} aria-pressed={shown === undefined} onClick={() => setShown(undefined)}>
          Whole network
        </button>
        {net.steps.map((_, i) => (
          <button key={i} type="button" className={shown === i ? 'btn on' : 'btn'} aria-pressed={shown === i} onClick={() => setShown(i)}>
            Step {i + 1}
          </button>
        ))}
      </div>
      <PeachChart
        label={step ? `Peach chart showing only step ${shown! + 1}’s line.` : `Peach chart showing what the whole network calls just right. ${wrong.length} of ${PEACHES.length} named wrong.`}
        inside={inside}
        ownStep={!!step}
        wrong={step ? [] : wrong}
      >
        {step && <OwnLine step={step} />}
      </PeachChart>
      <p className="l06-own" aria-live="polite">
        {step
          ? `Step ${shown! + 1} passes on nothing outside the shaded side of its line, and a bigger number the farther into it a peach is. The last sum counts that number ${step.weight < 0 ? 'against' : 'toward'} “just right”, times ${Math.abs(step.weight).toFixed(1)}.`
          : 'Tinted: what the whole network calls just right.'}
      </p>
    </Widget>
  )
}
