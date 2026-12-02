import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { clusterCloud, firstKBelow, jlEps, jlMinDim, makeRows, rowProjections, sqDists, worstByK, type Kind } from './rp'

const N0 = 100
const D0 = 400
const KMAX = 400
const W = 480
const H = 290
const X0 = 54
const X1 = 462
const Y0 = 246
const Y1 = 16
// log10 axes: k from 10 to 10^5, distortion from 0.01 to 2
const LK0 = 1
const LK1 = 5
const LE0 = -2
const LE1 = Math.log10(2)

const px = (k: number) => X0 + ((X1 - X0) * (Math.log10(k) - LK0)) / (LK1 - LK0)
const py = (e: number) => Y0 - ((Y0 - Y1) * (Math.log10(Math.max(e, 0.01)) - LE0)) / (LE1 - LE0)

function curvePoints(f: (k: number) => number | null, kmin: number, kmax: number): string {
  const out: string[] = []
  for (let i = 0; i <= 80; i++) {
    const k = 10 ** (Math.log10(kmin) + ((Math.log10(kmax) - Math.log10(kmin)) * i) / 80)
    const e = f(k)
    if (e !== null) out.push(`${px(k).toFixed(1)},${py(e).toFixed(1)}`)
  }
  return out.join(' ')
}

export function DimensionBound() {
  const [logn, setLogn] = useState(6)
  const [eps, setEps] = useState(0.2)
  const [sign, setSign] = useState(false)
  const anim = useSweep({ from: 2, to: 9, steps: 14, value: logn, setValue: setLogn })
  const kind: Kind = sign ? 'sign' : 'gaussian'

  const worst = useMemo(() => {
    const X = clusterCloud(N0, D0, 11)
    // Use isotropic-looking data too: cluster cloud is fine, it makes distances differ.
    const orig = sqDists(X, N0, D0)
    return worstByK(rowProjections(X, N0, D0, makeRows(KMAX, D0, 5, kind), KMAX), N0, KMAX, orig)
  }, [kind])

  const n = 10 ** logn
  const kStar = jlMinDim(n, eps)
  const bound = curvePoints((k) => (k >= 40 ? jlEps(n, k) : null), 10, 1e5)
  const bound0 = curvePoints((k) => jlEps(N0, k), 10, 1e5)
  const meas = Array.from({ length: KMAX }, (_, i) => `${px(i + 1).toFixed(1)},${py(worst[i]).toFixed(1)}`).join(' ')
  const kShow = Math.min(kStar, KMAX)
  const measAt = worst[Math.max(0, kShow - 1)]
  const needMeas = firstKBelow(worst, eps)
  const need100 = jlMinDim(N0, eps)
  const yTicks = [0.01, 0.1, 1]
  const xTicks = [10, 100, 1000, 1e4, 1e5]
  const lab = (v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))

  return (
    <Widget title="How many dimensions do I need?" id="a1-bound">
      <Controls anim={anim}>
        <Slider label="log₁₀ n (points)" min={2} max={9} step={0.25} value={logn} onChange={setLogn} format={(v) => `${v.toFixed(2)} (n = ${Math.round(10 ** v).toLocaleString('en-US')})`} />
        <Slider label="Distortion ε" min={0.05} max={0.5} step={0.01} value={eps} onChange={setEps} />
        <Toggle label="Sign matrix instead of Gaussian" checked={sign} onChange={setSign} />
      </Controls>
      <svg className="a1-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Log-log plot of distortion against output dimension. The bound for n = ${Math.round(n)} needs k = ${kStar} for epsilon ${eps.toFixed(2)}; measured worst distortion on ${N0} random points is far lower.`}>
        {yTicks.map((e) => (
          <g key={e}>
            <line className="a1-grid" x1={X0} x2={X1} y1={py(e)} y2={py(e)} />
            <text className="t t-s a1-tick" x={X0 - 6} y={py(e) + 4} textAnchor="end">
              {e}
            </text>
          </g>
        ))}
        {xTicks.map((k) => (
          <text key={k} className="t t-s a1-tick" x={px(k)} y={Y0 + 18} textAnchor="middle">
            {lab(k)}
          </text>
        ))}
        <line className="a1-axis" x1={X0} x2={X1} y1={Y0} y2={Y0} />
        <line className="a1-axis" x1={X0} x2={X0} y1={Y0} y2={Y1} />
        <polyline className="a1-curve-n" points={bound0} />
        <polyline className="a1-curve" points={bound} />
        <polyline className="a1-curve-m" points={meas} />
        <line className="a1-mark" x1={px(kStar)} x2={px(kStar)} y1={py(eps)} y2={Y0} />
        <line className="a1-mark" x1={X0} x2={px(kStar)} y1={py(eps)} y2={py(eps)} />
        <circle className="a1-dot" cx={px(kStar)} cy={py(eps)} r={5} />
        <text className="t t-s a1-lab-a" x={X1} y={Y1 + 10} textAnchor="end">
          bound, your n
        </text>
        <text className="t t-s a1-ax" x={X1} y={Y1 + 26} textAnchor="end">
          dashed: bound, n = 100
        </text>
        <text className="t t-s a1-lab-h" x={X1} y={Y1 + 42} textAnchor="end">
          measured, n = 100
        </text>
        <text className="t t-s a1-ax" x={X1} y={Y0 + 34} textAnchor="end">
          output dimension k
        </text>
        <text className="t t-s a1-ax" x={X0 + 6} y={Y1 + 6}>
          worst distortion ε
        </text>
      </svg>
      <Readout live>
        <div>
          n = {Math.round(n).toLocaleString('en-US')}, ε = {eps.toFixed(2)}: the bound asks for k = {kStar.toLocaleString('en-US')}
        </div>
        <div>
          for any original dimension d (it is not in the formula)
        </div>
        <div>
          experiment ({N0} points, d = {D0}): worst error at k = {kShow} is {(measAt * 100).toFixed(1)}%{kStar > KMAX ? ' (the experiment stops at 400)' : ''}
        </div>
        <div>
          for ε = {eps.toFixed(2)} at n = {N0}: bound k = {need100}, measured k = {needMeas ?? 'more than 400'}
        </div>
      </Readout>
    </Widget>
  )
}
