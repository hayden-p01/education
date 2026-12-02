import { useState } from 'react'
import { Controls, Readout, Select, Widget, useSweep } from '../../../../components'
import { kron, type Mat } from './vec'

const CELL = 38
const fmtCell = (v: number) => {
  const r = Math.round(v * 10) / 10
  const s = String(r)
  return s.length > 4 ? v.toFixed(0) : s
}
const bytesLabel = (b: number) => (b >= 1e12 ? `${(b / 1e12).toFixed(1)} TB` : b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${b} B`)

function Grid({ M, set, name }: { M: Mat; set: (r: number, c: number, v: number) => void; name: string }) {
  return (
    <div className="a5-cells a5-cells2">
      {M.map((r, i) =>
        r.map((x, j) => (
          <label key={`${i}-${j}`}>
            {name}
            {i + 1}
            {j + 1}
            <input type="number" value={x} step={1} onChange={(e) => set(i, j, Number.isFinite(Number(e.target.value)) ? Number(e.target.value) : 0)} aria-label={`${name} row ${i + 1} column ${j + 1}`} />
          </label>
        )),
      )}
    </div>
  )
}

export function KronBuilder() {
  const [A, setA] = useState<Mat>([
    [1, 2],
    [3, -1],
  ])
  const [B, setB] = useState<Mat>([
    [1, 0],
    [2, 1],
  ])
  const [blk, setBlk] = useState(0)
  const [size, setSize] = useState('1000')
  const anim = useSweep({ from: 0, to: 4, steps: 4, value: blk, setValue: setBlk })
  const K = kron(A, B)
  const b = Math.round(blk) - 1 // -1 means all blocks outlined, no single one picked
  const bi = b >= 0 ? Math.floor(b / 2) : -1
  const bj = b >= 0 ? b % 2 : -1
  const N = Number(size)
  const set = (M: Mat, f: (x: Mat) => void) => (r: number, c: number, v: number) => f(M.map((row, i) => row.map((x, j) => (i === r && j === c ? v : x))))

  return (
    <Widget title="Kronecker block builder" id="a5-kron">
      <Controls anim={anim}>
        <Select label="Layer size n (A and B are n×n)" value={size} options={['10', '100', '1000', '4096']} onChange={setSize} />
      </Controls>
      <div className="a5-pair">
        <Grid M={A} name="a" set={set(A, setA)} />
        <Grid M={B} name="b" set={set(B, setB)} />
      </div>
      <svg className="a5-svg" viewBox="0 0 440 190" role="img" aria-label={`The 4 by 4 Kronecker product of A and B. ${b >= 0 ? `Block ${bi + 1}, ${bj + 1} is highlighted.` : 'All four blocks are outlined.'}`}>
        <text x={20} y={18} className="t t-s a5-lab">
          A ⊗ B (4×4)
        </text>
        {K.map((r, i) =>
          r.map((x, j) => {
            const inBlock = Math.floor(i / 2) === bi && Math.floor(j / 2) === bj
            return (
              <g key={`${i}-${j}`}>
                <rect x={20 + j * CELL} y={28 + i * CELL} width={CELL - 3} height={CELL - 3} className={`a5-cell ${(Math.floor(i / 2) + Math.floor(j / 2)) % 2 ? 'a5-c1' : 'a5-c0'} ${inBlock ? 'on' : bi < 0 ? 'on' : 'off'}`} />
                <text x={20 + j * CELL + (CELL - 3) / 2} y={28 + i * CELL + CELL / 2 + 3} textAnchor="middle" className="t a5-num">
                  {fmtCell(x)}
                </text>
              </g>
            )
          }),
        )}
        {[0, 1].flatMap((i) => [0, 1].map((j) => <rect key={`${i}${j}`} x={18 + j * 2 * CELL} y={26 + i * 2 * CELL} width={2 * CELL - 1} height={2 * CELL - 1} className={`a5-block ${i === bi && j === bj ? 'sel' : ''}`} />))}
        {b >= 0 && (
          <text x={190} y={70} className="t a5-lab">
            {`a${bi + 1}${bj + 1} = ${A[bi][bj]}, so this block is ${A[bi][bj]}·B`}
          </text>
        )}
        {b < 0 && (
          <text x={190} y={70} className="t t-s a5-lab">
            Press Step: one block at a time
          </text>
        )}
      </svg>
      <Readout live>
        <div>A is 2×2, B is 2×2, so A ⊗ B is {K.length}×{K[0].length} (shape = rows multiply, columns multiply)</div>
        <div>n = {N}: A ⊗ B has {(N * N).toExponential(1)}² = {(N ** 4).toExponential(2)} entries, {bytesLabel(N ** 4 * 8)} in float64</div>
        <div>stored factors A and B: {2 * N * N} entries, {bytesLabel(2 * N * N * 8)}</div>
      </Readout>
    </Widget>
  )
}
