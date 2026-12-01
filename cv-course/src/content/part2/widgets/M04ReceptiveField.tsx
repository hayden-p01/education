import { useMemo, useState, type ReactNode } from 'react'
import { Controls, Fig, Readout, Select, Slider, useSweep } from '../../../components'
import { dependencyIntervals, receptiveRows, type ConvLayer } from './m04rf'
import './m45.css'

const N_IN = 65
const MAX_L = 5
const W = 640
const X0 = 20
const CW = (W - 2 * X0) / N_IN
const ROW = 46
const BASE_Y = 258

const PRESETS: Record<string, ConvLayer[]> = {
  stride: [
    { k: 3, s: 1, d: 1 }, { k: 3, s: 2, d: 1 }, { k: 3, s: 1, d: 1 }, { k: 3, s: 2, d: 1 }, { k: 3, s: 1, d: 1 },
  ],
  plain: Array.from({ length: 5 }, () => ({ k: 3, s: 1, d: 1 })),
  dilated: [1, 2, 4, 8, 1].map((d, i) => ({ k: 3, s: 1, d: i === 4 ? 1 : d })),
  halving: Array.from({ length: 5 }, () => ({ k: 3, s: 2, d: 1 })),
}
const PRESET_OPTIONS = [
  { value: 'stride', label: '3x3, strides 1 2 1 2 1' },
  { value: 'plain', label: '3x3, all stride 1' },
  { value: 'dilated', label: '3x3, dilation 1 2 4 8 1' },
  { value: 'halving', label: '3x3, all stride 2' },
]

export function ReceptiveFieldWidget() {
  const [layers, setLayers] = useState<ConvLayer[]>(PRESETS.stride)
  const [preset, setPreset] = useState('stride')
  const [count, setCount] = useState(5)
  const [pos, setPos] = useState(50)
  const anim = useSweep({ from: 1, to: MAX_L, steps: MAX_L - 1, value: count, setValue: setCount, intervalMs: 700 })
  const nl = Math.min(MAX_L, Math.max(1, Math.round(count)))
  const active = useMemo(() => layers.slice(0, nl), [layers, nl])
  const rows = useMemo(() => receptiveRows(active, N_IN), [active])
  const top = rows[nl]
  const u = Math.round((pos / 100) * (top.n - 1))
  const clipped = useMemo(() => dependencyIntervals(active, rows, u, true), [active, rows, u])
  const free = useMemo(() => dependencyIntervals(active, rows, u, false), [active, rows, u])

  const setLayer = (i: number, patch: Partial<ConvLayer>) => {
    setPreset('custom')
    setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  }
  const cx = (l: number, i: number) => X0 + (rows[l].start + i * rows[l].j + 0.5) * CW
  const yOf = (l: number) => BASE_Y - l * ROW

  const cells: ReactNode[] = []
  for (let l = 0; l <= nl; l++) {
    const [a, b] = clipped[l]
    for (let i = 0; i < rows[l].n; i++) {
      const sel = l === nl && i === u
      const dep = i >= a && i <= b
      cells.push(
        <rect
          key={`${l}-${i}`}
          className={sel ? 's-heatf' : dep ? 's-acc' : 's-box'}
          x={cx(l, i) - CW * 0.4}
          y={yOf(l) - 7}
          width={CW * 0.8}
          height={14}
          rx={1.5}
          onClick={l === nl ? () => setPos(Math.round((i / Math.max(1, top.n - 1)) * 100)) : undefined}
          style={l === nl ? { cursor: 'pointer' } : undefined}
        />,
      )
    }
  }

  const rLast = free[0][1] - free[0][0] + 1
  const nIn = clipped[0][1] - clipped[0][0] + 1

  return (
    <Fig
      wide
      controls={
        <>
          <Controls anim={anim} label="Receptive field controls">
            <Slider label="layers" min={1} max={MAX_L} step={1} value={count} onChange={setCount} />
            <Slider label="output unit" min={0} max={100} step={1} value={pos} onChange={setPos} format={() => String(u)} />
          </Controls>
          <div className="controls">
            <Select
              label="preset"
              value={preset}
              options={[...PRESET_OPTIONS, ...(preset === 'custom' ? [{ value: 'custom', label: 'custom' }] : [])]}
              onChange={(p) => {
                if (PRESETS[p]) {
                  setLayers(PRESETS[p])
                  setPreset(p)
                }
              }}
            />
          </div>
          {layers.slice(0, nl).map((l, i) => (
            <div className="layer-row" key={i}>
              <span className="lname">L{i + 1}</span>
              <Select label="k" value={l.k} options={[1, 3, 5, 7]} onChange={(k) => setLayer(i, { k })} />
              <Select label="stride" value={l.s} options={[1, 2]} onChange={(s) => setLayer(i, { s })} />
              <Select label="dilation" value={l.d} options={[1, 2, 4, 8]} onChange={(d) => setLayer(i, { d })} />
            </div>
          ))}
        </>
      }
      readout={
        <Readout live>
          <table className="rf-table">
            <thead>
              <tr>
                <th>layer</th>
                <th>r = r_prev + (k-1)·d·j_prev</th>
                <th>j</th>
                <th>units</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, l) => (
                <tr key={l}>
                  <td>{l === 0 ? 'input' : `L${l}`}</td>
                  <td>
                    {l === 0
                      ? '1'
                      : `${rows[l - 1].r} + (${active[l - 1].k}-1)·${active[l - 1].d}·${rows[l - 1].j} = `}
                    {l > 0 && <b>{r.r}</b>}
                  </td>
                  <td>{r.j}</td>
                  <td>{r.n}</td>
                </tr>
              ))}
            </tbody>
          </table>
          Unit {u} of L{nl} sees <b>{rLast}</b> input cells{nIn < rLast ? ` (${nIn} inside the ${N_IN}-cell strip, the rest is zero padding)` : ''}.
        </Readout>
      }
      caption={
        <>
          <strong>One output unit (magenta) and everything it depends on (cyan), layer by layer.</strong> The strip is 65 input cells with zero padding.
          Stride 2 thins out the units in the next row, so the same 3-cell kernel then spans twice as many input cells. Dilation spreads the
          kernel taps apart without adding weights. Click a unit in the top row or use the slider to move the output unit, and press Play to
          add layers one at a time.
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 302`} role="img" aria-label="A strip of 65 input cells and up to five rows of units above it. One output unit in the top row is highlighted and the cells in each row that it depends on are shaded, forming a widening cone toward the input.">
        {Array.from({ length: nl + 1 }, (_, l) => (
          <text key={l} className="t t-s" x={X0} y={yOf(l) - 11}>
            {l === 0 ? 'input' : `L${l}: k${active[l - 1].k} s${active[l - 1].s} d${active[l - 1].d}`}
            {l > 0 ? `   r=${rows[l].r} j=${rows[l].j}` : ''}
          </text>
        ))}
        {cells}
        <line className="s-lineacc" x1={X0 + (free[0][0] + 0.5) * CW} x2={X0 + (free[0][1] + 0.5) * CW} y1={yOf(0) + 14} y2={yOf(0) + 14} />
        <text className="t t-s mid t-acc" x={X0 + ((free[0][0] + free[0][1]) / 2 + 0.5) * CW} y={yOf(0) + 28}>
          receptive field = {rLast} cells
        </text>
      </svg>
    </Fig>
  )
}
