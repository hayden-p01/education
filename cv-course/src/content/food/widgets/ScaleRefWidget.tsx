import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../components'
import { IMG_H, IMG_W, plateOutline, platePx, simulate, stats, volErr } from './scaleRef'

const pts = (a: [number, number][]) => a.map((p) => p.map((x) => x.toFixed(1)).join(',')).join(' ')
const pc = (x: number, d = 2) => (100 * x).toFixed(d) + '%'

export default function ScaleRefWidget() {
  const [x, setX] = useState(95)
  const [y, setY] = useState(30)
  const [rot, setRot] = useState(15)
  const [tilt, setTilt] = useState(0)
  const [noise, setNoise] = useState(1)
  const anim = useSweep({ from: 0, to: 4, steps: 16, value: noise, setValue: setNoise })
  const sim = useMemo(() => simulate({ x, y, rot, tilt, noise }, 200, 7), [x, y, rot, tilt, noise])
  const plate = useMemo(() => plateOutline(), [])
  const pp = platePx()
  const h = stats(sim.hom)
  const e = stats(sim.edgeScale)
  const relH = sim.hom.map((s) => volErr(s / sim.truth - 1))
  const vh = stats(relH)
  const bias = h.mean / sim.truth - 1
  const biasEdge = e.mean / sim.truth - 1
  // histogram of volume error (homography method)
  const lo = -0.3
  const hi = 0.3
  const nb = 30
  const bins = new Array(nb).fill(0)
  for (const v of relH) bins[Math.min(nb - 1, Math.max(0, Math.floor(((v - lo) / (hi - lo)) * nb)))]++
  const bmax = Math.max(1, ...bins)
  return (
    <Widget title="Scale from a reference card" id="scale-reference">
      <Controls anim={anim} label="Corner noise sweep">
        <Slider label="Card x" min={-150} max={150} step={5} value={x} onChange={setX} unit="mm" />
        <Slider label="Card y" min={-80} max={120} step={5} value={y} onChange={setY} unit="mm" />
        <Slider label="Card rotation" min={-90} max={90} step={5} value={rot} onChange={setRot} unit="deg" />
        <Slider label="Card tilt off the table" min={0} max={40} step={1} value={tilt} onChange={setTilt} unit="deg" />
        <Slider label="Corner noise" min={0} max={4} step={0.25} value={noise} onChange={setNoise} unit="px" />
      </Controls>
      <svg viewBox={`0 0 ${IMG_W} ${IMG_H}`} role="img" aria-label="Synthetic photo of a plate and an ID-1 reference card on a table, with the card's detected corners shown as dots.">
        <rect className="s-panel" x={0} y={0} width={IMG_W} height={IMG_H} />
        <polygon className="s-box" points={pts(plate)} />
        <circle className="s-heat" cx={pp[0]} cy={pp[1]} r={4} />
        <text className="t t-s" x={pp[0] + 8} y={pp[1] - 8}>plate centre</text>
        <polygon className="s-none s-lineacc s-dash" points={pts(sim.clean)} />
        <polygon className="s-acc" points={pts(sim.noisy)} fillOpacity={0.5} />
        {sim.noisy.map((p, i) => (
          <circle key={i} className="s-heatf" cx={p[0]} cy={p[1]} r={3.2} />
        ))}
        <text className="t t-s" x={12} y={IMG_H - 12}>dashed: true card; dots: detected corners (trial 1)</text>
      </svg>
      <svg viewBox="0 0 640 120" role="img" aria-label="Histogram of the volume error caused by corner noise over 200 seeded trials.">
        {bins.map((c, i) => (
          <rect key={i} className="s-acc" x={20 + i * 20} y={90 - (c / bmax) * 80} width={18} height={(c / bmax) * 80} />
        ))}
        <line className="s-line" x1={20 + ((0 - lo) / (hi - lo)) * 600} y1={4} x2={20 + ((0 - lo) / (hi - lo)) * 600} y2={92} />
        <text className="t t-s" x={20} y={110}>-30%</text>
        <text className="t t-s mid" x={320} y={110}>volume error over 200 trials</text>
        <text className="t t-s end" x={620} y={110}>+30%</text>
      </svg>
      <Readout live>
        <div>true scale at the plate: {sim.truth.toFixed(4)} mm/px ({(1 / sim.truth).toFixed(3)} px/mm); at the card: {sim.truthAtCard.toFixed(4)} mm/px</div>
        <div>homography scale at the plate: {h.mean.toFixed(4)} +/- {h.sd.toFixed(4)} mm/px, bias {pc(bias)}, spread {pc(h.sd / h.mean)}</div>
        <div>one number from the long edges: {e.mean.toFixed(4)} mm/px, bias {pc(biasEdge)}, spread {pc(e.sd / e.mean)} (ignores perspective)</div>
        <div>volume error from the homography scale: mean {pc(vh.mean, 1)}, spread {pc(vh.sd, 1)} (about 3 x the length error)</div>
        {tilt > 0 && <div>The card is {tilt} deg off the table plane, so its homography measures the wrong plane.</div>}
      </Readout>
    </Widget>
  )
}
