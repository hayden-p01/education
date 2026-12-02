import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { distanceToNearestMode, irreducibleMse, makeData, regressorOutput, sampler } from './twoModes'

const W = 460
const H = 260
type Who = 'both' | 'regressor' | 'sampler'

/** Two futures per input: the MSE regressor sits between them, the sampler picks one. */
export function MeanVsSamples() {
  const [sep, setSep] = useState(1.2)
  const [pPlus, setPPlus] = useState(0.5)
  const [who, setWho] = useState<Who>('both')
  const [seed, setSeed] = useState(1)
  const anim = useSweep({ from: 0, to: 2, steps: 10, value: sep, setValue: setSep })
  const data = useMemo(() => makeData(sep, pPlus, 3), [sep, pPlus])
  const draws = useMemo(() => sampler(sep, pPlus, seed), [sep, pPlus, seed])
  const r = regressorOutput(sep, pPlus)
  const X = (x: number) => 20 + x * (W - 40)
  const Y = (y: number) => H / 2 - y * 75
  return (
    <Widget title="Mean versus samples" id="mean-versus-samples">
      <Controls anim={anim} label="Separation sweep">
        <Slider label="mode separation" min={0} max={2} step={0.05} value={sep} onChange={setSep} />
        <Slider label="P(upper mode)" min={0.5} max={0.95} step={0.05} value={pPlus} onChange={setPPlus} />
        <Select label="Show" value={who} options={[{ value: 'both', label: 'regressor and sampler' }, { value: 'regressor', label: 'MSE regressor only' }, { value: 'sampler', label: 'sampler only' }]} onChange={setWho} />
        <button type="button" className="btn" onClick={() => setSeed((s) => s + 1)}>Draw again</button>
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Training data with two possible values of y for each x, separated by ${sep.toFixed(2)}. The regressor line sits at ${r.toFixed(2)}.`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto' }}>
        <rect className="s-panel" x={0} y={0} width={W} height={H} rx={6} />
        <line className="s-grid" x1={20} y1={Y(0)} x2={W - 20} y2={Y(0)} />
        {data.map((d, i) => (
          <circle key={i} className="s-mute" cx={X(d.x)} cy={Y(d.y)} r={2} />
        ))}
        {who !== 'regressor' && draws.map((d, i) => <circle key={`s${i}`} className="s-ok" cx={X(d.x)} cy={Y(d.y)} r={2.6} />)}
        {who !== 'sampler' && <line className="s-lineheat" x1={20} y1={Y(r)} x2={W - 20} y2={Y(r)} strokeWidth={3} />}
        <text className="t t-s" x={24} y={16}>y</text>
        <text className="t t-s" x={W - 20} y={H - 8} textAnchor="end">x</text>
      </svg>
      <Readout live>
        regressor output = {r.toFixed(2)} for every x   distance to the nearest real value = {distanceToNearestMode(sep, pPlus).toFixed(2)}<br />
        irreducible MSE = sep^2 p (1 - p) = {irreducibleMse(sep, pPlus).toFixed(2)}   sampler: every draw is a real value, MSE would be about {(2 * irreducibleMse(sep, pPlus)).toFixed(2)}
      </Readout>
    </Widget>
  )
}
