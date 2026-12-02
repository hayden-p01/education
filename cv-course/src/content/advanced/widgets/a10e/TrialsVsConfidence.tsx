import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { binomPmf, probBObservedBetter, trialsNeeded, wilson } from './wilson'
import '../../styles/a10e.css'

const W = 480
const H = 250
const X0 = 20
const X1 = 460
const px = (r: number) => X0 + (X1 - X0) * r

function Row({ n, p, y, ci, cls }: { n: number; p: number; y: number; ci: [number, number]; cls: string }) {
  const pmf = useMemo(() => binomPmf(n, p), [n, p])
  const mx = Math.max(...pmf)
  const bw = Math.max(1, ((X1 - X0) / (n + 1)) * 0.9)
  const k = Math.round(p * n)
  return (
    <g>
      {pmf.map((v, i) => (
        <rect key={i} className={cls} x={px(i / n) - bw / 2} y={y - (48 * v) / mx} width={bw} height={(48 * v) / mx} />
      ))}
      <line className="e-axis" x1={X0} x2={X1} y1={y} y2={y} />
      <line className={cls === 'e-bar' ? 'e-ci' : 'e-ci-b'} x1={px(ci[0])} x2={px(ci[1])} y1={y + 12} y2={y + 12} />
      <circle className={cls === 'e-bar' ? 'e-dot' : 'e-dot-bad'} cx={px(k / n)} cy={y + 12} r={4} />
    </g>
  )
}

export function TrialsVsConfidence() {
  const [pA, setPA] = useState(0.7)
  const [pB, setPB] = useState(0.85)
  const [n, setN] = useState(20)
  const anim = useSweep({ from: 10, to: 200, steps: 19, value: n, setValue: setN })
  const kA = Math.round(pA * n)
  const kB = Math.round(pB * n)
  const cA = wilson(kA, n)
  const cB = wilson(kB, n)
  const overlap = Math.max(cA[0], cB[0]) <= Math.min(cA[1], cB[1])
  const lo = Math.max(cA[0], cB[0])
  const hi = Math.min(cA[1], cB[1])
  const win = probBObservedBetter(n, pA, pB)
  const need = pA === pB ? Infinity : trialsNeeded(pA, pB)
  return (
    <Widget title="Trials versus confidence" id="trials-vs-confidence">
      <div className="a10e">
        <Controls anim={anim} label="Trial count sweep controls">
          <Slider label="true success A" min={0.3} max={0.95} step={0.01} value={pA} onChange={setPA} format={(v) => `${(100 * v).toFixed(0)}%`} />
          <Slider label="true success B" min={0.3} max={0.95} step={0.01} value={pB} onChange={setPB} format={(v) => `${(100 * v).toFixed(0)}%`} />
          <Slider label="trials per policy" min={10} max={200} step={10} value={n} onChange={setN} />
        </Controls>
        <svg className="e-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Distribution of the observed success rate for two policies, with Wilson intervals">
          {overlap && <rect className="e-overlap" x={px(lo)} y={10} width={Math.max(2, px(hi) - px(lo))} height={H - 40} />}
          <Row n={n} p={pA} y={80} ci={cA} cls="e-bar" />
          <Row n={n} p={pB} y={185} ci={cB} cls="e-bar-b" />
          <text className="e-t" x={X0} y={22}>A: {kA} of {n}</text>
          <text className="e-t" x={X0} y={127}>B: {kB} of {n}</text>
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <text key={r} className="e-t" x={px(r)} y={H - 6} textAnchor="middle">{Math.round(100 * r)}%</text>
          ))}
        </svg>
        <p className="e-cap">
          Bars: how the observed success rate varies from one batch of trials to the next. Dot and thick line: the typical outcome (rate rounded to whole trials) and its 95 percent Wilson interval. Green band: where the two intervals overlap.
        </p>
        <Readout live>
          A: {kA}/{n}, Wilson 95 percent [{(100 * cA[0]).toFixed(0)}, {(100 * cA[1]).toFixed(0)}]; B: {kB}/{n}, [{(100 * cB[0]).toFixed(0)}, {(100 * cB[1]).toFixed(0)}]
          <br />
          <span className={overlap ? 'e-bad' : 'e-good'}>{overlap ? 'intervals overlap: cannot call a winner' : 'intervals are separate'}</span>
          ; chance B scores above A in one batch: {(100 * win).toFixed(0)} percent
          <br />
          trials per policy for 80 percent power: {Number.isFinite(need) ? need : 'infinite (equal policies)'}
        </Readout>
      </div>
    </Widget>
  )
}
