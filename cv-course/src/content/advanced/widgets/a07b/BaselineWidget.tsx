import { useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { BMAX, BMIN, baselineAt, flowPx, indexOfBaseline, maxBaseline, searchRange, sigmaZ } from './baseline'

const F = 1000
const X0 = 40
const X1 = 470
const px = (i: number) => X0 + ((X1 - X0) * i) / 100
const PA = { y0: 20, h: 110 } // relative depth error panel
const PB = { y0: 190, h: 110 } // search range panel
const LOG_E = [-2, 2] // log10 percent
const LOG_S = [0, 3.3] // log10 pixels
const yA = (pct: number) => PA.y0 + PA.h - (PA.h * (Math.log10(Math.max(pct, 1e-6)) - LOG_E[0])) / (LOG_E[1] - LOG_E[0])
const yB = (p: number) => PB.y0 + PB.h - (PB.h * (Math.log10(Math.max(p, 1e-6)) - LOG_S[0])) / (LOG_S[1] - LOG_S[0])
const clampY = (y: number, y0: number, h: number) => Math.min(y0 + h, Math.max(y0, y))
const fmtB = (b: number) => (b < 0.1 ? `${(b * 100).toFixed(1)} cm` : `${b.toFixed(2)} m`)

export function BaselineWidget() {
  const [idx, setIdx] = useState(30)
  const [Z, setZ] = useState(2)
  const [sigU, setSigU] = useState(0.1)
  const [win, setWin] = useState(64)
  const anim = useSweep({ from: 0, to: 100, steps: 20, value: idx, setValue: setIdx })
  const b = baselineAt(idx)
  const rel = (100 * sigmaZ(F, b, Z, sigU)) / Z
  const range = searchRange(F, b, Z)
  const bmaxWin = maxBaseline(F, Z, win)
  const relAtMax = (100 * sigmaZ(F, bmaxWin, Z, sigU)) / Z
  const curveA: string[] = []
  const curveB: string[] = []
  for (let i = 0; i <= 100; i += 2) {
    const bb = baselineAt(i)
    curveA.push(`${px(i).toFixed(1)},${clampY(yA((100 * sigmaZ(F, bb, Z, sigU)) / Z), PA.y0, PA.h).toFixed(1)}`)
    curveB.push(`${px(i).toFixed(1)},${clampY(yB(searchRange(F, bb, Z)), PB.y0, PB.h).toFixed(1)}`)
  }
  const iWin = Math.min(100, Math.max(0, indexOfBaseline(bmaxWin)))
  const ticks = [0.01, 0.1, 1]
  return (
    <Widget title="Baseline versus precision" id="baseline-widget">
      <Controls anim={anim} label="Baseline sweep controls">
        <Slider label="baseline (log scale)" min={0} max={100} step={1} value={idx} onChange={setIdx} format={(v) => fmtB(baselineAt(v))} />
        <Slider label="depth Z" min={0.4} max={10} step={0.1} value={Z} onChange={setZ} unit="m" />
        <Slider label="flow noise" min={0.02} max={1} step={0.02} value={sigU} onChange={setSigU} unit="px" />
        <Slider label="matcher window" min={16} max={256} step={8} value={win} onChange={setWin} unit="px" />
      </Controls>
      <svg viewBox="0 0 480 340" role="img" aria-label="Two log-log plots against baseline: relative depth error falls, the flow the matcher must search rises, with the matcher window marked">
        <rect className="w-band" x={px(iWin)} y={PA.y0} width={X1 - px(iWin)} height={PB.y0 + PB.h - PA.y0} opacity={0.5} />
        <line className="w-axis" x1={X0} x2={X1} y1={PA.y0 + PA.h} y2={PA.y0 + PA.h} />
        <line className="w-axis" x1={X0} x2={X0} y1={PA.y0} y2={PA.y0 + PA.h} />
        <line className="w-axis" x1={X0} x2={X1} y1={PB.y0 + PB.h} y2={PB.y0 + PB.h} />
        <line className="w-axis" x1={X0} x2={X0} y1={PB.y0} y2={PB.y0 + PB.h} />
        {[0.1, 1, 10].map((p) => (
          <g key={p}>
            <line className="w-grid" x1={X0} x2={X1} y1={yA(p)} y2={yA(p)} />
            <text className="wt" x={X0 - 4} y={yA(p) + 4} textAnchor="end">{p}%</text>
          </g>
        ))}
        {[10, 100, 1000].map((p) => (
          <g key={p}>
            <line className="w-grid" x1={X0} x2={X1} y1={yB(p)} y2={yB(p)} />
            <text className="wt" x={X0 - 4} y={yB(p) + 4} textAnchor="end">{p}</text>
          </g>
        ))}
        <line className="w-grid" x1={X0} x2={X1} y1={yB(win)} y2={yB(win)} strokeDasharray="4 3" />
        <polyline className="w-chain" points={curveA.join(' ')} />
        <polyline className="w-anchor" points={curveB.join(' ')} />
        <line className="w-now" x1={px(idx)} x2={px(idx)} y1={PA.y0} y2={PB.y0 + PB.h} />
        <circle className="w-dot" cx={px(idx)} cy={clampY(yA(rel), PA.y0, PA.h)} r={4} />
        <circle className="w-dot" cx={px(idx)} cy={clampY(yB(range), PB.y0, PB.h)} r={4} />
        {ticks.map((tb) => (
          <text key={tb} className="wt" x={px(indexOfBaseline(tb))} y={PB.y0 + PB.h + 16} textAnchor="middle">{tb >= 1 ? `${tb} m` : `${tb * 100} cm`}</text>
        ))}
        <text className="wt-b" x={X0 + 4} y={PA.y0 + 12}>depth error / Z</text>
        <text className="wt-b" x={X0 + 4} y={PB.y0 + 12}>flow to search (px)</text>
        <text className="wt" x={X1} y={PB.y0 + PB.h + 34} textAnchor="end">baseline, {BMIN * 1000} mm to {BMAX} m</text>
      </svg>
      <p className="w-cap">Magenta: depth error as a percentage of Z (top). Cyan: the flow the matcher must handle (bottom). Dashed: your matcher window. Shaded: baselines whose flow no longer fits in the window.</p>
      <Readout live>
        baseline {fmtB(b)}: flow {flowPx(F, b, Z).toFixed(1)} px, depth error {(sigmaZ(F, b, Z, sigU) * 1000).toFixed(1)} mm ({rel.toFixed(2)}% of Z)
        <br />
        {range <= win ? 'flow fits the matcher window' : 'flow exceeds the matcher window: matches fail or need a wider search'}
        <br />
        widest baseline the window allows: {fmtB(bmaxWin)}, giving {relAtMax.toFixed(2)}% depth error
      </Readout>
    </Widget>
  )
}
