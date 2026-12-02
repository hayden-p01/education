import { useState } from 'react'
import { Controls, Readout, Select, Widget, useSweep } from '../../../../components'
import { flatOrder, vecCol, vecRow, type Mat } from './vec'

type Mode = 'col' | 'row'
const CELL = 44
const VH = 26
const COLORS = ['a5-c0', 'a5-c1', 'a5-c2']

const initial = (m: number, n: number): Mat => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => i * n + j + 1))

export function VecStacker() {
  const [m, setM] = useState(3)
  const [n, setN] = useState(2)
  const [mode, setMode] = useState<Mode>('col')
  const [X, setX] = useState<Mat>(initial(3, 2))
  const [reveal, setReveal] = useState(6)
  const anim = useSweep({ from: 0, to: 9, steps: 9, value: reveal, setValue: setReveal })

  const resize = (nm: number, nn: number) => {
    setM(nm)
    setN(nn)
    setX(initial(nm, nn))
    setReveal(nm * nn)
  }
  const edit = (i: number, j: number, v: string) => {
    const x = Number(v)
    setX((old) => old.map((r, a) => r.map((c, b) => (a === i && b === j ? (Number.isFinite(x) ? x : 0) : c))))
  }

  const order = flatOrder(m, n, mode)
  const mn = m * n
  const shown = Math.min(mn, Math.round(reveal))
  const v = mode === 'col' ? vecCol(X) : vecRow(X)
  const moved = new Set(order.slice(0, shown).map(([i, j]) => `${i},${j}`))
  const code = mode === 'col' ? 'X.reshape(-1, order="F")   # = X.T.reshape(-1)' : 'X.reshape(-1)   # NumPy default, row-major'
  const H = Math.max(m * CELL + 40, mn * VH + 40)

  return (
    <Widget title="Vec stacker: column-major versus NumPy's row-major" id="a5-vec">
      <Controls anim={anim}>
        <Select label="Order" value={mode} options={[{ value: 'col', label: 'Column-major (vec)' }, { value: 'row', label: 'Row-major (NumPy default)' }]} onChange={setMode} />
        <Select label="Rows m" value={String(m)} options={['2', '3']} onChange={(x) => resize(Number(x), n)} />
        <Select label="Columns n" value={String(n)} options={['2', '3']} onChange={(x) => resize(m, Number(x))} />
      </Controls>
      <div className="a5-cells" style={{ gridTemplateColumns: `repeat(${n}, auto)` }}>
        {X.map((r, i) =>
          r.map((x, j) => (
            <label key={`${i}-${j}`} className={COLORS[j]}>
              X[{i},{j}]
              <input type="number" value={x} step={1} onChange={(e) => edit(i, j, e.target.value)} aria-label={`X row ${i} column ${j}`} />
            </label>
          )),
        )}
      </div>
      <svg className="a5-svg" viewBox={`0 0 440 ${H}`} role="img" aria-label={`A ${m} by ${n} matrix flattened ${mode === 'col' ? 'column by column' : 'row by row'}; ${shown} of ${mn} entries placed in the vector.`}>
        {X.map((r, i) =>
          r.map((x, j) => (
            <g key={`${i}-${j}`}>
              <rect x={30 + j * CELL} y={30 + i * CELL} width={CELL - 4} height={CELL - 4} className={`a5-cell ${COLORS[j]} ${moved.has(`${i},${j}`) ? 'on' : 'off'}`} />
              <text x={30 + j * CELL + (CELL - 4) / 2} y={30 + i * CELL + CELL / 2 + 3} textAnchor="middle" className="t a5-num">
                {x}
              </text>
            </g>
          )),
        )}
        <text x={30} y={18} className="t t-s a5-lab">
          X ({m}×{n})
        </text>
        <text x={290} y={18} className="t t-s a5-lab">
          {mode === 'col' ? 'vec(X)' : 'X.reshape(-1)'}
        </text>
        <path d="M 200 90 L 250 90" className="a5-arrow" />
        {order.map(([, j], k) => (
          <g key={k}>
            <rect x={290} y={30 + k * VH} width={90} height={VH - 3} className={`a5-cell ${COLORS[j]} ${k < shown ? 'on' : 'off'}`} />
            <text x={335} y={30 + k * VH + VH / 2 + 2} textAnchor="middle" className="t a5-num">
              {k < shown ? v[k] : ''}
            </text>
            <text x={282} y={30 + k * VH + VH / 2 + 2} textAnchor="end" className="t t-s a5-idx">
              {k}
            </text>
          </g>
        ))}
      </svg>
      <Readout live>
        <div>{code}</div>
        <div>placed {shown} of {mn}; vector = [{v.join(', ')}]</div>
        <div>{mode === 'col' ? 'columns stay together: each color forms one block' : 'colors interleave: this is vec(Xᵀ), the vec of the transpose'}</div>
      </Readout>
    </Widget>
  )
}
