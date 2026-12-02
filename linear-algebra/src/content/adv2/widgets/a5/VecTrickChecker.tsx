import { useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { kron, matmul, matvec, maxAbsDiff, randMat, transpose, vecCol, vecRow } from './vec'

const ROW = 24

function Strip({ x, v, label, scale, cls }: { x: number; v: number[]; label: string; scale: number; cls?: string }) {
  return (
    <g>
      <text x={x + 45} y={16} textAnchor="middle" className="t t-s a5-lab">
        {label}
      </text>
      {v.map((a, i) => (
        <g key={i}>
          <rect x={x} y={26 + i * ROW} width={90} height={ROW - 3} className={`a5-heat ${a < 0 ? 'neg' : 'pos'} ${cls ?? ''}`} style={{ fillOpacity: Math.min(1, Math.abs(a) / Math.max(scale, 1e-9)) * 0.85 + 0.04 }} />
          <text x={x + 45} y={26 + i * ROW + ROW / 2 + 1} textAnchor="middle" className="t t-s a5-num">
            {Math.abs(a) < 1e-9 ? '0' : String(Math.round(a * 100) / 100)}
          </text>
        </g>
      ))}
    </g>
  )
}

export function VecTrickChecker() {
  const [m, setM] = useState(2)
  const [n, setN] = useState(3)
  const [p, setP] = useState(2)
  const [q, setQ] = useState(2)
  const [seed, setSeed] = useState(1)
  const [wrong, setWrong] = useState(false)
  const anim = useSweep({ from: 1, to: 9, steps: 8, value: seed, setValue: setSeed })
  const s = Math.round(seed)
  const A = randMat(m, n, s * 3 + 1)
  const X = randMat(n, p, s * 3 + 2)
  const B = randMat(p, q, s * 3 + 3)
  const Y = matmul(matmul(A, X), B)
  const K = kron(transpose(B), A)
  const vec = wrong ? vecRow : vecCol
  const lhs = vec(Y)
  const rhs = matvec(K, vec(X))
  const diff = lhs.map((x, i) => x - rhs[i])
  const err = maxAbsDiff(lhs, rhs)
  const scale = Math.max(...lhs.map(Math.abs), ...rhs.map(Math.abs))
  const H = 36 + lhs.length * ROW

  return (
    <Widget title="Vec trick checker" id="a5-check">
      <Controls anim={anim}>
        <Slider label="m (rows of A)" min={1} max={4} step={1} value={m} onChange={setM} />
        <Slider label="n (cols of A, rows of X)" min={1} max={4} step={1} value={n} onChange={setN} />
        <Slider label="p (cols of X, rows of B)" min={1} max={4} step={1} value={p} onChange={setP} />
        <Slider label="q (cols of B)" min={1} max={4} step={1} value={q} onChange={setQ} />
        <Toggle label="Use NumPy's row-major flatten (the bug)" checked={wrong} onChange={setWrong} />
      </Controls>
      <svg className="a5-svg" viewBox={`0 0 440 ${H}`} role="img" aria-label={`Three columns of numbers: ${wrong ? 'row-major' : 'column-major'} vec of A X B, the Kronecker matrix times the vec of X, and their difference. Largest difference ${err.toFixed(2)}.`}>
        <Strip x={20} v={lhs} label={wrong ? 'flatten(AXB)' : 'vec(AXB)'} scale={scale} />
        <Strip x={175} v={rhs} label="(Bᵀ⊗A)·vec(X)" scale={scale} />
        <Strip x={330} v={diff} label="difference" scale={scale} cls="diff" />
      </svg>
      <Readout live>
        <div>A {m}×{n}, X {n}×{p}, B {p}×{q}: AXB is {m}×{q}, vec has length {m * q}</div>
        <div>Bᵀ⊗A is {K.length}×{K[0].length} = {K.length * K[0].length} entries; computing A@X@B needs {m * n * p + m * p * q} multiplications</div>
        <div>max |difference| = {err.toFixed(2)} {err < 1e-9 ? '(identity holds)' : '(identity fails: wrong vec)'} · draw {s}</div>
      </Readout>
    </Widget>
  )
}
