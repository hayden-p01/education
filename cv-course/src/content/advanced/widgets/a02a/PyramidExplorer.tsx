import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { GrayPanel } from './Gray'
import { N, dft2, logSpectrum, magnitude, priceTag } from './fourier'
import { gaussianPyramid, laplacianPyramid, reconstruct, std } from './pyramid'
import './widgets.css'

const BANDS = [
  { value: 0, label: 'finest band L0 (1 px detail)' },
  { value: 1, label: 'middle band L1 (2 px detail)' },
  { value: 2, label: 'coarse band L2 (4 px detail)' },
  { value: 3, label: 'coarsest Gaussian level G3' },
]
const C = 3
const maxAbs = (a: Float64Array, b: Float64Array) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))

export function PyramidExplorer() {
  const [band, setBand] = useState(0)
  const [gain, setGain] = useState(1)
  const anim = useSweep({ from: 0, to: 2, steps: 8, value: gain, setValue: setGain })
  const base = useMemo(() => {
    const img = priceTag()
    const g = gaussianPyramid(img, N, 3)
    const lap = laplacianPyramid(g)
    const ref = Math.max(...Array.from(magnitude(dft2(img))).filter((_, i) => i !== 0))
    return { img, g, lap, ref }
  }, [])
  const out = useMemo(() => {
    const gains = [1, 1, 1, 1]
    gains[band] = gain
    const rec = reconstruct(base.lap, gains)
    return { rec, spec: logSpectrum(dft2(rec.v), base.ref), err: maxAbs(rec.v, base.img) }
  }, [band, gain, base])
  const clamp = (v: Float64Array, off = 0, k = 1) => v.map((s) => Math.max(0, Math.min(1, off + k * s)))
  const xs = [0, 100, 152, 180]

  return (
    <Widget title="Pyramid explorer" id="pyramid-explorer">
      <div className="pyx">
        <Controls anim={anim} label="Band gain sweep controls">
          <Select label="Change band" value={band} options={BANDS} onChange={setBand} />
          <Slider label="gain" min={0} max={3} step={0.25} value={gain} onChange={setGain} />
        </Controls>
        <svg viewBox="0 0 480 300" role="img" aria-label="Gaussian pyramid, Laplacian bands, and the image rebuilt from the bands with one band scaled, with its spectrum">
          <text className="pyx-t" x={0} y={11}>Gaussian G0 to G3</text>
          {base.g.map((l, i) => <GrayPanel key={i} values={clamp(l.v)} x={xs[i]} y={18} cell={C} cols={l.n} />)}
          <text className="pyx-t" x={0} y={123}>Laplacian L0 to L2, then G3</text>
          {base.lap.map((l, i) => (
            <g key={i}>
              <GrayPanel values={i === 3 ? clamp(l.v) : clamp(l.v, 0.5, 2)} x={xs[i]} y={130} cell={C} cols={l.n} />
            </g>
          ))}
          <rect className="pyx-hi" x={xs[band] - 3} y={127} width={base.lap[band].n * C + 6} height={base.lap[band].n * C + 6} />
          <text className="pyx-t" x={232} y={11}>rebuilt image</text>
          <GrayPanel values={clamp(out.rec.v)} x={232} y={18} cell={4} cols={N} />
          <text className="pyx-t" x={232} y={163}>its spectrum</text>
          <GrayPanel values={out.spec} x={232} y={170} cell={4} cols={N} tone="spec" />
        </svg>
        <Readout live>
          band std: L0 {std(base.lap[0].v).toFixed(3)}, L1 {std(base.lap[1].v).toFixed(3)}, L2 {std(base.lap[2].v).toFixed(3)}
          <br />
          gain {gain.toFixed(2)} on {['L0', 'L1', 'L2', 'G3'][band]}: max |rebuilt - original| = {out.err.toFixed(3)}
          {out.err < 1e-9 ? ' (nothing changed, so the split is lossless)' : ''}
        </Readout>
      </div>
    </Widget>
  )
}
