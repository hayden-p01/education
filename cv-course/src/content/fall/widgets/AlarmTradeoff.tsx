import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../components'
import { curve, evaluate, makeData, peakHist } from './alarm'

const BUDGET = 1 // false alarms per camera-day
const FA_LO = 0.01
const FA_HI = 100
const lx = (fa: number) => Math.log10(Math.max(FA_LO, Math.min(FA_HI, fa)) / FA_LO) / Math.log10(FA_HI / FA_LO)

export function AlarmTradeoff() {
  const data = useMemo(() => makeData(), [])
  const [thr, setThr] = useState(0.5)
  const [K, setK] = useState(2)
  const [N, setN] = useState(4)
  const [inact, setInact] = useState(10)
  const [rate, setRate] = useState(60)
  const anim = useSweep({ from: 0.05, to: 0.99, steps: 47, value: thr, setValue: (v) => setThr(Math.round(v * 100) / 100), intervalMs: 160 })
  const Ke = Math.min(K, N)
  const p = { thr, K: Ke, N, inactivity: inact, ratePerDay: rate }
  const res = useMemo(() => evaluate(data, p), [data, thr, Ke, N, inact, rate]) // eslint-disable-line react-hooks/exhaustive-deps
  const cv = useMemo(() => curve(data, p), [data, Ke, N, inact, rate]) // eslint-disable-line react-hooks/exhaustive-deps
  const hf = useMemo(() => peakHist(data.falls), [data])
  const ho = useMemo(() => peakHist(data.others), [data])
  const hmax = Math.max(...hf, ...ho)

  // left panel: histograms (x 10..300), right panel: DET (x 350..620)
  const hx = (i: number) => 14 + (i * 280) / hf.length
  const hy = (v: number) => 210 - (v / hmax) * 150
  const dx = (fa: number) => 356 + lx(fa) * 260
  const dy = (m: number) => 210 - (Math.min(60, m) / 60) * 150
  const detPath = cv.map((c, i) => `${i ? 'L' : 'M'}${dx(c.fa).toFixed(1)},${dy(c.missed).toFixed(1)}`).join(' ')
  const ok = res.faPerDay <= BUDGET

  return (
    <Widget title="Alarm tradeoff slider" id="alarm-tradeoff">
      <p className="fall-note">Illustrative numbers. The score distributions, the non-fall rate and the recovery times are synthetic assumptions, not measurements of any system.</p>
      <Controls anim={anim} label="Threshold sweep controls">
        <Slider label="Score threshold" min={0.05} max={0.99} step={0.01} value={thr} onChange={setThr} />
        <Slider label="Confirm K" min={1} max={6} step={1} value={K} onChange={setK} />
        <Slider label="out of N windows" min={1} max={8} step={1} value={N} onChange={setN} />
        <Slider label="Inactivity" min={0} max={60} step={5} value={inact} onChange={setInact} unit="s" />
        <Slider label="Non-fall episodes" min={10} max={200} step={10} value={rate} onChange={setRate} unit="/cam-day" />
      </Controls>
      <div className="fig-scroll">
      <svg viewBox="0 0 640 250" role="img" aria-label={`Left: histograms of the peak window score for falls and for non-fall activity episodes with the threshold at ${thr.toFixed(2)}. Right: detection error tradeoff curve of missed falls per 100 against false alarms per camera-day on a log axis, with the current operating point at ${res.missedPer100.toFixed(1)} missed and ${res.faPerDay.toFixed(2)} false alarms per day.`}>
        <text className="t t-s" x={14} y={22}>peak window score per episode</text>
        <line className="s-line" x1={14} y1={210} x2={294} y2={210} />
        {hf.map((v, i) => <rect key={`f${i}`} className="s-acc" style={{ fillOpacity: 0.75 }} x={hx(i) + 1} y={hy(v)} width={280 / hf.length - 2} height={210 - hy(v)} />)}
        {ho.map((v, i) => <rect key={`o${i}`} className="s-heat" style={{ fillOpacity: 0.55 }} x={hx(i) + 1} y={hy(v)} width={280 / hf.length - 2} height={210 - hy(v)} />)}
        <line className="s-line s-dash" x1={14 + thr * 280} y1={46} x2={14 + thr * 280} y2={210} />
        <text className="t t-s" x={14 + thr * 280} y={42} style={{ textAnchor: 'middle' }}>thr {thr.toFixed(2)}</text>
        <text className="t t-s" x={14} y={226}>0</text>
        <text className="t t-s end" x={294} y={226}>1</text>
        <text className="t t-s t-acc" x={20} y={242}>falls</text>
        <text className="t t-s t-heat" x={90} y={242}>non-fall activity</text>

        <text className="t t-s" x={356} y={22}>missed per 100 falls vs false alarms/day</text>
        <rect className="s-panel" x={356} y={60} width={260} height={150} />
        {[0.01, 0.1, 1, 10, 100].map((v) => (
          <g key={v}>
            <line className="s-grid" x1={dx(v)} x2={dx(v)} y1={60} y2={210} />
            <text className="t t-s mid" x={dx(v)} y={226}>{v}</text>
          </g>
        ))}
        {[0, 20, 40, 60].map((m) => (
          <g key={m}>
            <line className="s-grid" x1={356} x2={616} y1={dy(m)} y2={dy(m)} />
            <text className="t t-s end" x={350} y={dy(m) + 4}>{m}</text>
          </g>
        ))}
        <line className="s-heat s-dash" style={{ fill: 'none' }} x1={dx(BUDGET)} x2={dx(BUDGET)} y1={60} y2={210} />
        <text className="t t-s t-heat" x={dx(BUDGET) + 4} y={74}>budget 1/day</text>
        <path className="s-lineacc" d={detPath} />
        <circle className="s-heatf" cx={dx(res.faPerDay)} cy={dy(res.missedPer100)} r={5.5} />
        <text className="t t-s mid" x={486} y={244}>false alarms per camera-day (log)</text>
      </svg>
      </div>
      <Readout live>
        missed per 100 falls <b>{res.missedPer100.toFixed(1)}</b> · false alarms/camera-day <b className={ok ? '' : 'hot'}>{res.faPerDay.toFixed(2)}</b> {ok ? '(within the 1/day budget)' : <span className="hot">(over the 1/day budget)</span>}
        <br />
        median time to alert <b>{Number.isNaN(res.medianTta) ? 'n/a' : res.medianTta.toFixed(1) + ' s'}</b> · rule: {Ke} of {N} windows at or above {thr.toFixed(2)}, then still for {inact} s
      </Readout>
    </Widget>
  )
}
