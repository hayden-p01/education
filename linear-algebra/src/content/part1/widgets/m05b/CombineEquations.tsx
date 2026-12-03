import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { A3, combine, type V3 } from './subspaceMath'

const B_OPTIONS = [
  { value: 'ok', label: 'b = (3, 2, 5)', b: [3, 2, 5] as V3 },
  { value: 'bad', label: 'b = (3, 2, 6)', b: [3, 2, 6] as V3 },
]
const BAR_X = [50, 130, 210, 300]
const BAR_NAMES = ['x1', 'x2', 'x3', 'right side']
const SCALE = 5

const term = (c: number, name: string, first: boolean) => `${first ? '' : c < 0 ? ' - ' : ' + '}${first ? fmt(c, 1) : fmt(Math.abs(c), 1)} ${name}`

export function CombineEquations() {
  const [y1, setY1] = useState(1)
  const [y2, setY2] = useState(1)
  const [y3, setY3] = useState(0)
  const [bKey, setBKey] = useState<'ok' | 'bad'>('ok')
  const anim = useSweep({ from: -2, to: 2, steps: 8, value: y3, setValue: setY3 })
  const b = B_OPTIONS.find((o) => o.value === bKey)!.b
  const y: V3 = [y1, y2, y3]
  const { c, d } = combine(y, b)
  const allZero = c.every((x) => Math.abs(x) < 1e-9)
  const status = allZero
    ? Math.abs(d) < 1e-9
      ? 'All coefficients are 0 and the right side is 0: the combination reads 0 = 0. This system survives.'
      : `All coefficients are 0 but the right side is ${fmt(d, 1)}: the combination reads 0 = ${fmt(d, 1)}. No x can satisfy it, so the system has no solution.`
    : 'The combination is an ordinary equation, so it tells you something about x.'
  const rowText = (i: number) => `${[0, 1, 2].map((j) => A3[3 * i + j]).join('  ')}  |  ${b[i]}`
  const vals = [c[0], c[1], c[2], d]

  return (
    <Widget title="Combine the equations" id="m05b-recipe">
      <div className="m05b-top">
        <Select label="Right-hand side" value={bKey} options={B_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} onChange={(v) => setBKey(v === 'bad' ? 'bad' : 'ok')} />
      </div>
      <div className="m05b-sliders">
        <Slider label="weight y1 on equation 1" min={-2} max={2} step={0.5} value={y1} onChange={setY1} />
        <Slider label="weight y2 on equation 2" min={-2} max={2} step={0.5} value={y2} onChange={setY2} />
        <Slider label="weight y3 on equation 3" min={-2} max={2} step={0.5} value={y3} onChange={setY3} />
      </div>
      <svg className="m05b-svg m05b-svg-bars" viewBox="0 0 360 170" role="img" aria-label={`Bars for the combined equation: coefficients ${vals.slice(0, 3).map((x) => fmt(x, 1)).join(', ')} and right side ${fmt(d, 1)}.`}>
        <line x1={20} y1={85} x2={340} y2={85} className="m05b-axis" />
        {vals.map((v, i) => {
          const h = Math.max(-70, Math.min(70, v * SCALE))
          return <rect key={i} x={BAR_X[i] - 16} y={h >= 0 ? 85 - h : 85} width={32} height={Math.abs(h)} className={i === 3 ? 'm05b-fl-b' : 'm05b-fl-a'} />
        })}
        {BAR_NAMES.map((n, i) => <text key={n} x={BAR_X[i]} y={164} textAnchor="middle" className={i === 3 ? 'm05b-lab m05b-tx-b' : 'm05b-lab m05b-tx-a'}>{n}</text>)}
      </svg>
      <Controls anim={anim} label="Sweep the weight on equation 3" />
      <Readout live>
        <div className="m05b-pre">
          {`A | b\n${rowText(0)}\n${rowText(1)}\n${rowText(2)}\n`}
          {`weights y = (${fmt(y1, 1)}, ${fmt(y2, 1)}, ${fmt(y3, 1)})\n`}
          {`combined: ${term(c[0], 'x1', true)}${term(c[1], 'x2', false)}${term(c[2], 'x3', false)} = ${fmt(d, 1)}\n`}
          {status}
        </div>
      </Readout>
    </Widget>
  )
}
