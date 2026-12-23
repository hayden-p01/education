import { useEffect, useState } from 'react'
import { useAnimation } from '../../../../components/useAnimation'
import { Widget } from '../../../../components/Widget'
import { DEFAULT_STEP, nudge, RUN, START, STEPS, train, wrongness, type Dials } from '../../logic/train'
import { DialChart } from './DialChart'
import { History } from './History'
import { Meter } from './Meter'

/** How many nudges one press gives when motion is reduced. */
const JUMP = 10

const reducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Nudge() {
  // `done` is every setting of the dials so far; `run` is a stretch of nudging being played back.
  const [done, setDone] = useState<Dials[]>([START])
  const [run, setRun] = useState<Dials[]>()
  const [size, setSize] = useState(DEFAULT_STEP)
  const anim = useAnimation({ steps: RUN, intervalMs: 130, autoplay: false, hold: RUN, initial: 0, onFrame: () => {} })
  const trail = run ? [...done, ...run.slice(1, anim.t + 1)] : done
  const now = trail[trail.length - 1]
  const running = !!run && anim.playing && anim.t < RUN
  const step = STEPS[size]
  const still = reducedMotion()

  const stop = () => {
    anim.pause()
    setDone(trail)
    setRun(undefined)
  }
  // The run ends by itself after RUN nudges. It also pauses when it leaves the screen.
  const { pause, playing, t } = anim
  useEffect(() => {
    if (playing && t >= RUN) pause()
  }, [playing, t, pause])

  const once = () => {
    stop()
    setDone([...trail, nudge(now, step.size)])
  }
  const keep = () => {
    if (running) return stop()
    if (still) return setDone([...trail, ...train(now, step.size, JUMP).slice(1)])
    setDone(trail)
    setRun(train(now, step.size, RUN))
    anim.goto(0)
    anim.play()
  }

  return (
    <Widget id="nudge-the-dials" title="Let the computer turn the dials" ref={anim.ref}>
      <p className="l04-task">A bad line to start with. Press “Nudge once” a few times, then let it keep going.</p>
      <div className="btnrow l04-buttons">
        <button type="button" className="btn" onClick={once}>
          Nudge once
        </button>
        <button type="button" className={running ? 'btn on' : 'btn'} onClick={keep}>
          {running ? 'Stop' : still ? `Nudge ${JUMP} times` : 'Keep nudging'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            anim.reset()
            setRun(undefined)
            setDone([START])
          }}
        >
          Start over
        </button>
      </div>
      <label className="l04-slider">
        <span>Step size</span>
        <input
          type="range"
          min={0}
          max={STEPS.length - 1}
          step={1}
          value={size}
          aria-label="Step size"
          aria-valuetext={step.name}
          onChange={(e) => {
            stop()
            setSize(Number(e.target.value))
          }}
        />
        <b className="l04-step-name">{step.name}</b>
      </label>
      <p className="l04-note">Before you try “tiny” and “huge” (start over for each), guess: which one gets there sooner?</p>
      <p className="l04-count">
        Nudges so far: <b data-testid="nudges">{trail.length - 1}</b>
      </p>
      <Meter dials={now} />
      <History values={trail.map(wrongness)} />
      <DialChart dials={now} />
    </Widget>
  )
}
