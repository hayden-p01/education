import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { EXAMPLES, W0, batchGrad, fdEntry, matVec, outer, rank2, type Example } from './m15aMath'

type Mode = 'one' | 'batch'
const f = (v: number) => fmt(v, 2)
const SCALE = 6

const cellProps = (v: number) => ({
  className: v >= 0 ? 'm15a-pos' : 'm15a-neg',
  fillOpacity: Math.min(0.85, 0.08 + (0.7 * Math.abs(v)) / SCALE),
})

/** Weight gradient explorer: one example (g x^T) and batch (sum of rank-1 grids). */
export function WeightGradientExplorer() {
  const [mode, setMode] = useState<Mode>('one')
  const [x1, setX1] = useState(1)
  const [x2, setX2] = useState(2)
  const [g1, setG1] = useState(1)
  const [g2, setG2] = useState(-2)
  const [B, setB] = useState(1)
  const [sel, setSel] = useState(1) // entry index i*2+j
  const [h, setH] = useState(0.5)
  const animX = useSweep({ from: -2, to: 2, steps: 8, value: x1, setValue: setX1 })
  const animB = useSweep({ from: 1, to: 4, steps: 3, value: B, setValue: (v) => setB(Math.round(v)) })
  const anim = mode === 'one' ? animX : animB

  const ex: Example[] = mode === 'one' ? [{ x: [x1, x2], g: [g1, g2] }] : EXAMPLES.slice(0, B)
  const G = batchGrad(ex)
  const i = Math.floor(sel / 2)
  const j = sel % 2
  const fd = fdEntry(ex, i, j, h)
  const r = rank2(G)
  const y = ex.length === 1 ? matVec(W0, ex[0].x) : null

  const gx = 150
  const gy = 84
  const cw = 140
  const ch = 58

  return (
    <Widget title="Weight gradient explorer" id="m15a-explorer" ref={anim.ref}>
      <Controls anim={anim} label={mode === 'one' ? 'Sweep x₁ from -2 to 2' : 'Add examples 1 to 4'}>
        <Select<Mode>
          label="Mode"
          value={mode}
          options={[
            { value: 'one', label: 'One example' },
            { value: 'batch', label: 'Batch' },
          ]}
          onChange={setMode}
        />
        <Select<number>
          label="Entry to nudge"
          value={sel}
          options={[
            { value: 0, label: 'W₁₁' },
            { value: 1, label: 'W₁₂' },
            { value: 2, label: 'W₂₁' },
            { value: 3, label: 'W₂₂' },
          ]}
          onChange={setSel}
        />
        <Slider label="Nudge h" min={0.1} max={1} step={0.1} value={h} onChange={setH} />
      </Controls>
      {mode === 'one' ? (
        <div className="m15a-sliders">
          <Slider label="x₁" min={-2} max={2} step={0.5} value={x1} onChange={setX1} />
          <Slider label="x₂" min={-2} max={2} step={0.5} value={x2} onChange={setX2} />
          <Slider label="g₁ = ∂L/∂y₁" min={-2} max={2} step={0.5} value={g1} onChange={setG1} />
          <Slider label="g₂ = ∂L/∂y₂" min={-2} max={2} step={0.5} value={g2} onChange={setG2} />
        </div>
      ) : (
        <div className="m15a-sliders">
          <Slider label="Batch size B" min={1} max={4} step={1} value={B} onChange={setB} />
        </div>
      )}
      <svg
        className="m15a-svg"
        viewBox="0 0 480 280"
        role="img"
        aria-label={`The 2 by 2 weight gradient ${G.map((row) => row.map(f).join(' ')).join(' / ')}, built from ${ex.length} example${ex.length > 1 ? 's' : ''}. Rank ${r}.`}
      >
        {mode === 'one' && (
          <g>
            {[0, 1].map((k) => (
              <g key={`x${k}`}>
                <rect className="m15a-edge" x={gx + k * cw} y={16} width={cw - 6} height={36} rx={4} />
                <text className="m15a-t" x={gx + k * cw + (cw - 6) / 2} y={39} textAnchor="middle">{`x${k + 1} = ${f(k === 0 ? x1 : x2)}`}</text>
                <rect className="m15a-edge" x={10} y={gy + k * ch} width={124} height={ch - 6} rx={4} />
                <text className="m15a-t" x={72} y={gy + k * ch + 31} textAnchor="middle">{`g${k + 1} = ${f(k === 0 ? g1 : g2)}`}</text>
              </g>
            ))}
            <text className="m15a-lab" x={gx + cw - 3} y={72} textAnchor="middle">xᵀ</text>
            <text className="m15a-lab" x={72} y={gy - 8} textAnchor="middle">g</text>
          </g>
        )}
        {mode === 'batch' && (
          <text className="m15a-lab" x={gx} y={40} textAnchor="start">{`Sum of ${ex.length} rank-1 grids (rank ${r})`}</text>
        )}
        {[0, 1].map((a) =>
          [0, 1].map((b) => (
            <g key={`${a}${b}`}>
              <rect {...cellProps(G[a][b])} x={gx + b * cw} y={gy + a * ch} width={cw - 6} height={ch - 6} rx={4} />
              <rect className={a === i && b === j ? 'm15a-sel' : 'm15a-cell'} x={gx + b * cw} y={gy + a * ch} width={cw - 6} height={ch - 6} rx={4} />
              <text className="m15a-val" x={gx + b * cw + (cw - 6) / 2} y={gy + a * ch + 33} textAnchor="middle">{f(G[a][b])}</text>
            </g>
          )),
        )}
        {mode === 'batch' &&
          ex.map((e, k) => {
            const O = outer(e.g, e.x)
            const ox = 20 + k * 112
            return (
              <g key={`t${k}`}>
                {O.map((row, a) =>
                  row.map((v, b) => <rect key={`${a}${b}`} {...cellProps(v)} x={ox + b * 34} y={226 + a * 22} width={32} height={20} rx={2} />),
                )}
                <text className="m15a-lab" x={ox + 34} y={218} textAnchor="middle">{`g${k + 1}x${k + 1}ᵀ`}</text>
              </g>
            )
          })}
      </svg>
      <Readout live>
        <div className="m15a-pre">
          {y && `y = W x = (${f(y[0])}, ${f(y[1])}),  W = [[2, 1], [0, 3]]\n`}
          {`dL/dW = ${ex.length === 1 ? 'g xᵀ' : 'Σ gᵦ xᵦᵀ = GᵀX'} = ${G.map((row) => `[${row.map(f).join(', ')}]`).join(' ')}   rank ${r}\n`}
          {`entry W${i + 1}${j + 1}: formula ${f(G[i][j])}\n`}
          {`central difference, h = ${fmt(h, 1)}: ${f(fd.central)}   one-sided: ${f(fd.oneSided)}`}
        </div>
      </Readout>
    </Widget>
  )
}
