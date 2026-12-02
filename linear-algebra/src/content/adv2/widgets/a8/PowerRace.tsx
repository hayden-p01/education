import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { SPECTRA, powerRace, type SpectrumId } from './iter'

const W = 480
const H = 290
const X0 = 54
const X1 = 462
const Y0 = 24
const Y1 = 232
const K = 60
const px = (k: number) => X0 + ((X1 - X0) * k) / K
const py = (e: number) => Y0 + ((Y1 - Y0) * -Math.log10(Math.min(1, Math.max(1e-16, e)))) / 16

const line = (ys: number[], upto: number) => ys.slice(0, upto + 1).map((e, k) => `${px(k).toFixed(1)},${py(e).toFixed(1)}`).join(' ')

export function PowerRace() {
  const [spec, setSpec] = useState<SpectrumId>('clustered')
  const [shift, setShift] = useState(0)
  const [showK, setShowK] = useState(true)
  const [k, setK] = useState(0)
  const anim = useSweep({ from: 0, to: K, steps: K, value: k, setValue: setK, intervalMs: 90 })
  const kk = Math.round(k)

  const data = useMemo(() => powerRace(spec, shift, K), [spec, shift])
  const r = data.ratio
  const ref1 = useMemo(() => data.vec.map((_, i) => Math.max(1e-16, data.vec[0] * Math.pow(r, i))), [data, r])
  const ref2 = useMemo(() => data.ray.map((_, i) => Math.max(1e-16, data.ray[0] * Math.pow(r, 2 * i))), [data, r])
  const digits = r >= 1 ? Infinity : Math.log(10) / -Math.log(r)

  return (
    <Widget title="Power iteration races" id="a8-power">
      <Controls anim={anim}>
        <Select label="Spectrum" value={spec} options={SPECTRA} onChange={setSpec} />
        <Slider label="Shift σ (use A − σI)" min={0} max={0.9} step={0.05} value={shift} onChange={setShift} />
        <Toggle label="Add Krylov (Lanczos)" checked={showK} onChange={setShowK} />
        <Slider label="Iteration k" min={0} max={K} step={1} value={k} onChange={setK} />
      </Controls>
      <svg className="a8-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Error on a log scale against iteration for power iteration, the Rayleigh quotient and Lanczos, with the predicted slopes as dashed lines.">
        {[0, 4, 8, 12, 16].map((d) => (
          <g key={d}>
            <line className="a8-grid" x1={X0} x2={X1} y1={py(Math.pow(10, -d))} y2={py(Math.pow(10, -d))} />
            <text className="a8-tick" x={X0 - 6} y={py(Math.pow(10, -d)) + 4} textAnchor="end">
              {d === 0 ? '1' : `1e-${d}`}
            </text>
          </g>
        ))}
        {[0, 20, 40, 60].map((t) => (
          <text key={t} className="a8-tick" x={px(t)} y={Y1 + 20} textAnchor="middle">
            {t}
          </text>
        ))}
        <polyline className="a8-c-ref" points={line(ref1, K)} />
        <polyline className="a8-c-ref2" points={line(ref2, K)} />
        <polyline className="a8-c-vec" points={line(data.vec, kk)} />
        <polyline className="a8-c-ray" points={line(data.ray, kk)} />
        {showK && <polyline className="a8-c-kry" points={line(data.kry, kk)} />}
        <line className="a8-mark" x1={px(kk)} x2={px(kk)} y1={Y0} y2={Y1} />
        <text className="a8-lab-acc" x={X0 + 4} y={Y1 + 42}>
          vector
        </text>
        <text className="a8-lab-heat" x={X0 + 74} y={Y1 + 42}>
          R(v)
        </text>
        <text className="a8-lab-ok" x={X0 + 130} y={Y1 + 42}>
          Lanczos
        </text>
        <text className="a8-ax" x={X1} y={Y1 + 42} textAnchor="end">
          iteration k
        </text>
      </svg>
      <Readout live>
        <div>
          ratio |μ₂/μ₁| = {r.toFixed(3)} for the eigenvalues of A − σI, so each digit costs about {Number.isFinite(digits) ? digits.toFixed(0) : 'forever'} steps
        </div>
        <div>
          at k = {kk}: vector error {data.vec[kk].toExponential(1)} (dashed line {ref1[kk].toExponential(1)}), R(v) error {data.ray[kk].toExponential(1)} (dotted line {ref2[kk].toExponential(1)}), Lanczos {data.kry[kk].toExponential(1)}
        </div>
      </Readout>
    </Widget>
  )
}
