import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { aliasFrequency, blurGain, isAliased } from './aliasing'
import './widgets.css'

const W = 400
const X0 = 28
const X1 = 392
const SPAN = 8 // units shown
const PY = 80 // plot centre
const PA = 64 // plot half height
const SY = 238 // spectrum baseline
const FMAX = 8
const px = (x: number) => X0 + ((X1 - X0) * x) / SPAN
const fx = (f: number) => X0 + ((X1 - X0) * f) / FMAX

export function AliasingExplorer() {
  const [f, setF] = useState(0.9)
  const [fs, setFs] = useState(1)
  const [blur, setBlur] = useState(false)
  const anim = useSweep({ from: 0, to: 2, steps: 100, value: f, setValue: setF })
  const fa = aliasFrequency(f, fs)
  const aliased = isAliased(f, fs)
  const amp = blur ? blurGain(f, fs) : 1
  const wave = (g: number) => {
    const pts: string[] = []
    for (let i = 0; i <= 480; i++) {
      const x = (SPAN * i) / 480
      pts.push(`${px(x).toFixed(1)},${(PY - PA * amp * Math.cos(2 * Math.PI * g * x)).toFixed(1)}`)
    }
    return pts.join(' ')
  }
  const trueD = useMemo(() => wave(f), [f, amp]) // eslint-disable-line react-hooks/exhaustive-deps
  const aliasD = useMemo(() => wave(fa), [fa, amp]) // eslint-disable-line react-hooks/exhaustive-deps
  const n = Math.floor(SPAN * fs + 1e-9)
  const dots = Array.from({ length: n + 1 }, (_, i) => i / fs)
  const reps: number[] = []
  for (let k = 0; k * fs - f <= FMAX; k++) {
    for (const v of [f + k * fs, -f + k * fs]) if (v > 1e-9 && v <= FMAX && Math.abs(v - f) > 1e-9) reps.push(v)
  }

  return (
    <Widget title="Aliasing explorer" id="aliasing-explorer">
      <div className="alx">
        <Controls anim={anim} label="Frequency sweep controls">
          <Slider label="signal f" min={0} max={2} step={0.02} value={f} onChange={setF} unit="cyc/unit" />
          <Slider label="sampling fs" min={1} max={8} step={1} value={fs} onChange={setFs} unit="samples/unit" />
          <Toggle label="pre-blur" checked={blur} onChange={setBlur} />
        </Controls>
        <svg viewBox={`0 0 ${W} 270`} role="img" aria-label="A sinusoid, its samples, the lowest-frequency sinusoid through the samples, and a frequency spectrum with replicas">
          <line className="alx-grid" x1={X0} x2={X1} y1={PY} y2={PY} />
          <line className="alx-axis" x1={X0} x2={X0} y1={PY - PA - 4} y2={PY + PA + 4} />
          <polyline className="alx-true" points={trueD} />
          <polyline className="alx-alias" points={aliasD} />
          {dots.map((x) => (
            <circle key={x} className="alx-dot" cx={px(x)} cy={PY - PA * amp * Math.cos(2 * Math.PI * f * x)} r={3} />
          ))}
          <rect className="alx-band" x={fx(0)} y={168} width={fx(fs / 2) - fx(0)} height={SY - 168} />
          <line className="alx-axis" x1={X0} x2={X1} y1={SY} y2={SY} />
          {reps.map((v) => (
            <line key={v} className="alx-rep" x1={fx(v)} x2={fx(v)} y1={SY} y2={SY - 34 * amp - 4} />
          ))}
          <line className="alx-spec-true" x1={fx(f)} x2={fx(f)} y1={SY} y2={SY - 34 * amp - 4} />
          <line className="alx-spec-alias" x1={fx(fa)} x2={fx(fa)} y1={SY} y2={SY + 8} />
          {[0, 2, 4, 6, 8].map((v) => (
            <text key={v} className="alx-t" x={fx(v)} y={SY + 20} textAnchor="middle">{v}</text>
          ))}
        </svg>
        <p className="alx-cap">
          Top: position in units, 0 to {SPAN}. Solid: the signal. Dashed: the alias through the samples. Bottom: frequency in cycles per unit. Shaded: the Nyquist band 0 to fs/2. Grey: the spectrum replicas.
        </p>
        <Readout live>
          f = {f.toFixed(2)}, fs = {fs}, Nyquist fs/2 = {(fs / 2).toFixed(2)}
          <br />
          alias frequency = {fa.toFixed(2)} cycles/unit,{' '}
          <span className={aliased ? 'alx-aliased' : undefined}>{aliased ? 'aliased (f is above Nyquist)' : 'not aliased'}</span>
          <br />
          amplitude = {amp.toFixed(2)}
          {blur ? ` (Gaussian blur, sigma = ${(0.5 / fs).toFixed(2)})` : ' (no blur)'}
        </Readout>
      </div>
    </Widget>
  )
}
