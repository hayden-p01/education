import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Widget, fmt, useAnimation } from '../../../../components'
import { MATS, frob, partialSum, subM, svdSmall, type M } from './smallSvd'

const W = 480
const CELL = 30

const fillOf = (x: number, mx: number): { className: string; opacity: number } => ({ className: x >= 0 ? 'm12a-pos' : 'm12a-neg', opacity: Math.min(1, Math.abs(x) / (mx || 1)) })

function Heat({ mat, x0, y0, mx, label }: { mat: M; x0: number; y0: number; mx: number; label: string }) {
  return (
    <g>
      {mat.map((row, i) =>
        row.map((x, j) => {
          const f = fillOf(x, mx)
          return <rect key={`${i}-${j}`} className={f.className} x={x0 + j * CELL} y={y0 + i * CELL} width={CELL - 2} height={CELL - 2} opacity={f.opacity} />
        }),
      )}
      <text className="m12a-tick" x={x0 + (mat[0].length * CELL) / 2 - 1} y={y0 - 8} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

/** Build A one rank-1 piece at a time and see where the columns of U and V live. */
export function SubspaceMap() {
  const [id, setId] = useState('wide')
  const A = MATS.find((m) => m.id === id)!.m
  const f = useMemo(() => svdSmall(A), [A])
  const m = A.length
  const n = A[0].length
  const steps = n // k = 0..n pieces; the last steps show the zero singular values
  const anim = useAnimation({ steps, intervalMs: 800, hold: 2, onFrame: () => undefined })
  const k = Math.min(anim.t, n)
  const Ak = useMemo(() => partialSum(f, k), [f, k])
  const mx = Math.max(...A.flat().map(Math.abs), 1e-9)
  const err = frob(subM(A, Ak))
  const sMax = f.s[0] || 1
  const x1 = 250
  const kind = k === 0 ? 'nothing added yet' : k <= f.rank ? `piece ${k}: σ${k} = ${fmt(f.s[k - 1], 3)}, adds a rank-1 term` : `σ${k} = 0: v${k} is in the null space, nothing to add`
  const bx0 = 40
  const bw = 40

  return (
    <Widget title="Rank-1 pieces and the four subspaces" id="m12a-subspace-map" ref={anim.ref}>
      <Controls anim={anim} label="Add the next piece">
        <Select
          label="Matrix"
          value={id}
          options={MATS.map((p) => ({ value: p.id, label: p.label }))}
          onChange={(v) => {
            setId(v)
            anim.goto(0)
          }}
        />
      </Controls>
      <svg
        className="m12a-svg"
        viewBox={`0 0 ${W} 330`}
        role="img"
        aria-label={`Left, the matrix A as a grid of ${m} by ${n} cells. Right, the sum of the first ${k} rank-1 pieces. Below, the singular values as bars. Error after ${k} pieces is ${fmt(err, 3)}.`}
      >
        <Heat mat={A} x0={20} y0={30} mx={mx} label="A" />
        <Heat mat={Ak} x0={x1} y0={30} mx={mx} label={`first ${k} pieces`} />
        <line className="m12a-axis" x1={20} y1={300} x2={20 + n * 70 + 30} y2={300} />
        {f.s.map((sg, i) => {
          const h = (sg / sMax) * 80
          return (
            <g key={i}>
              <rect className={i < k ? 'm12a-barOn' : 'm12a-barOff'} x={bx0 + i * 70 - 20} y={300 - Math.max(h, 1.5)} width={bw} height={Math.max(h, 1.5)} />
              <text className="m12a-tick" x={bx0 + i * 70} y={318} textAnchor="middle">{`σ${i + 1}`}</text>
            </g>
          )
        })}
      </svg>
      <Readout live>
        <div className="m12a-pre">
          {`A is ${m}×${n}, rank r = ${f.rank}. Pieces added: ${k} of ${n}.\n`}
          {`${kind}\n`}
          {`size of what is missing, ‖A − A_k‖ (Frobenius) = ${fmt(err, 3)}\n`}
          {k > f.rank ? `columns v${f.rank + 1} to v${n} of V span the null space N(A), dimension n − r = ${n - f.rank}` : `columns v1 to v${f.rank} of V span the row space, u1 to u${f.rank} span the column space`}
        </div>
      </Readout>
    </Widget>
  )
}
