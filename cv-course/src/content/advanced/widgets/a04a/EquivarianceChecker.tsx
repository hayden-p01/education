import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { applyT, globalMax, KERNEL, layer, makeInput, maxAbsDiff, N, transformOutput, type Grid, type Layer, type Transform } from './equivariance'
import './widgets.css'

const CELL = 5.5
const PW = N * CELL
const GAP = 14
const LEFT = 26
const ROW = PW + 16
const W = LEFT + 3 * PW + 2 * GAP + 4
const EPS = 1e-9

const LAYERS: { value: Layer; label: string }[] = [
  { value: 'plain', label: 'plain convolution' },
  { value: 'lift', label: 'C4 lifting conv (4 channels)' },
  { value: 'liftmax', label: 'C4 lifting + max over orientations' },
]
const TRANSFORMS: { value: 'shift' | 'rot'; label: string }[] = [
  { value: 'shift', label: 'translate (circular)' },
  { value: 'rot', label: 'rotate' },
]
const TURNS = [0, 1, 2, 3].map((q) => ({ value: q, label: `${q * 90} degrees` }))

function Heat({ g, x, y, scale, signed }: { g: Grid; x: number; y: number; scale: number; signed: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="eqv-bg" width={g.length * CELL} height={g.length * CELL} />
      {g.flatMap((row, i) =>
        row.map((v, j) => {
          const a = Math.min(1, Math.abs(v) / scale)
          if (a < 0.02) return null
          return <rect key={`${i}-${j}`} className={v < 0 && signed ? 'eqv-neg' : 'eqv-pos'} x={j * CELL} y={i * CELL} width={CELL} height={CELL} opacity={a} />
        }),
      )}
    </g>
  )
}

export function EquivarianceChecker() {
  const [kind, setKind] = useState<'shift' | 'rot'>('shift')
  const [s, setS] = useState(2)
  const [q, setQ] = useState(1)
  const [lay, setLay] = useState<Layer>('plain')
  const anim = useSweep({ from: -4, to: 4, steps: 8, value: s, setValue: setS })
  const t: Transform = kind === 'shift' ? { kind, s: Math.round(s) } : { kind, q }

  const m = useMemo(() => {
    const x = makeInput()
    const tx = applyT(x, t)
    const a = layer(lay, tx) // layer(T(x))
    const b = transformOutput(lay, layer(lay, x), t) // T(layer(x))
    const d = a.map((g, c) => g.map((row, i) => row.map((v, j) => v - b[c][i][j])))
    const scale = Math.max(1e-9, ...a.flatMap((g) => g.flat().map(Math.abs)), ...b.flatMap((g) => g.flat().map(Math.abs)))
    return { x, tx, a, b, d, scale, diff: maxAbsDiff(a, b), gA: globalMax(a), gB: globalMax(layer(lay, x)) }
  }, [lay, kind, s, q]) // eslint-disable-line react-hooks/exhaustive-deps

  const same = m.diff < EPS
  const pooled = Math.abs(m.gA - m.gB) < EPS
  const rows = m.a.length
  const H = 16 + PW + 14 + rows * ROW
  const verdict = same ? (lay === 'liftmax' && kind === 'rot' ? 'equivariant (the map rotates with the input)' : 'equivariant') : 'not equivariant'
  const note =
    lay === 'lift' && kind === 'rot' && t.kind === 'rot' && t.q > 0
      ? `T(layer(x)) rotates each map and shifts the orientation channels by ${t.q}.`
      : lay === 'lift' && kind === 'rot'
        ? 'No turn, so no channel shift.'
        : 'T acts on each map directly.'

  return (
    <Widget title="Equivariance checker" id="equivariance-checker">
      <div className="eqv">
        <Controls anim={anim} label="Shift sweep controls">
          <Select label="Transform" value={kind} options={TRANSFORMS} onChange={setKind} />
          {kind === 'shift' ? (
            <Slider label="shift" min={-4} max={4} step={1} value={s} onChange={setS} unit="px" />
          ) : (
            <Select label="angle" value={q} options={TURNS} onChange={setQ} />
          )}
          <Select label="Layer" value={lay} options={LAYERS} onChange={setLay} />
        </Controls>
        <svg viewBox={`0 -4 ${W} ${H + 4}`} role="img" aria-label="Input, transformed input, kernel, then maps for layer of transformed input, transformed layer output, and their difference">
          <text className="eqv-t" x={LEFT} y={9}>x</text>
          <Heat g={m.x} x={LEFT} y={14} scale={1} signed={false} />
          <text className="eqv-t" x={LEFT + PW + GAP} y={9}>T(x)</text>
          <Heat g={m.tx} x={LEFT + PW + GAP} y={14} scale={1} signed={false} />
          <text className="eqv-t" x={LEFT + 2 * (PW + GAP)} y={9}>kernel</text>
          <Heat g={KERNEL} x={LEFT + 2 * (PW + GAP)} y={14} scale={1} signed />
          {m.a.map((_, c) => {
            const y0 = 16 + PW + 14 + c * ROW
            return (
              <g key={c}>
                <text className="eqv-t" x={0} y={y0 + 44}>{rows > 1 ? `ch ${c}` : ''}</text>
                {[m.a[c], m.b[c], m.d[c]].map((g, p) => (
                  <g key={p}>
                    {c === 0 && (
                      <text className="eqv-t" x={LEFT + p * (PW + GAP)} y={y0 - 3}>
                        {['layer(T(x))', 'T(layer(x))', 'difference'][p]}
                      </text>
                    )}
                    <Heat g={g} x={LEFT + p * (PW + GAP)} y={y0} scale={m.scale} signed />
                  </g>
                ))}
              </g>
            )
          })}
        </svg>
        <Readout live>
          max |layer(T(x)) - T(layer(x))| = {m.diff.toFixed(3)}
          <br />
          verdict: <span className="eqv-verdict">{verdict}</span>
          <br />
          {note}
          {lay !== 'plain' && (
            <>
              <br />
              global max pooled, transformed input vs original: {m.gA.toFixed(2)} vs {m.gB.toFixed(2)} ({pooled ? 'invariant' : 'not invariant'})
            </>
          )}
        </Readout>
      </div>
    </Widget>
  )
}
