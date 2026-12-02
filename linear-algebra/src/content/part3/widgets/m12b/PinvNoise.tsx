import { useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, useSweep } from '../../../../components'
import { PINV_C, PINV_SIGMA, pinvSolve } from './m12bMath'

const W = 480
const H = 230
const X0 = 150 // zero line
const RANGE = 4 // the axis shows -4 .. 4
const K = 140 / RANGE // px per unit, bars reach at most 140 px to the right or left of X0 (clipped)
const ROW = 46

const cutoffOf = (e: number) => (e <= -4 ? 0 : 10 ** e)

/** Bars for (u_i^T b) / sigma_i on a 4 x 4 system with singular values 3, 1, 0.1, 0.003. */
export function PinvNoise() {
  const [noise, setNoise] = useState(0.001)
  const [cutExp, setCutExp] = useState(-4) // log10 of the cutoff, -4 means "keep all"
  const anim = useSweep({ from: 0, to: 0.03, steps: 15, value: noise, setValue: (v) => setNoise(Math.round(v * 1000) / 1000) })
  const cutoff = cutoffOf(cutExp)
  const r = pinvSolve(noise, cutoff)
  const clip = (v: number) => Math.max(-RANGE, Math.min(RANGE, v))

  return (
    <Widget title="Noise in b, and the pseudo-inverse" id="m12b-pinv-noise" ref={anim.ref}>
      <Controls anim={anim} label="Raise the noise in b">
        <Slider label="Noise in b" min={0} max={0.03} step={0.001} value={noise} onChange={setNoise} />
        <Slider label="Cutoff exponent (σ below 10^e are dropped)" min={-4} max={0.5} step={0.5} value={cutExp} onChange={setCutExp} format={(v) => (v <= -4 ? 'off' : `10^${fmt(v, 1)}`)} />
      </Controls>
      <svg className="m12b-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Four bars, one per singular direction, showing the coefficient of the solution. The true value is 1 in every direction. With noise ${fmt(noise, 3)} the solution is off by ${fmt(r.error, 2)}.`}>
        <line className="m12b-axis" x1={X0} y1={18} x2={X0} y2={H - 26} />
        {[-RANGE, RANGE].map((t) => (
          <text key={t} className="m12b-tick" x={X0 + t * K} y={H - 8} textAnchor="middle">
            {t > 0 ? `+${t}` : `${t}`}
          </text>
        ))}
        <text className="m12b-tick" x={X0} y={H - 8} textAnchor="middle">
          0
        </text>
        {PINV_SIGMA.map((sg, i) => {
          const y = 22 + i * ROW
          const c = r.contrib[i]
          const shown = r.kept[i] ? c : 0
          const v = clip(shown)
          const x = v >= 0 ? X0 : X0 + v * K
          return (
            <g key={i}>
              <text className="m12b-tick" x={6} y={y + 18} textAnchor="start">
                {`σ${i + 1} = ${sg}`}
              </text>
              <rect className={r.kept[i] ? (Math.abs(c - PINV_C[i]) > 0.5 ? 'm12b-bar-heat' : 'm12b-bar-keep') : 'm12b-bar-drop'} x={x} y={y} width={Math.abs(v) * K} height={26} />
              <line className="m12b-truth" x1={X0 + PINV_C[i] * K} y1={y - 3} x2={X0 + PINV_C[i] * K} y2={y + 29} />
              {!r.kept[i] && (
                <text className="m12b-tick" x={X0 + 8} y={y + 18}>
                  dropped
                </text>
              )}
              {r.kept[i] && Math.abs(c) > RANGE && (
                <text className="m12b-lab m12b-lab-h" x={c > 0 ? W - 8 : 8} y={y + 18} textAnchor={c > 0 ? 'end' : 'start'}>
                  {`${fmt(c, 1)} off scale`}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <Readout live>
        <div className="m12b-pre">
          {`b = A x_true + noise × (fixed direction);  x_true has coefficient 1 in every direction (green tick)\n`}
          {`contributions (uᵢᵀb)/σᵢ: ${r.contrib.map((c) => fmt(c, 2)).join(', ')}\n`}
          {`error ‖x̂ − x_true‖ = ${fmt(r.error, 2)},  ‖x̂‖ = ${fmt(r.norm, 2)},  residual ‖Ax̂ − b‖ = ${fmt(r.residual, 4)}`}
        </div>
      </Readout>
    </Widget>
  )
}
