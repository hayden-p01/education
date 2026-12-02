import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { scene, topNegativeShare } from './infonce'

const CX = 105
const CY = 108
const R = 84

export function InfoNceExplorer() {
  const [n, setN] = useState(16)
  const [tau, setTau] = useState(0.2)
  const [posDeg, setPosDeg] = useState(25)
  const anim = useSweep({ from: 0.05, to: 1, steps: 19, value: tau, setValue: (v) => setTau(Math.round(v * 100) / 100) })
  const s = useMemo(() => scene(n, tau, posDeg), [n, tau, posDeg])
  const share = topNegativeShare(s.probs)
  const order = s.cands.map((c, i) => ({ ...c, i })).sort((a, b) => b.prob - a.prob).slice(0, 6)
  const pt = (angle: number, r = R) => [CX + r * Math.cos((angle * Math.PI) / 180), CY - r * Math.sin((angle * Math.PI) / 180)]
  return (
    <Widget title="InfoNCE explorer" id="infonce-explorer">
      <div className="nce">
        <Controls anim={anim} label="Temperature sweep controls">
          <Slider label="candidates N" min={2} max={64} step={1} value={n} onChange={setN} />
          <Slider label="temperature tau" min={0.05} max={1} step={0.01} value={tau} onChange={setTau} />
          <Slider label="view noise" min={0} max={90} step={1} value={posDeg} onChange={setPosDeg} unit="deg" />
        </Controls>
        <svg viewBox="0 0 440 215" role="img" aria-label="Embeddings on a circle with an anchor, one positive and negatives; dot size shows softmax probability. Bars on the right list the six most probable candidates.">
          <circle className="nce-ring" cx={CX} cy={CY} r={R} />
          <line className="nce-anchor" x1={CX} y1={CY} x2={CX + R} y2={CY} />
          <text className="nce-t" x={CX + R + 4} y={CY - 6}>anchor</text>
          {s.cands.map((c, i) => {
            const [x, y] = pt(c.angle)
            return <circle key={i} className={c.isPos ? 'nce-pos' : 'nce-neg'} cx={x} cy={y} r={c.isPos ? 4 + 12 * c.prob : 3 + 12 * c.prob} />
          })}
          {order.map((c, k) => (
            <g key={c.i}>
              <rect className={c.isPos ? 'nce-bar-pos' : 'nce-bar-neg'} x={290} y={30 + k * 28} width={Math.max(1, 130 * c.prob)} height={18} />
              <text className="nce-t" x={286} y={44 + k * 28} textAnchor="end">{c.isPos ? 'pos' : `neg${c.i}`}</text>
              <text className="nce-t" x={294 + Math.max(1, 130 * c.prob)} y={44 + k * 28}>{c.prob.toFixed(2)}</text>
            </g>
          ))}
          <text className="nce-t" x={290} y={18}>softmax probability</text>
        </svg>
        <Readout live>
          N = {n}, tau = {tau.toFixed(2)}, positive at {posDeg} deg
          <br />
          loss L = {s.loss.toFixed(3)}, log N = {Math.log(n).toFixed(3)}
          <br />
          MI bound log N - L = {s.bound.toFixed(3)} nats, p(positive) = {s.probs[0].toFixed(3)}
          <br />
          hardest negative carries {(100 * share).toFixed(0)} percent of the negative gradient
        </Readout>
      </div>
    </Widget>
  )
}
