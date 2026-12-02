import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { analyticSlope, fdCurve, fdPoint, makeLab } from './m15aMath'

const X0 = 52
const X1 = 462
const Y0 = 12
const Y1 = 196
const px = (logh: number) => X0 + ((logh + 10) / 10) * (X1 - X0)
const py = (rel: number) => {
  const l = Math.max(-12, Math.min(1, Math.log10(Math.max(rel, 1e-300))))
  return Y1 - ((l + 12) / 13) * (Y1 - Y0)
}
const sci = (v: number) => v.toExponential(1)

/** Gradient check lab: relative error of one-sided and central differences against step size. */
export function GradcheckLab() {
  const lab = useMemo(() => makeLab(), [])
  const [logh, setLogh] = useState(-5)
  const [f32, setF32] = useState(false)
  const [bug, setBug] = useState(false)
  const anim = useSweep({ from: -10, to: 0, steps: 20, value: logh, setValue: setLogh })
  const curve = useMemo(() => fdCurve(lab, f32, bug), [lab, f32, bug])
  const p = fdPoint(lab, logh, f32, bug)
  const a = analyticSlope(lab, bug)
  const line = (key: 'relCentral' | 'relOne') => curve.map((c) => `${px(c.logh).toFixed(1)},${py(c[key]).toFixed(1)}`).join(' ')
  const verdict = p.relCentral < 1e-6 ? 'agree' : p.relCentral < 1e-3 ? 'close but not tight' : 'MISMATCH'

  return (
    <Widget title="Gradient check lab" id="m15a-gradcheck" ref={anim.ref}>
      <Controls anim={anim} label="Sweep the step h from 1e-10 to 1">
        <Slider label="log₁₀ h" min={-10} max={0} step={0.5} value={logh} onChange={setLogh} />
        <Toggle label="float32 arithmetic" checked={f32} onChange={setF32} />
        <Toggle label="Plant a 1% bug in the gradient" checked={bug} onChange={setBug} />
      </Controls>
      <svg className="m15a-svg" viewBox="0 0 480 240" role="img" aria-label={`Relative error of central and one-sided differences against the step h. The chosen step is 1e${logh}. Central error ${sci(p.relCentral)}, one-sided error ${sci(p.relOne)}.`}>
        {[-12, -8, -4, 0].map((l) => (
          <g key={`y${l}`}>
            <line className="m15a-grid" x1={X0} x2={X1} y1={py(10 ** l)} y2={py(10 ** l)} />
            <text className="m15a-tick" x={X0 - 6} y={py(10 ** l) + 4} textAnchor="end">{`1e${l}`}</text>
          </g>
        ))}
        {[-10, -8, -6, -4, -2, 0].map((l) => (
          <text key={`x${l}`} className="m15a-tick" x={px(l)} y={216} textAnchor="middle">{`1e${l}`}</text>
        ))}
        <text className="m15a-tick" x={(X0 + X1) / 2} y={236} textAnchor="middle">step h</text>
        <polyline className="m15a-line-one" points={line('relOne')} />
        <polyline className="m15a-line-cen" points={line('relCentral')} />
        <line className="m15a-mark" x1={px(logh)} x2={px(logh)} y1={Y0} y2={Y1} />
        <circle className="m15a-dot-cen" cx={px(logh)} cy={py(p.relCentral)} r={5} />
        <circle className="m15a-dot-one" cx={px(logh)} cy={py(p.relOne)} r={5} />
      </svg>
      <p className="m15a-legend">
        <span className="m15a-key-cen">central</span> and <span className="m15a-key-one">one-sided</span> relative error (log scale, floor 1e-12).
      </p>
      <Readout live>
        <div className="m15a-pre">
          {`h = 1e${logh},  ${f32 ? 'float32' : 'float64'},  gradient ${bug ? 'has a 1% bug' : 'is correct'}\n`}
          {`analytic slope <∇L, v> = ${a.toPrecision(8)}\n`}
          {`central estimate  ${p.central.toPrecision(8)}   rel. error ${sci(p.relCentral)}\n`}
          {`one-sided estimate ${p.oneSided.toPrecision(8)}   rel. error ${sci(p.relOne)}\n`}
          {`verdict (central): ${verdict}`}
        </div>
      </Readout>
    </Widget>
  )
}
