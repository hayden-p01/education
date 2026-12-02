import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep, useUid } from '../../../../components'
import { GRID_V, IMG_H, IMG_W, maxFlow, median, rampDepth, sampleFlow, type FlowSample } from './inducedFlow'

type View = 'total' | 'rot' | 'trans' | 'depth'
const OPTIONS: { value: View; label: string }[] = [
  { value: 'total', label: 'total induced flow' },
  { value: 'rot', label: 'rotation part (no depth)' },
  { value: 'trans', label: 'translation part (needs depth)' },
  { value: 'depth', label: 'depth error from a wrong rotation' },
]
const SX = 480 / IMG_W
const SY = 360 / IMG_H

export function FlowFromMotion() {
  const uid = useUid()
  const [yaw, setYaw] = useState(0)
  const [tx, setTx] = useState(5)
  const [tz, setTz] = useState(0)
  const [zNear, setZNear] = useState(1.5)
  const [zFar, setZFar] = useState(4)
  const [yawErr, setYawErr] = useState(0.5)
  const [view, setView] = useState<View>('total')
  const anim = useSweep({ from: -4, to: 4, steps: 16, value: yaw, setValue: setYaw })
  const samples = useMemo(() => sampleFlow({ yaw, tx: tx / 100, tz: tz / 100, zNear, zFar, yawErr }), [yaw, tx, tz, zNear, zFar, yawErr])
  const pick = (s: FlowSample): [number, number] => (view === 'rot' ? s.rot : view === 'trans' ? s.trans : s.total)
  const mf = maxFlow(samples, pick)
  const gain = mf > 0 ? Math.min(1, 40 / mf) : 1
  const medErr = median(samples.map((s) => Math.abs(s.relDepthErr)))
  const cls = view === 'rot' ? 'w-arrow w-arrow-rot' : view === 'trans' ? 'w-arrow w-arrow-trans' : 'w-arrow'
  return (
    <Widget title="Flow from camera motion" id="flow-from-motion">
      <Controls anim={anim} label="Yaw sweep controls">
        <Slider label="yaw" min={-4} max={4} step={0.5} value={yaw} onChange={setYaw} unit="deg" />
        <Slider label="move right" min={0} max={20} step={1} value={tx} onChange={setTx} unit="cm" />
        <Slider label="move forward" min={-10} max={10} step={1} value={tz} onChange={setTz} unit="cm" />
        <Slider label="nearest depth" min={0.8} max={3} step={0.1} value={zNear} onChange={setZNear} unit="m" />
        <Slider label="farthest depth" min={3.5} max={10} step={0.5} value={zFar} onChange={setZFar} unit="m" />
        <Select label="show" value={view} options={OPTIONS} onChange={setView} />
        {view === 'depth' && <Slider label="yaw error of the estimate" min={0} max={2} step={0.1} value={yawErr} onChange={setYawErr} unit="deg" />}
      </Controls>
      <svg viewBox="0 0 480 360" role="img" aria-label="A grid of flow arrows induced by the camera motion over a floor-like depth ramp, or circles showing depth error">
        <defs>
          <marker id={`${uid}ah`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={5} markerHeight={5} orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
          </marker>
        </defs>
        <rect className="w-box" x={0} y={0} width={480} height={360} />
        {Array.from({ length: GRID_V }, (_, j) => {
          const v = ((j + 0.5) * IMG_H) / GRID_V
          const near = (zFar - rampDepth(v, zNear, zFar)) / Math.max(0.1, zFar - zNear)
          return <rect key={j} className="w-band" x={0} y={(j * 360) / GRID_V} width={480} height={360 / GRID_V} opacity={0.08 + 0.5 * near} />
        })}
        {samples.map((s, i) => {
          const x = s.u * SX
          const y = s.v * SY
          if (view === 'depth') {
            const e = Math.abs(s.relDepthErr)
            return <circle key={i} className={e < 0.1 ? 'w-ok' : 'w-bad'} cx={x} cy={y} r={2 + 12 * Math.min(1, e)} opacity={0.8} />
          }
          const f = pick(s)
          return <line key={i} className={cls} x1={x} y1={y} x2={x + f[0] * gain * SX} y2={y + f[1] * gain * SY} markerEnd={`url(#${uid}ah)`} />
        })}
        <text className="wt" x={6} y={352}>{view === 'depth' ? 'circle radius = relative depth error (green under 10%)' : `arrows drawn at ${gain.toFixed(2)} of true length`}</text>
      </svg>
      <Readout live>
        {view === 'depth' ? (
          <>median relative depth error {(100 * medErr).toFixed(0)}% when the rotation estimate is off by {yawErr.toFixed(1)} deg</>
        ) : (
          <>
            largest arrow {mf.toFixed(1)} px
            <br />
            rotation part at the image centre: {samples[Math.floor(samples.length / 2)].rot[0].toFixed(1)} px, same at every depth
            <br />
            translation part at the nearest row: {Math.hypot(...samples[samples.length - 1].trans).toFixed(1)} px, at the farthest row: {Math.hypot(...samples[0].trans).toFixed(1)} px
          </>
        )}
      </Readout>
    </Widget>
  )
}
