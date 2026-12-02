import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { K, CLUSTERS, RECORD_EVERY, TOTAL_STEPS, runDino, verdict } from './dino'

const PX0 = 34
const PX1 = 420
const PY0 = 12
const PY1 = 112
const YMAX = Math.log(K)
const xs = (step: number) => PX0 + ((PX1 - PX0) * step) / TOTAL_STEPS
const ys = (h: number) => PY1 - ((PY1 - PY0) * h) / YMAX

export function CollapseSandbox() {
  const [center, setCenter] = useState(true)
  const [sharpen, setSharpen] = useState(true)
  const [stopGrad, setStopGrad] = useState(true)
  const [momentum, setMomentum] = useState(0.99)
  const [step, setStep] = useState(TOTAL_STEPS)
  const anim = useSweep({ from: 0, to: TOTAL_STEPS, steps: TOTAL_STEPS / RECORD_EVERY, value: step, setValue: (v) => setStep(Math.round(v / RECORD_EVERY) * RECORD_EVERY) })
  const frames = useMemo(() => runDino({ center, sharpen, stopGrad, momentum }), [center, sharpen, stopGrad, momentum])
  const f = frames[Math.min(frames.length - 1, Math.round(step / RECORD_EVERY))]
  const v = verdict(f)
  const line = (key: 'perSample' | 'marginal') => frames.map((fr) => `${xs(fr.step).toFixed(1)},${ys(fr[key]).toFixed(1)}`).join(' ')
  const smax = Math.max(...f.spectrum, 1e-9)
  return (
    <Widget title="Collapse sandbox" id="collapse-sandbox">
      <div className="cs">
        <Controls anim={anim} label="Training step sweep controls">
          <Toggle label="centering" checked={center} onChange={setCenter} />
          <Toggle label="sharpening (teacher temperature 0.04)" checked={sharpen} onChange={setSharpen} />
          <Toggle label="stop-gradient on teacher" checked={stopGrad} onChange={setStopGrad} />
          <Slider label="teacher EMA momentum" min={0.9} max={0.999} step={0.001} value={momentum} onChange={setMomentum} />
          <Slider label="training step" min={0} max={TOTAL_STEPS} step={RECORD_EVERY} value={step} onChange={setStep} />
        </Controls>
        <svg viewBox="0 0 440 262" role="img" aria-label="Top: two entropy curves over training. Bottom left: mean teacher probability for each of 3 clusters over 8 output dimensions. Bottom right: singular value spectrum of the teacher outputs.">
          <line className="cs-axis" x1={PX0} x2={PX0} y1={PY0} y2={PY1} />
          <line className="cs-axis" x1={PX0} x2={PX1} y1={PY1} y2={PY1} />
          <text className="cs-t" x={PX0 - 4} y={PY0 + 8} textAnchor="end">2.1</text>
          <text className="cs-t" x={PX0 - 4} y={PY1} textAnchor="end">0</text>
          <polyline className="cs-l1" points={line('perSample')} />
          <polyline className="cs-l2" points={line('marginal')} />
          <line className="cs-now" x1={xs(f.step)} x2={xs(f.step)} y1={PY0} y2={PY1} />
          <line className="cs-l1" x1={PX0 + 8} x2={PX0 + 26} y1={PY0 + 8} y2={PY0 + 8} />
          <text className="cs-t" x={PX0 + 32} y={PY0 + 12}>per-sample entropy</text>
          <line className="cs-l2" x1={PX0 + 8} x2={PX0 + 26} y1={PY0 + 24} y2={PY0 + 24} />
          <text className="cs-t" x={PX0 + 32} y={PY0 + 28}>entropy of the mean</text>
          <text className="cs-t" x={PX1} y={PY1 + 14} textAnchor="end">step {TOTAL_STEPS}</text>
          <text className="cs-t" x={PX0} y={142}>teacher output by cluster</text>
          {f.clusterProbs.map((row, ci) =>
            row.map((p, k) => <rect key={`${ci}-${k}`} className="cs-cell" x={PX0 + k * 21} y={150 + ci * 21} width={20} height={20} style={{ fillOpacity: Math.min(1, 0.06 + p) }} />),
          )}
          {Array.from({ length: CLUSTERS }, (_, ci) => (
            <text key={ci} className="cs-t" x={PX0 - 4} y={165 + ci * 21} textAnchor="end">c{ci + 1}</text>
          ))}
          <text className="cs-t" x={250} y={142}>output spectrum</text>
          {f.spectrum.map((s, i) => (
            <rect key={i} className="cs-bar" x={250 + i * 21} y={226 - 70 * (s / smax)} width={17} height={Math.max(1, 70 * (s / smax))} />
          ))}
          <text className="cs-t" x={250} y={244}>singular values, sorted</text>
        </svg>
        <Readout live>
          step {f.step}: per-sample entropy {f.perSample.toFixed(2)}, entropy of the mean {f.marginal.toFixed(2)} (max {YMAX.toFixed(2)})
          <br />
          effective rank {f.effRank.toFixed(1)} of {K}, healthy target for the mean is ln {CLUSTERS} = {Math.log(CLUSTERS).toFixed(2)}
          <br />
          verdict: <span className={v === 'healthy' ? 'cs-good' : 'cs-bad'}>{v}</span>
        </Readout>
      </div>
    </Widget>
  )
}
