import { memo, useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep, useUid, type Vec2 } from '../../../../components'
import { T, Y, band, costGrid, gaussNewton, levenbergMarquardt } from './m16bMath'

const W = 440
const N = 20
const A0 = 0
const A1 = 3
const B0 = -1.5
const B1 = 4
const NA = 30
const NB = 34
// data panel
const DX0 = 44
const DX1 = 424
const DY0 = 14
const DY1 = 170
// landscape panel
const LX0 = 44
const LX1 = 424
const LY0 = 226
const LY1 = 446
const dx = (t: number) => DX0 + ((DX1 - DX0) * t) / 2
const dy = (y: number) => DY1 - ((DY1 - DY0) * y) / 10
const lx = (a: number) => LX0 + ((LX1 - LX0) * (a - A0)) / (A1 - A0)
const ly = (b: number) => LY1 - ((LY1 - LY0) * (b - B0)) / (B1 - B0)
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const clampPt = (x: Vec2): [number, number, boolean] => {
  const a = clamp(x[0], A0, A1)
  const b = clamp(x[1], B0, B1)
  return [lx(a), ly(b), a !== x[0] || b !== x[1]]
}
const sci = (v: number) => (Math.abs(v) >= 1000 || (v !== 0 && Math.abs(v) < 0.01) ? v.toExponential(1) : fmt(v, 3))

const Landscape = memo(function Landscape() {
  const grid = useMemo(() => costGrid(A0, A1, B0, B1, NA, NB), [])
  const cw = (LX1 - LX0) / NA
  const ch = (LY1 - LY0) / NB
  return (
    <g>
      {grid.map((c, idx) => (
        <rect key={idx} className={`m16b-band m16b-band-${band(c)}`} x={LX0 + (idx % NA) * cw} y={LY0 + Math.floor(idx / NA) * ch} width={cw + 0.4} height={ch + 0.4} />
      ))}
    </g>
  )
})

type Method = 'gn' | 'lm'

