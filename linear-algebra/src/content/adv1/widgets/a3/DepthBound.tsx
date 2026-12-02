import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { MAXL, buildLayers, measure, type LayerKind } from './depthNet'

const KINDS: { value: LayerKind; label: string }[] = [
  { value: 'random', label: 'random Gaussian layers' },
  { value: 'orthogonal', label: 'orthogonal layers' },
  { value: 'aligned', label: 'layers sharing a top direction' },
]
const W = 440
const H = 270
const X0 = 58
const X1 = 420
const Y0 = 228
const Y1 = 22
const LO = -3
const HI = 3
const px = (l: number) => X0 + ((X1 - X0) * (l - 1)) / (MAXL - 1)
const py = (v: number) => Y0 - ((Y0 - Y1) * (Math.log10(Math.max(v, 1e-9)) - LO)) / (HI - LO)
const sci = (v: number) => (v >= 100 || v < 0.01 ? v.toExponential(1) : v.toFixed(v >= 10 ? 1 : 2))

export function DepthBound() {
  const [c, setC] = useState(1.5)
  const [depth, setDepth] = useState(6)
  const [kind, setKind] = useState<LayerKind>('random')
  const anim = useSweep({ from: 0.6, to: 2, steps: 14, value: c, setValue: setC })
  const base = useMemo(() => measure(buildLayers(kind)), [kind])

  const bound = (l: number) => Math.pow(c, l)
  const worst = (l: number) => base.worst[l - 1] * Math.pow(c, l)
  const typical = (l: number) => base.typical[l - 1] * Math.pow(c, l)
  const ls = Array.from({ length: MAXL }, (_, i) => i + 1)
  const line = (f: (l: number) => number) => ls.map((l) => `${px(l).toFixed(1)},${py(f(l)).toFixed(1)}`).join(' ')
  return (
    <Widget title="Product of norms versus measured amplification" id="a3-depth">
      <Controls anim={anim}>
        <Slider label="spectral norm of each layer" min={0.6} max={2} step={0.1} value={c} onChange={setC} />
        <Slider label="depth marker" min={1} max={MAXL} step={1} value={depth} onChange={setDepth} />
        <Select label="Layers" value={kind} options={KINDS} onChange={setKind} />
      </Controls>
      <svg className="a3-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Log plot over depth 1 to 8 of the product bound ${sci(bound(depth))} and the measured worst stretch ${sci(worst(depth))} at depth ${depth}.`}>
        {[-3, -2, -1, 0, 1, 2, 3].map((e) => (
          <g key={e}>
            <line className="a3-grid" x1={X0} x2={X1} y1={py(Math.pow(10, e))} y2={py(Math.pow(10, e))} />
            <text className="a3-tick" x={X0 - 6} y={py(Math.pow(10, e)) + 4} textAnchor="end">
              {e === 0 ? '1' : `1e${e}`}
            </text>
          </g>
        ))}
        {ls.map((l) => (
          <text key={l} className="a3-tick" x={px(l)} y={Y0 + 18} textAnchor="middle">
            {l}
          </text>
        ))}
        <text className="a3-tick" x={X1} y={Y0 + 34} textAnchor="end">
          layers
        </text>
        <polyline className="a3-curve a3-bound" points={line(bound)} />
        <polyline className="a3-curve a3-worst" points={line(worst)} />
        <polyline className="a3-curve a3-typ" points={line(typical)} />
        <line className="a3-mark" x1={px(depth)} x2={px(depth)} y1={Y1} y2={Y0} />
        <circle className="a3-dot a3-dot-bound" cx={px(depth)} cy={py(bound(depth))} r={5} />
        <circle className="a3-dot" cx={px(depth)} cy={py(worst(depth))} r={5} />
        <text className="a3-lab a3-lab-bound" x={X0 + 6} y={Y1 + 12}>
          product bound
        </text>
        <text className="a3-lab a3-lab-worst" x={X0 + 120} y={Y1 + 12}>
          worst found
        </text>
        <text className="a3-lab a3-lab-typ" x={X0 + 232} y={Y1 + 12}>
          random direction
        </text>
      </svg>
      <Readout live>
        <div>
          depth {depth}: bound {sci(bound(depth))}, worst direction found {sci(worst(depth))}, random direction {sci(typical(depth))}
        </div>
        <div>bound / worst found = {sci(bound(depth) / Math.max(worst(depth), 1e-12))}</div>
      </Readout>
    </Widget>
  )
}
