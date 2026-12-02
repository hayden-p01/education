import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { StripPlot } from './plots'
import { N_COLS, SPECTRA, ratios, specOf, type SpecId } from './sketch'

const K = 5
const P = 5
const DRAWS = 10
const BARS = 12
const W = 460
const H = 190
const LOGMIN = -16

export function PowerIter() {
  const [spec, setSpec] = useState<SpecId>('plateau')
  const [q, setQ] = useState(0)
  const [qr, setQr] = useState(true)
  const anim = useSweep({ from: 0, to: 4, steps: 4, value: q, setValue: setQ })
  const qi = Math.round(q)
  const data = useMemo(() => [0, 1, 2, 3, 4].map((qq) => ratios(spec, { k: K, p: P, q: qq, stable: qr }, DRAWS)), [spec, qr])
  const s = useMemo(() => specOf(spec, N_COLS), [spec])
  // effective spectrum after q power iterations, relative to the top one; round-off cannot see below 1e-16
  const eff = Array.from({ length: BARS }, (_, i) => Math.pow(s[i] / s[0], 2 * qi + 1))
  const bw = (W - 52) / BARS
  const hOf = (v: number) => ((Math.max(LOGMIN, Math.log10(Math.max(v, 1e-300))) - LOGMIN) / -LOGMIN) * (H - 58)
  const col = data[qi].slice().sort((a, b) => a - b)
  return (
    <Widget title="Power iterations sharpen the sketch" id="a4-power">
      <Controls anim={anim}>
        <Select label="spectrum of A" value={spec} options={(Object.keys(SPECTRA) as SpecId[]).map((id) => ({ value: id, label: SPECTRA[id].label }))} onChange={(v) => setSpec(v as SpecId)} />
        <Slider label="power iterations q" min={0} max={4} step={1} value={qi} onChange={setQ} />
        <Toggle label="QR between multiplications" checked={qr} onChange={setQr} />
      </Controls>
      <svg className="a4-svg" viewBox={`0 0 ${W} ${H + 5}`} role="img" aria-label={`Bars of the effective spectrum, the singular values of A raised to the power ${2 * qi + 1} and divided by the top one, on a log scale with a floor at 1e-16.`}>
        {[0, -4, -8, -12, -16].map((e) => (
          <g key={e}>
            <line className="a4-grid" x1={44} x2={W - 8} y1={H - 30 - hOf(10 ** e)} y2={H - 30 - hOf(10 ** e)} />
            <text className="a4-tick" x={40} y={H - 26 - hOf(10 ** e)} textAnchor="end">{e === 0 ? '1' : `1e${e}`}</text>
          </g>
        ))}
        <line className="a4-floor" x1={44} x2={W - 8} y1={H - 30 - hOf(1e-16)} y2={H - 30 - hOf(1e-16)} />
        {eff.map((v, i) => (
          <rect key={i} className={i < K ? 'a4-bar' : 'a4-bar-tail'} x={48 + i * bw} y={H - 30 - hOf(v)} width={bw - 4} height={Math.max(1, hOf(v))} />
        ))}
        <line className="a4-cut" x1={48 + K * bw - 2} x2={48 + K * bw - 2} y1={8} y2={H - 30} />
        {eff.map((_, i) => (i % 2 === 0 ? <text key={i} className="a4-tick" x={48 + i * bw + bw / 2 - 2} y={H - 14} textAnchor="middle">{i + 1}</text> : null))}
        <text className="a4-ttl" x={W / 2} y={H - 1} textAnchor="middle">singular value index i</text>
      </svg>
      <StripPlot labels={['0', '1', '2', '3', '4']} data={data} now={qi} height={170} xTitle="power iterations q" />
      <Readout live>
        <div>
          bars: (σᵢ/σ₁)^{2 * qi + 1}, k = {K}, p = {P}. The dashed line is double-precision round-off, 1e-16.
        </div>
        <div>
          error / σ₆ at q = {qi}: median {fmt(col[Math.floor(col.length / 2)])}, worst {fmt(col[col.length - 1])}; {qi === 0 ? 'one pass over A' : `${2 * qi + 1} products with A or Aᵀ`}
        </div>
      </Readout>
    </Widget>
  )
}
