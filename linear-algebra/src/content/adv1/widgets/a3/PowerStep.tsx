import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { track } from './powerTrack'

const STEPS = 80
const W = 440
const H = 270
const X0 = 50
const X1 = 424
const Y0 = 230
const Y1 = 26
const LO = 2
const HI = 7
const px = (t: number) => X0 + ((X1 - X0) * t) / STEPS
const py = (v: number) => Y0 - ((Y0 - Y1) * (Math.max(LO, Math.min(HI, v)) - LO)) / (HI - LO)

export function PowerStep() {
  const [step, setStep] = useState(40)
  const [iters, setIters] = useState(1)
  const [fresh, setFresh] = useState(false)
  const anim = useSweep({ from: 0, to: STEPS, steps: 16, value: step, setValue: setStep })
  const tr = useMemo(() => track(iters, fresh, STEPS), [iters, fresh])
  const k = Math.round(step)
  const path = (a: number[]) => a.slice(0, k + 1).map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ')
  const err = Math.abs(tr.est[k] - tr.truth[k]) / tr.truth[k]
  return (
    <Widget title="One power step per training step" id="a3-power">
      <Controls anim={anim}>
        <Slider label="training step" min={0} max={STEPS} step={1} value={step} onChange={setStep} />
        <Slider label="power rounds per step" min={1} max={5} step={1} value={iters} onChange={setIters} />
        <Toggle label="restart from a fresh random u every step" checked={fresh} onChange={setFresh} />
      </Controls>
      <svg className="a3-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`True largest singular value ${fmt(tr.truth[k])} and its power iteration estimate ${fmt(tr.est[k])} at training step ${k}.`}>
        {[2, 3, 4, 5, 6, 7].map((v) => (
          <g key={v}>
            <line className="a3-grid" x1={X0} x2={X1} y1={py(v)} y2={py(v)} />
            <text className="a3-tick" x={X0 - 6} y={py(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {[0, 20, 40, 60, 80].map((t) => (
          <text key={t} className="a3-tick" x={px(t)} y={Y0 + 18} textAnchor="middle">
            {t}
          </text>
        ))}
        <text className="a3-tick" x={X1} y={Y0 + 34} textAnchor="end">
          training step
        </text>
        <polyline className="a3-curve a3-bound" points={path(tr.truth)} />
        <polyline className="a3-curve a3-worst" points={path(tr.est)} />
        <line className="a3-mark" x1={px(k)} x2={px(k)} y1={Y1} y2={Y0} />
        <circle className="a3-dot a3-dot-bound" cx={px(k)} cy={py(tr.truth[k])} r={5} />
        <circle className="a3-dot" cx={px(k)} cy={py(tr.est[k])} r={4} />
        <text className="a3-lab a3-lab-bound" x={X0 + 8} y={Y1 + 12}>
          true σ₁ (full SVD)
        </text>
        <text className="a3-lab a3-lab-worst" x={X0 + 168} y={Y1 + 12}>
          power estimate
        </text>
      </svg>
      <Readout live>
        <div>
          step {k}: true σ₁ = {fmt(tr.truth[k], 3)}, estimate = {fmt(tr.est[k], 3)}
        </div>
        <div>
          relative error {(100 * err).toFixed(1)}%, so the normalized layer has norm {fmt(tr.truth[k] / tr.est[k], 3)}
        </div>
      </Readout>
    </Widget>
  )
}
