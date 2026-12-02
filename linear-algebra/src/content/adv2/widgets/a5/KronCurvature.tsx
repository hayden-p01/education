import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { curvature, type Mat } from './vec'

const C = 22
const GAP = 14

function Heat({ M, x, label, scale, diff }: { M: Mat; x: number; label: string; scale: number; diff?: boolean }) {
  return (
    <g>
      <text x={x + (6 * C) / 2} y={16} textAnchor="middle" className="t t-s a5-lab">
        {label}
      </text>
      {M.map((r, i) =>
        r.map((v, j) => (
          <rect key={`${i}-${j}`} x={x + j * C} y={26 + i * C} width={C - 1} height={C - 1} className={`a5-heat ${diff ? 'diff' : v < 0 ? 'neg' : 'pos'}`} style={{ fillOpacity: Math.min(1, Math.abs(v) / scale) * 0.9 + 0.03 }} />
        )),
      )}
    </g>
  )
}

export function KronCurvature() {
  const [rho, setRho] = useState(0)
  const anim = useSweep({ from: 0, to: 1.2, steps: 12, value: rho, setValue: setRho })
  const c = useMemo(() => curvature(Math.round(rho * 100) / 100), [rho])
  const scale = Math.max(...c.F.flat().map(Math.abs))
  const d = c.F.map((r, i) => r.map((x, j) => Math.abs(x - c.Fk[i][j])))
  return (
    <Widget title="Kronecker curvature on a tiny layer" id="a5-curv">
      <Controls anim={anim}>
        <Slider label="Coupling ρ between gradient size and activation" min={0} max={1.2} step={0.05} value={rho} onChange={setRho} format={(v) => v.toFixed(2)} />
      </Controls>
      <svg className="a5-svg" viewBox="0 0 440 180" role="img" aria-label={`Exact 6 by 6 Fisher block, its Kronecker approximation and their absolute difference. Relative error ${(c.relErr * 100).toFixed(0)} percent.`}>
        <Heat M={c.F} x={6} label="exact F" scale={scale} />
        <Heat M={c.Fk} x={6 + 6 * C + GAP} label="Σₐ ⊗ Σ_g" scale={scale} />
        <Heat M={d} x={6 + 2 * (6 * C + GAP)} label="|difference|" scale={scale} diff />
      </svg>
      <Readout live>
        <div>relative error ‖F − Σₐ⊗Σ_g‖ / ‖F‖ = {(c.relErr * 100).toFixed(1)}%</div>
        <div>step F⁻¹v versus (Σₐ⊗Σ_g)⁻¹v differ in direction by {c.stepAngle.toFixed(1)}° (damping 0.05)</div>
        <div>full block: 6×6 = 36 entries; factors: 3×3 + 2×2 = 13 entries</div>
      </Readout>
    </Widget>
  )
}
