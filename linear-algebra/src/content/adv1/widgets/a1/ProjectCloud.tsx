import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { clusterCloud, cumulative, makeRows, ratiosAt, rowProjections, sqDists, summarize, type Kind } from './rp'

const N = 60
const D = 300
const KMAX = 200
const W = 480
const H = 290
const X0 = 54
const X1 = 462
const Y0 = 248
const Y1 = 16

export function ProjectCloud() {
  const [k, setK] = useState(20)
  const [kind, setKind] = useState<Kind>('gaussian')
  const [draw, setDraw] = useState(1)
  const anim = useSweep({ from: 2, to: KMAX, steps: 22, value: k, setValue: (v) => setK(Math.round(v)) })

  const base = useMemo(() => {
    const X = clusterCloud(N, D, 7)
    const orig = sqDists(X, N, D)
    let mx = 0
    for (const v of orig) if (v > mx) mx = v
    return { X, orig, maxDist: Math.sqrt(mx) }
  }, [])
  const cum = useMemo(() => {
    const G = makeRows(KMAX, D, draw * 101, kind)
    return cumulative(rowProjections(base.X, N, D, G, KMAX), N, KMAX)
  }, [base, draw, kind])

  const kk = Math.max(2, Math.min(KMAX, Math.round(k)))
  const ratios = ratiosAt(cum, base.orig, kk)
  const st = summarize(ratios, 0.1)
  const A = Math.ceil((base.maxDist * 1.1) / 5) * 5
  const px = (v: number) => X0 + ((X1 - X0) * v) / A
  const py = (v: number) => Y0 - ((Y0 - Y1) * Math.min(v, A)) / A

  const good: string[] = []
  const bad: string[] = []
  for (let p = 0; p < ratios.length; p++) {
    const dist = Math.sqrt(base.orig[p])
    const proj = dist * Math.sqrt(ratios[p])
    const s = `M${px(dist).toFixed(1)} ${py(proj).toFixed(1)}h0`
    ;(Math.abs(ratios[p] - 1) > 0.1 ? bad : good).push(s)
  }
  const ticks = [0, A / 2, A]
  const lo = Math.sqrt(0.9)
  const hi = Math.sqrt(1.1)

  return (
    <Widget title="Project a cloud and watch the distances" id="a1-cloud">
      <Controls anim={anim}>
        <Slider label="Output dimension k" min={2} max={KMAX} step={1} value={k} onChange={setK} />
        <Select
          label="Matrix"
          value={kind}
          options={[
            { value: 'gaussian', label: 'Gaussian entries' },
            { value: 'sign', label: 'Plus or minus 1 entries' },
          ]}
          onChange={setKind}
        />
        <button type="button" className="btn a1-redraw" onClick={() => setDraw((d) => d + 1)}>
          Redraw G (draw {draw})
        </button>
      </Controls>
      <svg className="a1-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scatter of projected against original distance for ${N} points in ${D} dimensions projected to ${kk} dimensions. ${(st.outside * 100).toFixed(0)} percent of pairs are off by more than 10 percent in squared distance.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="a1-grid" x1={X0} x2={X1} y1={py(t)} y2={py(t)} />
            <text className="t t-s a1-tick" x={X0 - 6} y={py(t) + 4} textAnchor="end">
              {t}
            </text>
            <text className="t t-s a1-tick" x={px(t)} y={Y0 + 18} textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <line className="a1-axis" x1={X0} x2={X1} y1={Y0} y2={Y0} />
        <line className="a1-axis" x1={X0} x2={X0} y1={Y0} y2={Y1} />
        <line className="a1-band" x1={px(0)} y1={py(0)} x2={px(A / hi)} y2={py(A)} />
        <line className="a1-band" x1={px(0)} y1={py(0)} x2={px(A)} y2={py(A * lo)} />
        <line className="a1-diag" x1={px(0)} y1={py(0)} x2={px(A)} y2={py(A)} />
        <path className="a1-dots" d={good.join('')} />
        <path className="a1-bad" d={bad.join('')} />
        <text className="t t-s a1-ax" x={X1} y={Y0 + 34} textAnchor="end">
          original distance
        </text>
        <text className="t t-s a1-ax" x={X0 + 6} y={Y1 + 6}>
          projected distance
        </text>
      </svg>
      <Readout live>
        <div>
          {N} points, d = {D}, k = {kk}: G is {kk}×{D}, applied as (1/√{kk}) G x
        </div>
        <div>
          distance ratio range: {Math.sqrt(st.min).toFixed(3)} to {Math.sqrt(st.max).toFixed(3)}
        </div>
        <div>
          worst squared-distance error: {(st.worst * 100).toFixed(1)}% (theory spread √(2/k) = {(Math.sqrt(2 / kk) * 100).toFixed(1)}% for one pair)
        </div>
        <div>pairs outside the dashed ±10% band: {(st.outside * 100).toFixed(1)}%</div>
      </Readout>
    </Widget>
  )
}
