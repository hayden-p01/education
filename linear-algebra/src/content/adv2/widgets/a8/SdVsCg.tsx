import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { bowl, cgPath, contour, errorCurves, sdPath } from './iter'

type Mode = 'paths' | 'curves'
const W = 480
const H = 290
const CX = 240
const CY = 138
const S = 92

const pt = (p: number[]) => `${(CX + S * p[0]).toFixed(1)},${(CY - S * p[1]).toFixed(1)}`

const X0 = 54
const X1 = 462
const Y0 = 20
const Y1 = 226
const KC = 60
const cx = (k: number) => X0 + ((X1 - X0) * k) / KC
const cy = (e: number) => Y0 + ((Y1 - Y0) * -Math.log10(Math.min(1, Math.max(1e-14, e)))) / 14
const poly = (ys: number[]) => ys.map((e, k) => `${cx(k).toFixed(1)},${cy(e).toFixed(1)}`).join(' ')

export function SdVsCg() {
  const [mode, setMode] = useState<Mode>('paths')
  const [kappa, setKappa] = useState(20)
  const [k, setK] = useState(0)
  const [spread, setSpread] = useState(10)
  const [jacobi, setJacobi] = useState(false)

  const sweepP = useSweep({ from: 0, to: 12, steps: 12, value: k, setValue: setK })
  const [kc, setKc] = useState(KC)
  const sweepCurves = useSweep({ from: 0, to: KC, steps: 30, value: kc, setValue: setKc, intervalMs: 120 })
  const anim = mode === 'paths' ? sweepP : sweepCurves
  const kk = Math.round(k)

  const b = useMemo(() => bowl(kappa), [kappa])
  const sd = useMemo(() => sdPath(b.A, b.x0, 12), [b])
  const cg = useMemo(() => cgPath(b.A, b.x0, 12), [b])
  const levels = useMemo(() => {
    const f0 = 0.5 * sd.err[0] * sd.err[0]
    return [1, 0.5, 0.2, 0.07, 0.02].map((q) => contour(b.theta, kappa, q * f0))
  }, [b, kappa, sd])
  const curves = useMemo(() => errorCurves(spread, jacobi, KC), [spread, jacobi])
  const kcc = Math.round(kc)
  const rate = (kappa - 1) / (kappa + 1)

  return (
    <Widget title="Steepest descent versus conjugate gradients" id="a8-cg">
      <Controls anim={anim}>
        <Select
          label="Mode"
          value={mode}
          options={[
            { value: 'paths', label: '2D bowl: the paths' },
            { value: 'curves', label: '40 unknowns: error curves' },
          ]}
          onChange={setMode}
        />
        {mode === 'paths' ? (
          <>
            <Slider label="Condition number κ" min={1.5} max={50} step={0.5} value={kappa} onChange={setKappa} />
            <Slider label="Iteration" min={0} max={12} step={1} value={k} onChange={setK} />
          </>
        ) : (
          <>
            <Slider label="Row scale spread" min={1} max={30} step={1} value={spread} onChange={setSpread} format={(v) => `${v}×`} />
            <Toggle label="Diagonal (Jacobi) preconditioner" checked={jacobi} onChange={setJacobi} />
            <Slider label="Iterations shown" min={0} max={KC} step={1} value={kc} onChange={setKc} />
          </>
        )}
      </Controls>
      {mode === 'paths' ? (
        <svg className="a8-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Contours of a quadratic bowl with condition number ${kappa}. Steepest descent zigzags toward the minimum at the center, conjugate gradients lands in two steps.`}>
          {levels.map((c, i) => (
            <polyline key={i} className={i === 0 ? 'a8-contour a8-contour-0' : 'a8-contour'} points={c.map(pt).join(' ')} />
          ))}
          <polyline className="a8-sd" points={sd.pts.slice(0, kk + 1).map(pt).join(' ')} />
          <polyline className="a8-cg" points={cg.pts.slice(0, Math.min(kk, 2) + 1).map(pt).join(' ')} />
          {sd.pts.slice(0, kk + 1).map((p, i) => (
            <circle key={i} className="a8-sd-dot" cx={CX + S * p[0]} cy={CY - S * p[1]} r={3} />
          ))}
          {cg.pts.slice(0, Math.min(kk, 2) + 1).map((p, i) => (
            <circle key={i} className="a8-cg-dot" cx={CX + S * p[0]} cy={CY - S * p[1]} r={4.5} />
          ))}
          <circle className="a8-opt" cx={CX} cy={CY} r={8} />
          <text className="a8-lab-heat" x={14} y={24}>
            steepest descent
          </text>
          <text className="a8-lab-acc" x={14} y={44}>
            conjugate gradients
          </text>
        </svg>
      ) : (
        <svg className="a8-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Relative error in the A norm against iteration on a log scale, for steepest descent and conjugate gradients, with the square root of kappa bound.">
          {[0, 4, 8, 12].map((d) => (
            <g key={d}>
              <line className="a8-grid" x1={X0} x2={X1} y1={cy(Math.pow(10, -d))} y2={cy(Math.pow(10, -d))} />
              <text className="a8-tick" x={X0 - 6} y={cy(Math.pow(10, -d)) + 4} textAnchor="end">
                {d === 0 ? '1' : `1e-${d}`}
              </text>
            </g>
          ))}
          {[0, 20, 40, 60].map((t) => (
            <text key={t} className="a8-tick" x={cx(t)} y={Y1 + 20} textAnchor="middle">
              {t}
            </text>
          ))}
          <polyline className="a8-c-ref" points={poly(curves.boundCg)} />
          <polyline className="a8-c-ref2" points={poly(curves.boundSd)} />
          <polyline className="a8-c-ray" points={poly(curves.sd.slice(0, kcc + 1))} />
          <polyline className="a8-c-vec" points={poly(curves.cg.slice(0, kcc + 1))} />
          <line className="a8-mark" x1={cx(kcc)} x2={cx(kcc)} y1={Y0} y2={Y1} />
          <text className="a8-lab-heat" x={X0 + 4} y={Y1 + 42}>
            descent
          </text>
          <text className="a8-lab-acc" x={X0 + 66} y={Y1 + 42}>
            CG
          </text>
          <text className="a8-ax" x={X1} y={Y1 + 42} textAnchor="end">
            iteration
          </text>
        </svg>
      )}
      <Readout live>
        {mode === 'paths' ? (
          <>
            <div>
              κ = {kappa.toFixed(1)}; steepest descent shrinks the worst-case error by (κ−1)/(κ+1) = {rate.toFixed(3)} per step
            </div>
            <div>
              iteration {kk}: energy error of steepest descent {sd.err[kk].toExponential(2)}, of CG {cg.err[Math.min(kk, 12)].toExponential(2)} (start {sd.err[0].toFixed(2)})
            </div>
          </>
        ) : (
          <>
            <div>
              κ of the {jacobi ? 'preconditioned' : 'plain'} system = {curves.kappa.toFixed(0)}, so √κ = {Math.sqrt(curves.kappa).toFixed(1)}
            </div>
            <div>
              after {kcc} iterations: descent {curves.sd[kcc].toExponential(1)}, CG {curves.cg[kcc].toExponential(1)}, CG bound {curves.boundCg[kcc].toExponential(1)}
            </div>
          </>
        )}
      </Readout>
    </Widget>
  )
}
