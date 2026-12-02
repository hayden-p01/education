import { useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { inputAzimuths, relation } from './cameras'

const W = 480
const CX = 150
const CY = 120
const R = 85
const pos = (az: number, r = R): [number, number] => [CX + r * Math.sin((az * Math.PI) / 180), CY - r * Math.cos((az * Math.PI) / 180)]

export function CameraRelative() {
  const [az, setAz] = useState(150)
  const [spread, setSpread] = useState(35)
  const anim = useSweep({ from: -180, to: 180, steps: 36, value: az, setValue: (v) => setAz(Math.round(v)) })
  const ins = inputAzimuths(spread)
  const rel = relation(az, spread)
  const [tx, ty] = pos(az)
  const [nx, ny] = pos(ins[rel.nearest])
  const verdict = rel.invent < 0.25 ? 'mostly visible: interpolation' : rel.invent < 0.7 ? 'partly unseen: the model extrapolates' : 'mostly unseen: it must invent'
  return (
    <Widget title="Camera relative to the inputs" id="camera-relative">
      <div className="a10d">
        <Controls anim={anim} label="Target camera sweep">
          <Slider label="target azimuth" min={-180} max={180} step={1} value={az} onChange={setAz} unit="deg" />
          <Slider label="input spread" min={10} max={90} step={5} value={spread} onChange={setSpread} unit="deg" />
        </Controls>
        <svg viewBox={`0 0 ${W} 240`} role="img" aria-label="Top view of an object with three input cameras and a movable target camera on a circle. A line joins the target to its nearest input.">
          <circle className="cr-ring" cx={CX} cy={CY} r={R} />
          <rect className="cr-obj" x={CX - 12} y={CY - 12} width={24} height={24} rx={4} />
          <line className="cr-link" x1={tx} y1={ty} x2={nx} y2={ny} />
          {ins.map((a, i) => {
            const [x, y] = pos(a)
            return (
              <g key={i}>
                <line className="cr-ray" x1={x} y1={y} x2={CX} y2={CY} />
                <circle className="cr-in" cx={x} cy={y} r={7} />
              </g>
            )
          })}
          <line className="cr-ray cr-ray-t" x1={tx} y1={ty} x2={CX} y2={CY} />
          <circle className="cr-tg" cx={tx} cy={ty} r={9} />
          <text className="cr-t" x={300} y={40}>filled: input views</text>
          <text className="cr-t cr-t-heat" x={300} y={62}>ring: target view</text>
          <text className="cr-t" x={300} y={84}>line: nearest input</text>
          <rect className="cr-bar-bg" x={300} y={130} width={160} height={14} rx={3} />
          <rect className="cr-bar" x={300} y={130} width={160 * rel.invent} height={14} rx={3} />
          <text className="cr-t" x={300} y={166}>unseen share</text>
        </svg>
        <Readout live>
          relative yaw to nearest input = {rel.relYaw.toFixed(0)} deg, baseline = {rel.baseline.toFixed(2)} radii
          <br />
          rule of thumb: unseen share = min(1, {rel.delta.toFixed(0)}/90) = {(100 * rel.invent).toFixed(0)} %, {verdict}
        </Readout>
      </div>
    </Widget>
  )
}
