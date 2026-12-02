import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { RING_R, memoStats, sampleOde, trainingPoints } from './memo'

const W = 460
const H = 300
const S = 72
const X = (x: number) => W / 2 + x * S
const Y = (y: number) => H / 2 - y * S
const TRAIN = trainingPoints()

/** Exact empirical denoiser versus a smoothed one, on 12 training points. */
export function MemorizeOrGeneralize() {
  const [h, setH] = useState(0.25)
  const [exact, setExact] = useState(false)
  const anim = useSweep({ from: 0, to: 0.6, steps: 6, value: h, setValue: setH })
  const hEff = exact ? 0 : h
  const pts = useMemo(() => sampleOde(TRAIN, hEff, 200, 40, 1), [hEff])
  const st = useMemo(() => memoStats(TRAIN, pts), [pts])
  return (
    <Widget title="Memorize or generalize" id="memorize-or-generalize">
      <Controls anim={anim} label="Kernel width sweep">
        <Slider label="smoothing width h" min={0} max={0.6} step={0.05} value={h} onChange={setH} />
        <Toggle label="exact empirical denoiser (ignores h)" checked={exact} onChange={setExact} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Twelve training points on a ring and 200 ODE samples. ${(100 * st.nearFraction).toFixed(0)} percent of samples land within 0.15 of a training point.`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto' }}>
        <rect className="s-panel" x={0} y={0} width={W} height={H} rx={6} />
        <circle className="s-dash" cx={X(0)} cy={Y(0)} r={RING_R * S} fill="none" />
        {pts.map((p, i) => (X(p[0]) > 2 && X(p[0]) < W - 2 && Y(p[1]) > 2 && Y(p[1]) < H - 2 ? <circle key={i} className="s-acc" cx={X(p[0])} cy={Y(p[1])} r={2.6} /> : null))}
        {TRAIN.map((c, i) => (
          <rect key={`c${i}`} className="s-heat" x={X(c[0]) - 4} y={Y(c[1]) - 4} width={8} height={8} />
        ))}
      </svg>
      <Readout live>
        denoiser: {exact || h === 0 ? 'exact (the loss minimizer on 12 points)' : `smoothed, width h = ${h.toFixed(2)}`}<br />
        samples within 0.15 of a training point: {(100 * st.nearFraction).toFixed(0)}%   mean distance to nearest training point: {st.meanNearest.toFixed(2)}<br />
        mean distance from the data ring: {st.radialError.toFixed(2)}
      </Readout>
    </Widget>
  )
}
