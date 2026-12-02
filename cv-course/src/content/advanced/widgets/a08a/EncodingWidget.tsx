import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { LEVELS, fitHash, fitPositional, occupancy, target, xs } from './encoding'

type Mode = 'pe' | 'hash'
const X0 = 10
const X1 = 470
const px = (x: number) => X0 + (X1 - X0) * x
const py = (v: number) => 90 - 62 * v
const pts = (a: number[]) => a.map((v, i) => `${px(xs[i]).toFixed(1)},${py(v).toFixed(1)}`).join(' ')

export function EncodingWidget() {
  const [mode, setMode] = useState<Mode>('pe')
  const [L, setL] = useState(3)
  const [T, setT] = useState(24)
  const animPe = useSweep({ from: 1, to: 8, steps: 7, value: L, setValue: (v) => setL(Math.round(v)) })
  const animHash = useSweep({ from: 8, to: 128, steps: 15, value: T, setValue: (v) => setT(Math.round(v)) })
  const anim = mode === 'pe' ? animPe : animHash
  const pe = useMemo(() => fitPositional(L), [L])
  const hash = useMemo(() => fitHash(T), [T])
  const occ = useMemo(() => occupancy(T), [T])
  const res = mode === 'pe' ? pe : hash
  const cw = (X1 - X0) / T
  return (
    <Widget title="Encoding capacity" id="encoding-widget">
      <Controls anim={anim} label="Capacity sweep controls">
        <Select label="encoding" value={mode} options={[{ value: 'pe', label: 'positional encoding, L levels' }, { value: 'hash', label: 'hash grid, T slots per level' }]} onChange={setMode} />
        {mode === 'pe' ? <Slider label="levels L" min={1} max={8} step={1} value={L} onChange={setL} /> : <Slider label="table size T" min={8} max={128} step={8} value={T} onChange={setT} />}
      </Controls>
      <svg viewBox="0 0 480 270" role="img" aria-label="A one-dimensional signal, the fit of the chosen encoding, and either the covered frequencies or the table slots shared by vertices">
        <line className="w-axis" x1={X0} x2={X1} y1={py(0)} y2={py(0)} />
        <polyline className="w-truth" points={pts(target)} />
        <polyline className="w-anchor" points={pts(res.fit)} />
        <text className="wt-b" x={X0 + 2} y={14}>white: signal, cyan: fit</text>
        {mode === 'pe' ? (
          <g>
            <text className="wt" x={X0} y={150}>basis frequencies (cycles per signal); signal: 1, 4, 16 and a bump</text>
            {[0.5, 1, 2, 4, 8, 16, 32, 64].map((f, i) => {
              const on = i < L
              const sig = f === 1 || f === 4 || f === 16
              return (
                <g key={f}>
                  <rect className={on ? 'w-bar' : 'w-box'} x={X0 + i * 57 + 4} y={160} width={46} height={30} opacity={on ? 0.9 : 1} />
                  <text className="wt-b" x={X0 + i * 57 + 27} y={180} textAnchor="middle">{f}</text>
                  {sig && <path className="w-bad" d={`M${X0 + i * 57 + 27} 200 l-6 10 h12 z`} />}
                </g>
              )
            })}
            <text className="wt" x={X0} y={232}>magenta triangle: the signal has a component here</text>
          </g>
        ) : (
          <g>
            <text className="wt" x={X0} y={150}>table slots per level, shared slots in magenta</text>
            {occ.map((row, l) => (
              <g key={l}>
                {row.map((c, i) => (
                  <rect key={i} className={c > 1 ? 'w-bad' : c === 1 ? 'w-bar' : 'w-box'} x={X0 + i * cw} y={158 + l * 18} width={Math.max(0.5, cw - 0.6)} height={14} opacity={c === 0 ? 1 : 0.85} />
                ))}
              </g>
            ))}
            <text className="wt" x={X0} y={158 + LEVELS * 18 + 12}>rows: levels with 4, 8, 16, 32, 64 cells</text>
          </g>
        )}
      </svg>
      <Readout live>
        {mode === 'pe' ? `L = ${L}: ${res.label}` : `T = ${T}: ${res.label}`}
        <br />
        parameters {res.params}, rms error {res.rms.toFixed(3)}
        {mode === 'hash' ? `, vertices sharing a slot: ${res.collisions}` : ''}
      </Readout>
    </Widget>
  )
}