/** Fit y = a exp(b t) one iteration at a time, in Gauss-Newton or Levenberg-Marquardt mode. */
export function CurveFitStepper() {
  const uid = useUid()
  const [method, setMethod] = useState<Method>('gn')
  const [a0, setA0] = useState(0.8)
  const [b0, setB0] = useState(0.1)
  const [it, setIt] = useState(0)
  const anim = useSweep({ from: 0, to: N, steps: N, value: it, setValue: setIt })
  const frames = useMemo(() => (method === 'gn' ? gaussNewton([a0, b0], N) : levenbergMarquardt([a0, b0], N)), [method, a0, b0])
  const k = clamp(Math.round(it), 0, N)
  const f = frames[k]
  const x = f.x
  const curve = useMemo(() => {
    const pts: string[] = []
    for (let i = 0; i <= 40; i++) {
      const t = (2 * i) / 40
      pts.push(`${dx(t).toFixed(1)},${clamp(dy(x[0] * Math.exp(x[1] * t)), -40, 400).toFixed(1)}`)
    }
    return pts.join(' ')
  }, [x])
  const trail = frames
    .slice(0, k + 1)
    .map((fr) => clampPt(fr.x))
    .map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(' ')
  const cur = clampPt(x)
  const tri = clampPt(f.trial)
  const start = clampPt(frames[0].x)
  const best = clampPt([1.469, 0.903])
  const rejected = k > 0 && !f.accepted
  const label = method === 'gn' ? 'Gauss-Newton' : 'Levenberg-Marquardt'
  return (
    <Widget title="Curve fit stepper: fit y = a exp(b t) one linearization at a time" id="m16b-stepper" ref={anim.ref}>
      <Controls anim={anim} label="One iteration per frame">
        <Select
          label="Method"
          value={method}
          options={[
            { value: 'gn', label: 'Gauss-Newton' },
            { value: 'lm', label: 'Levenberg-Marquardt' },
          ]}
          onChange={setMethod}
        />
        <Slider label="Start a" min={0.1} max={3} step={0.1} value={a0} onChange={setA0} />
        <Slider label="Start b" min={-1.5} max={3.5} step={0.1} value={b0} onChange={setB0} />
        <Slider label="Iteration" min={0} max={N} step={1} value={k} onChange={setIt} />
      </Controls>
      <svg
        className="m16b-svg"
        viewBox={`0 0 ${W} 470`}
        role="img"
        aria-label={`${label} after ${k} iterations. The fitted curve has a = ${fmt(x[0], 2)} and b = ${fmt(x[1], 2)}, with cost ${sci(f.cost)}.`}
      >
        <defs>
          <clipPath id={`${uid}d`}>
            <rect x={DX0} y={DY0} width={DX1 - DX0} height={DY1 - DY0} />
          </clipPath>
        </defs>
        <rect className="m16b-plot" x={DX0} y={DY0} width={DX1 - DX0} height={DY1 - DY0} />
        {[0, 5, 10].map((v) => (
          <text key={v} className="m16b-tick" x={DX0 - 6} y={dy(v) + 4} textAnchor="end">
            {v}
          </text>
        ))}
        <text className="m16b-tick" x={DX1} y={DY1 + 14} textAnchor="end">
          t
        </text>
        <g clipPath={`url(#${uid}d)`}>
          <polyline className="m16b-curve" points={curve} />
        </g>
        {T.map((t, i) => (
          <circle key={i} className="m16b-data" cx={dx(t)} cy={dy(Y[i])} r={4} />
        ))}
        <text className="m16b-lab" x={DX0 + 8} y={DY0 + 16}>
          y = a exp(b t)
        </text>

        <Landscape />
        <rect className="m16b-frame" x={LX0} y={LY0} width={LX1 - LX0} height={LY1 - LY0} />
        {[0, 1, 2, 3].map((v) => (
          <text key={v} className="m16b-tick" x={lx(v)} y={LY1 + 15} textAnchor="middle">
            {v}
          </text>
        ))}
        {[-1, 0, 2, 4].map((v) => (
          <text key={v} className="m16b-tick" x={LX0 - 6} y={ly(v) + 4} textAnchor="end">
            {v}
          </text>
        ))}
        <text className="m16b-lab" x={LX0 + 6} y={LY0 + 16}>
          cost over (a, b)
        </text>
        <text className="m16b-tick" x={LX1} y={LY1 + 15} textAnchor="end">
          a
        </text>
        <text className="m16b-tick" x={LX0 + 4} y={LY1 - 6}>
          b
        </text>
        <polyline className="m16b-trail" points={trail} />
        <circle className="m16b-best" cx={best[0]} cy={best[1]} r={6} />
        <circle className="m16b-start" cx={start[0]} cy={start[1]} r={4} />
        {k > 0 && (
          <>
            <line className={rejected ? 'm16b-try m16b-try-rej' : 'm16b-try'} x1={cur[0]} y1={cur[1]} x2={tri[0]} y2={tri[1]} />
            {rejected && <circle className="m16b-rej" cx={tri[0]} cy={tri[1]} r={5} />}
          </>
        )}
        <circle className={cur[2] ? 'm16b-cur m16b-off' : 'm16b-cur'} cx={cur[0]} cy={cur[1]} r={6} />
      </svg>
      <Readout live>
        <div>
          {label}, iteration {k}: a = {sci(x[0])}, b = {sci(x[1])}, cost = {sci(f.cost)}
        </div>
        {method === 'lm' && k > 0 && (
          <div>
            damping used = {sci(f.lambda)}, trial cost = {sci(f.trialCost)}: {f.accepted ? 'accepted, damping shrinks' : 'rejected, damping grows'}
          </div>
        )}
        {method === 'gn' && k > 0 && <div>step length = {sci(f.stepNorm)} (always taken, even when the cost rises)</div>}
        {cur[2] && <div>The point is off the plot (it sits on the edge).</div>}
        <div>Jacobian shape (8, 2), residual shape (8,). Ring: the best fit near (1.47, 0.90).</div>
      </Readout>
    </Widget>
  )
}
