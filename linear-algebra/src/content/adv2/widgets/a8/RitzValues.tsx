import { useMemo, useState } from 'react'
import { Controls, Readout, Toggle, Widget, useSweep } from '../../../../components'
import { ritzRun } from './iter'

const W = 480
const H = 330
const X0 = 24
const X1 = 456
const LO = 0.5
const HI = 14.5
const Y0 = 26
const ROW = 4.8
const KMAX = 50
const px = (v: number) => X0 + ((X1 - X0) * (v - LO)) / (HI - LO)

export function RitzValues() {
  const [floating, setFloating] = useState(false)
  const [k, setK] = useState(1)
  const run = useMemo(() => ritzRun(!floating, KMAX), [floating])
  const kMax = run.rows.length
  const anim = useSweep({ from: 1, to: kMax, steps: kMax - 1, value: k, setValue: setK, intervalMs: 110 })
  const kk = Math.min(Math.max(1, Math.round(k)), kMax)
  const eigTop = run.eig[run.eig.length - 1]
  const eigLow = Math.min(...run.eig)
  const copies = run.rows[kk - 1].filter((v) => Math.abs(v - eigTop) < 1e-6).length
  const locked = (v: number) => run.eig.some((e) => Math.abs(e - v) < 1e-6)
  const yEig = Y0 + ROW * KMAX + 16

  return (
    <Widget title="Ritz values appear" id="a8-ritz">
      <Controls anim={anim}>
        <Toggle label="Floating point, no reorthogonalization" checked={floating} onChange={setFloating} />
      </Controls>
      <svg className="a8-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Each row k shows the eigenvalues of the k by k Lanczos matrix. They lock onto the true eigenvalues, marked at the bottom, starting from the two ends.">
        {run.rows.slice(0, kk).map((row, i) =>
          row.map((v, j) => (
            <circle
              key={`${i}-${j}`}
              className={locked(v) ? (Math.abs(v - eigTop) < 1e-6 && floating && row.filter((u) => Math.abs(u - eigTop) < 1e-6).length > 1 ? 'a8-ritz-ghost' : 'a8-ritz-lock') : 'a8-ritz'}
              cx={px(v)}
              cy={Y0 + ROW * i}
              r={1.9}
            />
          )),
        )}
        <line className="a8-mark" x1={X0} x2={X1} y1={Y0 + ROW * (kk - 1)} y2={Y0 + ROW * (kk - 1)} />
        {run.eig.map((e) => (
          <line key={e} className="a8-eig" x1={px(e)} x2={px(e)} y1={yEig - 8} y2={yEig + 8} />
        ))}
        <text className="a8-ax" x={X0} y={yEig + 30}>
          true eigenvalues
        </text>
        <text className="a8-ax" x={X1} y={yEig + 30} textAnchor="end">
          row k = Ritz values of T_k
        </text>
        <text className="a8-lab-ok" x={X0} y={16}>
          green: matches an eigenvalue
        </text>
      </svg>
      <Readout live>
        <div>
          step k = {kk}: largest Ritz value {Math.max(...run.rows[kk - 1]).toFixed(8)} (true {eigTop}, error {Math.abs(Math.max(...run.rows[kk - 1]) - eigTop).toExponential(1)}), smallest {Math.min(...run.rows[kk - 1]).toFixed(6)} (true {eigLow})
        </div>
        <div>
          loss of orthogonality max|QᵀQ − I| = {run.ortho[kk - 1].toExponential(1)}; Ritz values equal to the top eigenvalue: {copies}
          {floating && copies > 1 ? ' (ghost copies)' : ''}
        </div>
        <div>{floating ? `${kMax} steps run on a 30 by 30 matrix` : `reorthogonalized: the process ends at step ${kMax}, when the basis spans everything`}</div>
      </Readout>
    </Widget>
  )
}
