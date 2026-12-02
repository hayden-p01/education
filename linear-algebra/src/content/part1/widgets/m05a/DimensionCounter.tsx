import { useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { dims } from './spaceMath'

const W = 480
const H = 250
const CELL = 44
const GAP = 6

export function DimensionCounter() {
  const [m, setM] = useState(3)
  const [n, setN] = useState(4)
  const [rRaw, setR] = useState(2)
  const lim = Math.min(m, n)
  const anim = useSweep({ from: 0, to: lim, steps: Math.max(1, lim), value: rRaw, setValue: setR })
  const d = dims(m, n, Math.round(rRaw))
  const row = (count: number) => {
    const total = count * CELL + (count - 1) * GAP
    const x0 = (W - total) / 2
    return Array.from({ length: count }, (_, i) => x0 + i * (CELL + GAP))
  }
  const top = row(n)
  const bot = row(m)
  const TY = 58
  const BY = 178
  const zero: [number, number] = [W / 2, 118]

  return (
    <Widget title="Dimension counter: r + (n - r) = n" id="m05a-dims">
      <Controls anim={anim} label="Sweep the rank r">
        <Slider label="r (rank)" min={0} max={lim} step={1} value={d.r} onChange={setR} />
      </Controls>
      <div className="m05a-sliders">
        <Slider label="m (rows)" min={1} max={6} step={1} value={m} onChange={(v) => { setM(v); setR(Math.min(d.r, v, n)) }} />
        <Slider label="n (columns)" min={1} max={8} step={1} value={n} onChange={(v) => { setN(v); setR(Math.min(d.r, m, v)) }} />
      </div>
      <svg className="m05a-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Input space with ${n} directions: ${d.r} survive and ${d.nullity} are crushed to zero. Output space with ${m} directions: ${d.r} reachable.`}>
        <text className="t t-b" x={W / 2} y={24} textAnchor="middle">{`input space: n = ${n}`}</text>
        {top.map((x, i) => (
          <g key={`t${i}`}>
            <rect x={x} y={TY - 20} width={CELL} height={36} className={i < d.r ? 'm05a-cell-ok' : 'm05a-cell-null'} />
            {i >= d.r && <line x1={x + CELL / 2} y1={TY + 16} x2={zero[0]} y2={zero[1]} className="m05a-crush" />}
            {i < d.r && <line x1={x + CELL / 2} y1={TY + 16} x2={bot[i] + CELL / 2} y2={BY - 20} className="m05a-flow" />}
          </g>
        ))}
        <circle cx={zero[0]} cy={zero[1]} r={5} className="m05a-origin" />
        <text className="t m05a-lnull" x={zero[0] + 10} y={zero[1] + 4}>0</text>
        {bot.map((x, i) => (
          <rect key={`b${i}`} x={x} y={BY - 20} width={CELL} height={36} className={i < d.r ? 'm05a-cell-ok' : 'm05a-cell-un'} />
        ))}
        <text className="t t-b" x={W / 2} y={BY + 44} textAnchor="middle">{`output space: m = ${m}`}</text>
        <text className="t m05a-lnull" x={10} y={H - 6}>{`crushed: ${d.nullity}`}</text>
        <text className="t m05a-lcol" x={W - 10} y={H - 6} textAnchor="end">{`reachable: ${d.r}`}</text>
      </svg>
      <Readout live>
        <div className="m05a-pre">
          {`A is ${m} x ${n}, rank r = ${d.r}\ndim C(A) = ${d.r}, dim N(A) = n - r = ${d.nullity}, ${d.r} + ${d.nullity} = ${n}\nAx = b solvable for every b: ${d.everyB ? 'yes' : `no (needs r = m = ${m})`}\nsolution unique when it exists: ${d.unique ? 'yes' : `no (${d.nullity} free direction${d.nullity === 1 ? '' : 's'})`}`}
        </div>
      </Readout>
    </Widget>
  )
}
