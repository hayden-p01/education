import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { guide, XMAX, XMIN } from './historyGuidance'

const W = 480
const X0 = 20
const X1 = 460
const BASE = 190
const TOP = 20
const H = 220
const sx = (x: number) => X0 + ((X1 - X0) * (x - XMIN)) / (XMAX - XMIN)

export function HistoryGuidance1D() {
  const [w, setW] = useState(1)
  const [s, setS] = useState(0)
  const anim = useSweep({ from: 0, to: 4, steps: 20, value: w, setValue: setW })
  const r = useMemo(() => guide(w, s), [w, s])
  const ymax = Math.max(1.2, ...r.guided) * 1.05
  const sy = (p: number) => BASE - ((BASE - TOP) * p) / ymax
  const line = (a: number[]) => a.map((p, i) => `${sx(r.xs[i]).toFixed(1)},${sy(p).toFixed(1)}`).join(' ')
  return (
    <Widget title="History guidance in 1D" id="history-guidance-1d">
      <div className="a10c">
        <Controls anim={anim} label="Guidance weight controls">
          <Slider label="guidance w" min={0} max={4} step={0.1} value={w} onChange={(v) => setW(Math.round(v * 10) / 10)} />
          <Slider label="history noise level" min={0} max={1} step={0.05} value={s} onChange={setS} />
        </Controls>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Densities of the next frame value: unconditional, conditional on the history, and guided.">
          <rect className="hg-band" x={sx(0.5)} y={TOP} width={sx(1.5) - sx(0.5)} height={BASE - TOP} />
          <line className="hg-axis" x1={X0} x2={X1} y1={BASE} y2={BASE} />
          <polyline className="hg-uncond" points={line(r.uncond)} />
          <polyline className="hg-cond" points={line(r.cond)} />
          <polyline className="hg-guided" points={line(r.guided)} />
          <line className="hg-hist" x1={sx(1)} x2={sx(1)} y1={TOP} y2={BASE} />
          {[-2, -1, 0, 1, 2].map((v) => (
            <text key={v} className="hg-t" x={sx(v)} y={BASE + 16} textAnchor="middle">{v}</text>
          ))}
          <text className="hg-t" x={sx(1) + 4} y={TOP + 10}>history</text>
          <text className="hg-t hg-t-mute" x={X0} y={H - 6}>grey: no history. thin: history. thick: guided.</text>
        </svg>
        <Readout live>
          w = {w.toFixed(1)}, history noise = {s.toFixed(2)}
          <br />
          consistency (next frame within 0.5 of history) = {(100 * r.consistency).toFixed(0)} %
          <br />
          mean = {r.mean.toFixed(2)}, spread (std) = {r.std.toFixed(2)}
        </Readout>
      </div>
    </Widget>
  )
}
