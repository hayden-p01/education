import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../components'
import { H, W, run } from './heightMap'

const pc = (x: number) => (x >= 0 ? '+' : '') + (100 * x).toFixed(1) + '%'

const s = { a: 60, h: 35 }

export default function HeightMapWidget() {
  const [tilt, setTilt] = useState(0)
  const [noise, setNoise] = useState(1)
  const [pitch, setPitch] = useState(80)
  const [mode, setMode] = useState<'perturbed' | 'ransac'>('perturbed')
  const anim = useSweep({ from: -5, to: 5, steps: 20, value: tilt, setValue: setTilt })
  const r = useMemo(() => run(s, { tilt, noise, pitch, fit: mode === 'ransac' }), [tilt, noise, pitch, mode])
  const cell = 9
  const hmax = 40
  const cells = []
  for (let v = 0; v < H; v++)
    for (let u = 0; u < W; u++) {
      const i = v * W + u
      const hh = Math.max(0, Math.min(hmax, r.height[i]))
      cells.push(<rect key={i} className="s-heatf" x={u * cell} y={v * cell} width={cell} height={cell} style={{ filter: 'none', stroke: 'none' }} fillOpacity={hh / hmax} />)
    }
  return (
    <Widget title="Height map integrator" id="height-map">
      <Controls anim={anim} label="Plane tilt sweep">
        <Slider label="Plane tilt error" min={-5} max={5} step={0.25} value={tilt} onChange={setTilt} unit="deg" />
        <Slider label="Depth noise" min={0} max={6} step={0.5} value={noise} onChange={setNoise} unit="mm" />
        <Slider label="Camera angle" min={40} max={90} step={5} value={pitch} onChange={setPitch} unit="deg" />
        <Select label="Plane" value={mode} onChange={setMode} options={[{ value: 'perturbed', label: 'true plane tilted by the slider' }, { value: 'ransac', label: 'RANSAC fit on table pixels' }]} />
      </Controls>
      <svg viewBox={`0 0 ${W * cell} ${H * cell}`} role="img" aria-label="Heat view of the height map above the fitted table plane for a 64 by 48 depth image of a dome of food; the mask outline is drawn on top.">
        <rect className="s-panel" x={0} y={0} width={W * cell} height={H * cell} />
        {cells}
        {Array.from({ length: H * W }, (_, i) => i)
          .filter((i) => r.mask[i])
          .map((i) => (
            <rect key={i} className="s-none s-lineacc" x={(i % W) * cell} y={Math.floor(i / W) * cell} width={cell} height={cell} style={{ filter: 'none', strokeWidth: 0.4 }} />
          ))}
      </svg>
      <Readout live>
        <div>analytic cap volume (a = {s.a} mm, h = {s.h} mm): {(r.truth / 1000).toFixed(1)} mL, peak height read {r.maxH.toFixed(1)} mm</div>
        <div>footprint sum V = sum h A: <b>{(r.vol / 1000).toFixed(1)} mL</b> ({pc(r.err)})</div>
        <div>mesh (base-area) integration: {(r.volMesh / 1000).toFixed(1)} mL ({pc(r.errMesh)})</div>
        <div>plane normal off by {r.tiltFound.toFixed(2)} deg from the true table normal</div>
      </Readout>
    </Widget>
  )
}
