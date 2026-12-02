import { useMemo, useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, fmtMat, useSweep, useUid, type Vec2 } from '../../../../components'
import { Handle } from './Handle'
import { classify, contourPath, dwF, dwGrad, dwHess, modelGain, newtonStep, symEig } from './m16aMath'

const W = 480
const H = 300
const S = 120 // pixels per world unit
const sx = (x: number) => W / 2 + S * x
const sy = (y: number) => H / 2 - S * y
const BOX: [number, number, number, number] = [-2, 2, -1.25, 1.25]
const LEVELS = [-0.03, 0.05, 0.15, 0.25, 0.4, 0.7, 1.1, 1.8, 3]
const TMAX = 1.2

// Slice panel
const SW = 480
const SH = 190
const tx = (t: number) => 30 + ((t + TMAX) / (2 * TMAX)) * 420

type Dir = 'flat' | 'steep' | 'custom'

/** Non-quadratic function with a draggable point: contours of f, contours of its second-order model, and a 1D slice. */
export function LocalBowl() {
  const [p, setP] = useState<Vec2>([0.9, 0.5])
  const [dir, setDir] = useState<Dir>('flat')
  const [angle, setAngle] = useState(45)
  const svgRef = useRef<SVGSVGElement>(null)
  const uid = useUid()

  const anim = useSweep({
    from: -1.6,
    to: 1.6,
    steps: 16,
    value: p[0],
    setValue: (x) => setP((q) => [Math.round(x * 1000) / 1000, q[1]]),
    intervalMs: 500,
  })

  const fLines = useMemo(() => LEVELS.map((c) => contourPath(dwF, BOX, 80, c, sx, sy)), [])
  const f0 = dwF(p[0], p[1])
  const g = dwGrad(p[0], p[1])
  const h = dwHess(p[0], p[1])
  const eig = symEig(h)
  const kind = classify(eig.values)
  const model = (x: number, y: number) => {
    const d: Vec2 = [x - p[0], y - p[1]]
    return f0 + modelGain(g, h, d)
  }
  const mLevels = [-0.3, -0.15, 0, 0.15, 0.3, 0.8]
  const mLines = mLevels.map((o) => contourPath(model, BOX, 50, f0 + o, sx, sy))

  const u: Vec2 = dir === 'flat' ? eig.vectors[0] : dir === 'steep' ? eig.vectors[1] : [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)]
  const slope = g[0] * u[0] + g[1] * u[1]
  const curv = h[0] * u[0] * u[0] + 2 * h[1] * u[0] * u[1] + h[3] * u[1] * u[1]

  const ts = Array.from({ length: 61 }, (_, i) => -TMAX + (2 * TMAX * i) / 60)
  const fs = ts.map((t) => dwF(p[0] + t * u[0], p[1] + t * u[1]))
  const lo = Math.min(...fs)
  const hi = Math.max(...fs)
  const pad = 0.15 * (hi - lo) + 0.05
  const ylo = lo - pad
  const yhi = hi + pad
  const ty = (v: number) => 170 - ((v - ylo) / (yhi - ylo)) * 150
  const fpath = ts.map((t, i) => `${i ? 'L' : 'M'}${tx(t).toFixed(1)},${ty(fs[i]).toFixed(1)}`).join('')
  const qAt = (t: number) => f0 + slope * t + 0.5 * curv * t * t
  const qpath = ts.map((t, i) => `${i ? 'L' : 'M'}${tx(t).toFixed(1)},${ty(qAt(t)).toFixed(1)}`).join('')
  const lpath = `M${tx(-TMAX).toFixed(1)},${ty(f0 - slope * TMAX).toFixed(1)}L${tx(TMAX).toFixed(1)},${ty(f0 + slope * TMAX).toFixed(1)}`
  const f1 = dwF(p[0] + u[0], p[1] + u[1])
  const q1 = qAt(1)

  const nd = kind === 'bowl' ? newtonStep(g, h) : null
  const bottom: Vec2 | null = nd ? [p[0] + nd[0], p[1] + nd[1]] : null
  const inBox = (v: Vec2) => v[0] > BOX[0] && v[0] < BOX[1] && v[1] > BOX[2] && v[1] < BOX[3]

  const clamp = (x: number, y: number): Vec2 => [Math.max(-1.95, Math.min(1.95, Math.round(x * 100) / 100)), Math.max(-1.2, Math.min(1.2, Math.round(y * 100) / 100))]
  const [hr1, hr2] = fmtMat(h)
  const kindText = kind === 'bowl' ? 'bowl (both curvatures positive)' : kind === 'saddle' ? 'saddle (one curvature negative)' : 'flat or ridge-like'

  return (
    <Widget title="Local bowl explorer" id="m16a-local-bowl" ref={anim.ref}>
      <Controls anim={anim} label="Move the point along y = const">
        <Select
          label="Slice direction"
          value={dir}
          options={[
            { value: 'flat', label: 'flattest eigen-direction' },
            { value: 'steep', label: 'steepest eigen-direction' },
            { value: 'custom', label: 'custom angle' },
          ]}
          onChange={setDir}
        />
        <Slider
          label="Custom angle"
          min={0}
          max={175}
          step={5}
          value={angle}
          onChange={(v) => {
            setAngle(v)
            setDir('custom')
          }}
          unit="°"
        />
      </Controls>
      <svg
        ref={svgRef}
        className="m16a-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Contours of a double-well function and of its second-order model at the point (${fmt(p[0])}, ${fmt(p[1])}). The model there is a ${kindText}. Eigenvalues ${fmt(eig.values[0])} and ${fmt(eig.values[1])}.`}
      >
        <defs>
          <clipPath id={`${uid}box`}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}box)`}>
          {fLines.map((d, i) => (
            <path key={i} className="m16a-lvl" d={d} />
          ))}
          {mLines.map((d, i) => (
            <path key={i} className={mLevels[i] === 0 ? 'm16a-model m16a-model0' : 'm16a-model'} d={d} />
          ))}
          {[0, 1].map((k) => {
            const lam = eig.values[k]
            const L = Math.min(0.9, 0.35 / Math.sqrt(Math.max(Math.abs(lam), 0.05)))
            const v = eig.vectors[k]
            return (
              <line
                key={k}
                className={lam >= 0 ? 'm16a-eig m16a-eig-pos' : 'm16a-eig m16a-eig-neg'}
                x1={sx(p[0] - L * v[0])}
                y1={sy(p[1] - L * v[1])}
                x2={sx(p[0] + L * v[0])}
                y2={sy(p[1] + L * v[1])}
              />
            )
          })}
          {bottom && inBox(bottom) && (
            <g className="m16a-cross">
              <line x1={sx(bottom[0]) - 6} y1={sy(bottom[1]) - 6} x2={sx(bottom[0]) + 6} y2={sy(bottom[1]) + 6} />
              <line x1={sx(bottom[0]) - 6} y1={sy(bottom[1]) + 6} x2={sx(bottom[0]) + 6} y2={sy(bottom[1]) - 6} />
            </g>
          )}
        </g>
        <Handle
          svgRef={svgRef}
          cx={sx(p[0])}
          cy={sy(p[1])}
          label="the point p"
          valueText={`x ${fmt(p[0])}, y ${fmt(p[1])}`}
          tone="b"
          onDrag={(x, y) => setP(clamp((x - W / 2) / S, (H / 2 - y) / S))}
          onNudge={(dx, dy) => setP((q) => clamp(q[0] + dx / S, q[1] - dy / S))}
        />
      </svg>
      <svg
        className="m16a-svg"
        viewBox={`0 0 ${SW} ${SH}`}
        role="img"
        aria-label={`Slice of the function along the chosen direction through p. Slope ${fmt(slope)}, curvature ${fmt(curv)}. At distance 1 the function is ${fmt(f1, 3)} and the second-order model is ${fmt(q1, 3)}.`}
      >
        <defs>
          <clipPath id={`${uid}sl`}>
            <rect x={30} y={10} width={420} height={165} />
          </clipPath>
        </defs>
        <line className="m16a-axis" x1={30} y1={170} x2={450} y2={170} />
        <line className="m16a-axis" x1={tx(0)} y1={10} x2={tx(0)} y2={170} />
        <g clipPath={`url(#${uid}sl)`}>
          <path className="m16a-tan" d={lpath} />
          <path className="m16a-par" d={qpath} />
          <path className="m16a-fcurve" d={fpath} />
        </g>
        <circle className="m16a-pt" cx={tx(0)} cy={ty(f0)} r={4.5} />
        <text className="m16a-tick" x={tx(-TMAX)} y={186} textAnchor="middle">
          t = −1.2
        </text>
        <text className="m16a-tick" x={tx(0)} y={186} textAnchor="middle">
          0
        </text>
        <text className="m16a-tick" x={tx(TMAX)} y={186} textAnchor="middle">
          1.2
        </text>
      </svg>
      <Readout live>
        <div className="m16a-pre">
          {`p = (${fmt(p[0])}, ${fmt(p[1])})    f = ${fmt(f0, 3)}\n`}
          {`gradient = (${fmt(g[0], 3)}, ${fmt(g[1], 3)})\n`}
          {`H = ${hr1}\n    ${hr2}\n`}
          {`eigenvalues ${fmt(eig.values[0], 3)} and ${fmt(eig.values[1], 3)}: ${kindText}\n`}
          {`along the slice: slope ${fmt(slope, 3)}, curvature ${fmt(curv, 3)}\n`}
          {`at t = 1: f = ${fmt(f1, 3)}, model = ${fmt(q1, 3)}, gap ${fmt(f1 - q1, 3)}`}
        </div>
      </Readout>
    </Widget>
  )
}
