import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../components'
import { BYTES, DEVICES, MODELS, estimate, type DeviceId, type ModelId, type Precision } from './m11budget'

const W = 440
const H = 200
const RES_MIN = 320
const RES_MAX = 1280

/** Deployment budget calculator with a resolution sweep. All device numbers are illustrative. */
export default function M11Budget() {
  const [model, setModel] = useState<ModelId>('s')
  const [res, setRes] = useState(640)
  const [precision, setPrecision] = useState<Precision>('FP16')
  const [device, setDevice] = useState<DeviceId>('jetson')
  const [batch, setBatch] = useState(1)
  const [targetFps, setTargetFps] = useState(30)
  const anim = useSweep({ from: RES_MIN, to: RES_MAX, steps: 15, value: res, setValue: setRes, intervalMs: 350 })

  const inp = { model, res, precision, device, batch, targetFps }
  const e = estimate(inp)

  const curve = useMemo(() => {
    const out: { r: number; fps: number }[] = []
    for (let r = RES_MIN; r <= RES_MAX; r += 32) out.push({ r, fps: estimate({ model, res: r, precision, device, batch, targetFps }).fps })
    return out
  }, [model, precision, device, batch, targetFps])
  const maxFps = Math.max(targetFps * 1.3, ...curve.map((c) => c.fps))
  const X = (r: number) => 40 + ((r - RES_MIN) / (RES_MAX - RES_MIN)) * (W - 56)
  const Y = (f: number) => H - 28 - (f / maxFps) * (H - 48)
  const path = curve.map((c, i) => `${i ? 'L' : 'M'}${X(c.r).toFixed(1)},${Y(c.fps).toFixed(1)}`).join(' ')

  const dev = DEVICES[device]
  return (
    <Widget title="Deployment budget calculator" id="deployment-budget">
      <Controls anim={anim} label="Resolution sweep">
        <Slider label="Input resolution" min={RES_MIN} max={RES_MAX} step={32} value={res} onChange={setRes} unit="px" format={(v) => String(Math.round(v / 32) * 32)} />
      </Controls>
      <div className="controls">
        <Select label="Model" value={model} options={(Object.keys(MODELS) as ModelId[]).map((k) => ({ value: k, label: MODELS[k].label }))} onChange={setModel} />
        <Select label="Precision" value={precision} options={(Object.keys(BYTES) as Precision[])} onChange={setPrecision} />
        <Select label="Device class" value={device} options={(Object.keys(DEVICES) as DeviceId[]).map((k) => ({ value: k, label: DEVICES[k].label }))} onChange={setDevice} />
        <Slider label="Batch" min={1} max={16} step={1} value={batch} onChange={setBatch} />
        <Slider label="Target FPS" min={5} max={120} step={5} value={targetFps} onChange={setTargetFps} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Estimated frames per second against input resolution for the chosen model and device, with the ${targetFps} FPS target as a line. Current estimate ${e.fps.toFixed(0)} FPS at ${Math.round(res)} pixels.`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '8px auto' }}>
        <rect className="s-panel" x={0} y={0} width={W} height={H} rx={6} />
        <line className="s-line" x1={40} y1={H - 28} x2={W - 16} y2={H - 28} />
        <line className="s-line" x1={40} y1={20} x2={40} y2={H - 28} />
        <line className="s-line s-dash" x1={40} y1={Y(targetFps)} x2={W - 16} y2={Y(targetFps)} />
        <text className="t t-s" x={W - 16} y={Y(targetFps) - 4} textAnchor="end">
          target {targetFps} FPS
        </text>
        <path d={path} className="s-lineacc" />
        <circle className={e.meets ? 's-ok' : 's-heat'} cx={X(Math.round(res / 32) * 32)} cy={Y(e.fps)} r={6} />
        {[320, 640, 960, 1280].map((r) => (
          <text key={r} className="t t-s mid" x={X(r)} y={H - 10} textAnchor="middle">
            {r}
          </text>
        ))}
        <text className="t t-s" x={44} y={16}>
          FPS (batch {batch})
        </text>
      </svg>
      <Readout live>
        <b>ILLUSTRATIVE</b> {dev.label}, {precision} effective {dev.eff[precision]} TFLOPS, overhead {dev.overheadMs} ms
        <br />
        FLOPs per frame {e.gflopsFrame.toFixed(1)} GFLOPs ({MODELS[model].gflops640} x ({Math.round(res)}/640)^2)
        <br />
        latency per batch {e.latencyMs.toFixed(1)} ms (compute {(e.latencyMs - dev.overheadMs).toFixed(1)} + overhead {dev.overheadMs})
        <br />
        throughput {e.fps.toFixed(1)} FPS vs target {targetFps}: <span className={e.meets ? '' : 'hot'}>{e.meets ? 'meets target' : 'misses target'}</span> (budget {e.budgetMs.toFixed(1)} ms per frame)
        <br />
        weight memory {e.weightMB.toFixed(0)} MB ({MODELS[model].paramsM} M params x {BYTES[precision]} B)
        <br />
        Rough planning estimate with made-up device numbers. Measure on the real device.
      </Readout>
    </Widget>
  )
}
