import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { N_UPDATE, SPECTRA, adapterParams, energyKept, frobenius, lowRank, singularValues, type SpectrumKind } from './d3Math'

const PANEL = 144
const GAP = 24
const W = 3 * PANEL + 2 * GAP
const CELL = PANEL / N_UPDATE
const BAR_TOP = PANEL + 44
const BAR_H = 70
const H = BAR_TOP + BAR_H + 22

type Grid = number[][]

function Heat({ M, x0, y0, max, label }: { M: Grid; x0: number; y0: number; max: number; label: string }) {
  return (
    <g>
      <text className="d3-tick" x={x0 + PANEL / 2} y={y0 - 8} textAnchor="middle">
        {label}
      </text>
      {M.map((row, i) =>
        row.map((v, j) => (
          <rect key={`${i}-${j}`} className={v >= 0 ? 'd3-pos' : 'd3-neg'} x={x0 + j * CELL} y={y0 + i * CELL} width={CELL} height={CELL} fillOpacity={Math.min(1, Math.abs(v) / max)} />
        )),
      )}
      <rect className="d3-frame" x={x0} y={y0} width={PANEL} height={PANEL} />
    </g>
  )
}

/** A weight update as a heat map, and its best rank-r approximation from the top r singular directions. */
export function RankDial() {
  const [kind, setKind] = useState<SpectrumKind>('decay')
  const [r, setR] = useState(2)
  const anim = useSweep({ from: 0, to: N_UPDATE, steps: N_UPDATE, value: r, setValue: setR })
  const rr = Math.max(0, Math.min(N_UPDATE, Math.round(r)))

  const full = useMemo(() => lowRank(kind, N_UPDATE), [kind])
  const approx = useMemo(() => lowRank(kind, rr), [kind, rr])
  const err = useMemo(() => full.map((row, i) => row.map((v, j) => v - approx[i][j])), [full, approx])
  const s = singularValues(kind)
  const max = Math.max(...full.flat().map(Math.abs))
  const smax = s[0]
  const energy = energyKept(kind, rr)
  const relErr = frobenius(err) / frobenius(full)
  const params = adapterParams(N_UPDATE, N_UPDATE, rr)
  const big = adapterParams(4096, 4096, rr)
  const bw = (W - 20) / N_UPDATE

  return (
    <Widget title="Rank dial" id="d3-rank" ref={anim.ref}>
      <Controls anim={anim} label="Sweep the rank">
        <Slider label="Rank r" min={0} max={N_UPDATE} step={1} value={rr} onChange={setR} />
        <Select label="Update spectrum" value={kind} options={SPECTRA.map((x) => ({ value: x.id, label: x.label }))} onChange={setKind} />
      </Controls>
      <svg
        className="d3-svg d3-svg-rank"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`A 16 by 16 weight update, its best rank ${rr} approximation and the error, with a bar chart of the 16 singular values. Rank ${rr} keeps ${fmt(100 * energy, 1)} percent of the energy.`}
      >
        <Heat M={full} x0={0} y0={20} max={max} label="update" />
        <Heat M={approx} x0={PANEL + GAP} y0={20} max={max} label={`rank ${rr}`} />
        <Heat M={err} x0={2 * (PANEL + GAP)} y0={20} max={max} label="error" />
        {s.map((v, i) => {
          const h = (v / smax) * BAR_H
          return <rect key={i} className={i < rr ? 'd3-bar d3-bar-kept' : 'd3-bar'} x={10 + i * bw + 1} y={BAR_TOP + BAR_H - h} width={bw - 2} height={Math.max(0.5, h)} />
        })}
        <text className="d3-tick" x={W / 2} y={H - 4} textAnchor="middle">
          singular values, kept ones in color
        </text>
      </svg>
      <Readout live>
        <div className="d3-pre">
          {`rank r = ${rr} of ${N_UPDATE}\n`}
          {`energy kept: ${fmt(100 * energy, 1)}%   relative error: ${fmt(relErr, 3)}\n`}
          {`B and A hold ${params} numbers, the full update ${N_UPDATE * N_UPDATE}\n`}
          {`the same r on a 4096 by 4096 weight: ${big.toLocaleString('en-US')} numbers`}
        </div>
      </Readout>
    </Widget>
  )
}
