import { useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { Handle } from './Handle'
import { atWr, evalPoly, fitHuber, fitPoly, lineInData, residuals, sumAbs, sumSquares } from './m07Math'

const W = 480
const H = 300
const X0 = 40
const KX = 42 // px per data unit
const Y0 = 270
const KY = 25
const DELTA = 1
const INIT: [number, number][] = [
  [0.8, 1.9],
  [2.0, 2.1],
  [3.2, 3.75],
  [4.4, 4.05],
  [5.6, 5.6],
  [6.8, 5.8],
  [8.0, 7.2],
  [9.2, 7.9],
]
const LAST = INIT.length - 1

type Loss = 'squared' | 'huber' | 'both'
const px = (x: number) => X0 + x * KX
const py = (y: number) => Y0 - y * KY
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const f2 = (v: number) => fmt(v, 2)

/** Polynomial fits to draggable points: degree, squared versus Huber loss, and the residual checks. */
export function LineFit() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [pts, setPts] = useState<[number, number][]>(INIT)
  const [degree, setDegree] = useState('1')
  const [loss, setLoss] = useState<Loss>('both')
  const [showRes, setShowRes] = useState(true)
  const setLastY = (y: number) => setPts((p) => p.map((q, i) => (i === LAST ? [q[0], y] : q)))
  const anim = useSweep({ from: INIT[LAST][1], to: 0.5, steps: 15, value: pts[LAST][1], setValue: setLastY })

  const deg = Number(degree)
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const sq = fitPoly(xs, ys, deg)
  const hu = fitHuber(xs, ys, deg, DELTA)
  const rSq = residuals(sq, xs, ys)
  const rHu = residuals(hu.fit, xs, ys)
  const rMain = loss === 'huber' ? rHu : rSq

  const curve = (f: typeof sq) => {
    const out: string[] = []
    for (let i = 0; i <= 80; i++) {
      const x = (10 * i) / 80
      out.push(`${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)},${py(clamp(evalPoly(f, x), -2, 12)).toFixed(1)}`)
    }
    return out.join(' ')
  }

  const drag = (i: number) => (cx: number, cy: number) => {
    const x = clamp((cx - X0) / KX, 0, 10)
    const y = clamp((Y0 - cy) / KY, 0, 10)
    setPts((p) => p.map((q, k) => (k === i ? [Math.round(x * 20) / 20, Math.round(y * 20) / 20] : q)))
  }
  const nudge = (i: number) => (dx: number, dy: number) => drag(i)(px(pts[i][0]) + dx, py(pts[i][1]) + dy)

  const line = (f: typeof sq) => {
    const l = lineInData(f)
    return `y = ${f2(l.intercept)} + ${f2(l.slope)} x`
  }
  const vec = (v: number[]) => `(${v.map(f2).join(', ')})`
  const showSq = loss !== 'huber'
  const showHu = loss !== 'squared'

  return (
    <Widget title="Fit a curve to points" id="m07-linefit" ref={anim.ref}>
      <Controls anim={anim} label="Pull the last point down">
        <Select label="Degree" value={degree} options={[{ value: '1', label: '1 (line)' }, { value: '2', label: '2 (parabola)' }, { value: '3', label: '3 (cubic)' }, { value: '7', label: '7 (through all 8)' }]} onChange={setDegree} />
        <Select<Loss> label="Loss" value={loss} options={[{ value: 'squared', label: 'Squared' }, { value: 'huber', label: 'Huber' }, { value: 'both', label: 'Both' }]} onChange={setLoss} />
        <Slider label="Height of last point" min={0} max={10} step={0.1} value={pts[LAST][1]} onChange={setLastY} />
        <Toggle label="Show residuals" checked={showRes} onChange={setShowRes} />
      </Controls>
      <svg ref={svgRef} className="m07-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Eight points and a degree ${deg} fit. Sum of squared residuals of the squared-loss fit ${f2(sumSquares(rSq))}, of the Huber fit ${f2(sumSquares(rHu))}.`}>
        <defs>
          <clipPath id="m07-lf-clip">
            <rect x={X0} y={10} width={W - X0 - 10} height={Y0 - 10} />
          </clipPath>
        </defs>
        <line className="m07-axis" x1={X0} y1={Y0} x2={W - 10} y2={Y0} />
        <line className="m07-axis" x1={X0} y1={10} x2={X0} y2={Y0} />
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <text className="m07-tick" x={px(v)} y={Y0 + 18} textAnchor="middle">
              {v}
            </text>
            <text className="m07-tick" x={X0 - 8} y={py(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <g clipPath="url(#m07-lf-clip)">
          <line className="m07-truth" x1={px(0)} y1={py(1)} x2={px(10)} y2={py(8.5)} />
          {showRes && xs.map((x, i) => <line key={i} className="m07-resid" x1={px(x)} y1={py(ys[i])} x2={px(x)} y2={py(ys[i] - rMain[i])} />)}
          {showSq && <path className="m07-fit-sq" d={curve(sq)} />}
          {showHu && <path className="m07-fit-hu" d={curve(hu.fit)} />}
        </g>
        {pts.map((p, i) => (
          <Handle key={i} svgRef={svgRef} cx={px(p[0])} cy={py(p[1])} tone="a" label={`Point ${i + 1}`} valueText={`x ${f2(p[0])}, y ${f2(p[1])}`} onDrag={drag(i)} onNudge={nudge(i)} />
        ))}
      </svg>
      <Readout live>
        <div className="m07-pre">
          {showSq && `squared (green) : ${deg === 1 ? line(sq) : `degree ${deg}`},  sum r² = ${f2(sumSquares(rSq))},  sum |r| = ${f2(sumAbs(rSq))}\n`}
          {showSq && `          Aᵀr = ${vec(atWr(xs, rSq, deg))}  (zero: r is perpendicular to every column)\n`}
          {showHu && `Huber (dashed) : ${deg === 1 ? line(hu.fit) : `degree ${deg}`},  sum r² = ${f2(sumSquares(rHu))},  sum |r| = ${f2(sumAbs(rHu))}\n`}
          {showHu && `          Aᵀr = ${vec(atWr(xs, rHu, deg))}  but AᵀWr = ${vec(atWr(xs, rHu, deg, hu.w))}\n`}
          {`green: squared fit.  dashed: Huber fit.  dotted grey: the truth, y = 1 + 0.75 x.  pink bars: residuals`}
        </div>
      </Readout>
    </Widget>
  )
}
