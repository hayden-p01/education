import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { StripPlot } from './plots'
import { N_COLS, SPECTRA, ratios, type SpecId } from './sketch'

const P_MAX = 20
const DRAWS = 10

export function Oversampling() {
  const [spec, setSpec] = useState<SpecId>('fast')
  const [k, setK] = useState(5)
  const [p, setP] = useState(0)
  const anim = useSweep({ from: 0, to: P_MAX, steps: 10, value: p, setValue: setP })
  const pi = Math.round(p)
  // every p from 0 to 20, DRAWS random sketches each; recomputed only when the spectrum or k changes
  const data = useMemo(() => Array.from({ length: P_MAX + 1 }, (_, pp) => (k + pp <= N_COLS ? ratios(spec, { k, p: pp, q: 0, stable: true }, DRAWS) : [])), [spec, k])
  const col = data[pi] ?? []
  const sorted = col.slice().sort((a, b) => a - b)
  return (
    <Widget title="Oversampling and the error" id="a4-oversampling">
      <Controls anim={anim}>
        <Select label="spectrum of A" value={spec} options={(Object.keys(SPECTRA) as SpecId[]).map((id) => ({ value: id, label: SPECTRA[id].label }))} onChange={(v) => setSpec(v as SpecId)} />
        <Slider label="target rank k" min={1} max={8} step={1} value={k} onChange={setK} />
        <Slider label="oversampling p" min={0} max={P_MAX} step={1} value={pi} onChange={setP} />
      </Controls>
      <StripPlot labels={Array.from({ length: P_MAX + 1 }, (_, i) => String(i))} data={data} now={pi} xTitle="oversampling p" />
      <Readout live>
        <div>
          ℓ = k + p = {k + pi} sketch columns, A is 50 × {N_COLS}; {DRAWS} random Ω per column of dots
        </div>
        <div>
          error ‖A − A_rand‖₂ / σ_{'{k+1}'}: median {col.length ? fmt(sorted[Math.floor(sorted.length / 2)]) : 'n/a'}, worst {col.length ? fmt(sorted[sorted.length - 1]) : 'n/a'} (1 is the best possible)
        </div>
      </Readout>
    </Widget>
  )
}
