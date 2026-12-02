import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, norm, useAnimation, useUid, type Vec2 } from '../../../../components'
import { Handle } from './Handle'
import { STEP_RULES, contraction, fQuad, gdPath, gdStep, newtonPath, stepsToShrink, valleyHessian, type StepRule, TILT } from './m16aMath'

const W = 480
const Hh = 320
const S = 80
const sx = (x: number) => W / 2 + S * x
const sy = (y: number) => Hh / 2 - S * y
const FRAMES = 40

type Method = 'both' | 'gd' | 'newton'

const polyline = (pts: Vec2[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${sx(q[0]).toFixed(1)},${sy(q[1]).toFixed(1)}`).join('')

/** Gradient descent and Newton on a tilted valley with eigenvalues 1 and kappa. */
export function OptimizerRace() {
  const [expo, setExpo] = useState(1.5)
  const [start, setStart] = useState<Vec2>([-2.2, 1.3])
  const [method, setMethod] = useState<Method>('both')
  const [rule, setRule] = useState<StepRule>('best')
  const svgRef = useRef<SVGSVGElement>(null)
  const uid = useUid()

  const anim = useAnimation({ steps: FRAMES, intervalMs: 260, hold: 6, onFrame: () => undefined })
  const { refresh } = anim
  useEffect(() => refresh(), [expo, start, method, rule, refresh])
  const t = anim.t

  const kappa = Math.round(10 ** expo * 10) / 10
  const H = useMemo(() => valleyHessian(kappa), [kappa])
  const eta = gdStep(kappa, rule)
  const gd = useMemo(() => gdPath(H, start, eta, FRAMES), [H, start, eta])
  const nt = useMemo(() => newtonPath(H, start, FRAMES), [H, start])
  const f0 = fQuad(H, start)
  const rho = contraction(kappa, eta)
  const need = stepsToShrink(rho, 1e-3)

  const ellipses = useMemo(() => {
    const c = Math.cos(TILT)
    const s = Math.sin(TILT)
    return [0, 1, 2, 3, 4, 5, 6].map((k) => {
      const lev = f0 * 4 ** -k
      const a = Math.sqrt(2 * lev)
      const b = Math.sqrt((2 * lev) / kappa)
      let d = ''
      for (let i = 0; i <= 120; i++) {
        const ph = (2 * Math.PI * i) / 120
        const u = a * Math.cos(ph)
        const v = b * Math.sin(ph)
        const x = c * u - s * v
        const y = s * u + c * v
        d += `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`
      }
      return d
    })
  }, [f0, kappa])

  const showGd = method !== 'newton'
  const showNt = method !== 'gd'
  const gdNow = gd[Math.min(t, FRAMES)]
  const ntNow = nt[Math.min(t, FRAMES)]
  const clamp = (x: number, y: number): Vec2 => [Math.max(-2.9, Math.min(2.9, Math.round(x * 20) / 20)), Math.max(-1.9, Math.min(1.9, Math.round(y * 20) / 20))]
  const fmtE = (v: number) => (v === 0 || v < 1e-12 ? '0' : v < 0.01 ? v.toExponential(1) : fmt(v, 3))

  return (
    <Widget title="Optimizer race on a narrow valley" id="m16a-optimizer-race" ref={anim.ref}>
      <Controls anim={anim} label="Advance the iterations">
        <Slider label="Condition number κ" min={0} max={2} step={0.1} value={expo} onChange={setExpo} format={() => fmt(kappa, kappa < 10 ? 1 : 0)} />
        <Select
          label="Method"
          value={method}
          options={[
            { value: 'both', label: 'both' },
            { value: 'gd', label: 'gradient descent' },
            { value: 'newton', label: 'Newton' },
          ]}
          onChange={setMethod}
        />
        <Select label="Gradient step" value={rule} options={STEP_RULES} onChange={setRule} />
      </Controls>
      <svg
        ref={svgRef}
        className="m16a-svg"
        viewBox={`0 0 ${W} ${Hh}`}
        role="img"
        aria-label={`Level sets of a quadratic with condition number ${fmt(kappa, 1)}. After ${t} iterations gradient descent is at distance ${fmt(norm(gdNow), 3)} from the minimum and Newton at ${fmt(norm(ntNow), 3)}.`}
      >
        <defs>
          <clipPath id={`${uid}rc`}>
            <rect x={0} y={0} width={W} height={Hh} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}rc)`}>
          <line className="m16a-axis" x1={0} y1={sy(0)} x2={W} y2={sy(0)} />
          <line className="m16a-axis" x1={sx(0)} y1={0} x2={sx(0)} y2={Hh} />
          {ellipses.map((d, i) => (
            <path key={i} className="m16a-lvl" d={d} />
          ))}
          {showGd && <path className="m16a-gd" d={polyline(gd.slice(0, t + 1))} />}
          {showGd && gd.slice(0, t + 1).map((q, i) => <circle key={i} className="m16a-gd-dot" cx={sx(q[0])} cy={sy(q[1])} r={i === t ? 4.5 : 2.5} />)}
          {showNt && <path className="m16a-nt" d={polyline(nt.slice(0, t + 1))} />}
          {showNt && nt.slice(0, Math.min(t, 3) + 1).map((q, i) => <circle key={i} className="m16a-nt-dot" cx={sx(q[0])} cy={sy(q[1])} r={4.5} />)}
        </g>
        <circle className="m16a-min" cx={sx(0)} cy={sy(0)} r={3} />
        <Handle
          svgRef={svgRef}
          cx={sx(start[0])}
          cy={sy(start[1])}
          label="the start point"
          valueText={`x ${fmt(start[0])}, y ${fmt(start[1])}`}
          tone="a"
          onDrag={(x, y) => setStart(clamp((x - W / 2) / S, (Hh / 2 - y) / S))}
          onNudge={(dx, dy) => setStart((q) => clamp(q[0] + dx / S, q[1] - dy / S))}
        />
      </svg>
      <Readout live>
        <div className="m16a-pre">
          {`iteration ${t}    eigenvalues of H: 1 and ${fmt(kappa, 1)}\n`}
          {`gradient descent, step ${fmt(eta, 3)}: distance ${fmtE(norm(gdNow))}, f = ${fmtE(fQuad(H, gdNow))}\n`}
          {`Newton: distance ${fmtE(norm(ntNow))}, f = ${fmtE(fQuad(H, ntNow))}\n`}
          {`per-step shrink factor for gradient descent: ${rho >= 1 ? '1 or more (diverges)' : fmt(rho, 4)}\n`}
          {`steps to cut the distance 1000 times: gradient descent ${Number.isFinite(need) ? need : 'never'}, Newton 1`}
        </div>
      </Readout>
    </Widget>
  )
}
