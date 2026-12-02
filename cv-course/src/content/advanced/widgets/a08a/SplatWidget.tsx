import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { compositeSplats, cov3, coverage2, ellipse, projectCov, proj, sampleProjected } from './splat'

type Mode = 'project' | 'composite'
const PERMS = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
const COLOR = [0.9, 0.5, 0.2]
const FILL = ['w-bar', 'w-bar2', 'w-bar3']
const NAMES = ['A', 'B', 'C']
const CX = 240
const CY = 120

export function SplatWidget() {
  const [mode, setMode] = useState<Mode>('project')
  const [z, setZ] = useState(3)
  const [x, setX] = useState(0.3)
  const [f, setF] = useState(400)
  const [s, setS] = useState(0.15)
  const [yaw, setYaw] = useState(30)
  const [a, setA] = useState([0.6, 0.5, 0.4])
  const [perm, setPerm] = useState('ABC')
  const animP = useSweep({ from: 0.5, to: 6, steps: 11, value: z, setValue: setZ })
  const animC = useSweep({ from: 0, to: 1, steps: 10, value: a[0], setValue: (v) => setA((cur) => [v, cur[1], cur[2]]) })
  const anim = mode === 'project' ? animP : animC
  const q = { x, z, s, yaw, f }
  const samples = useMemo(() => sampleProjected(q, 400), [x, z, s, yaw, f]) // eslint-disable-line react-hooks/exhaustive-deps
  const cover = useMemo(() => coverage2(q, sampleProjected(q, 2000, 11)), [x, z, s, yaw, f]) // eslint-disable-line react-hooks/exhaustive-deps
  const S = projectCov([x, 0, z], cov3(s, yaw), f)
  const e = ellipse(S)
  const m = proj([x, 0, z], f)
  const order = perm.split('').map((c) => c.charCodeAt(0) - 65)
  const comp = compositeSplats(a, COLOR, order)
  const back = [...order].reverse()
  const grads = comp.grad
  return (
    <Widget title="Projected ellipse and compositing order" id="splat-widget">
      <Controls anim={anim} label="Splat sweep controls">
        <Select label="mode" value={mode} options={[{ value: 'project', label: 'project a 3D Gaussian' }, { value: 'composite', label: 'composite three splats' }]} onChange={setMode} />
        {mode === 'project' ? (
          <>
            <Slider label="depth z" min={0.5} max={6} step={0.1} value={z} onChange={setZ} unit="m" />
            <Slider label="sideways x" min={-1} max={1} step={0.1} value={x} onChange={setX} unit="m" />
            <Slider label="focal length f" min={150} max={600} step={10} value={f} onChange={setF} unit="px" />
            <Slider label="size sigma" min={0.05} max={0.3} step={0.01} value={s} onChange={setS} unit="m" />
            <Slider label="yaw of the Gaussian" min={0} max={90} step={5} value={yaw} onChange={setYaw} unit="deg" />
          </>
        ) : (
          <>
            <Select label="front to back" value={perm} options={PERMS} onChange={setPerm} />
            {[0, 1, 2].map((i) => (
              <Slider key={i} label={`opacity ${NAMES[i]}`} min={0} max={1} step={0.05} value={a[i]} onChange={(v) => setA((cur) => cur.map((c, k) => (k === i ? v : c)))} />
            ))}
          </>
        )}
      </Controls>
      <svg viewBox="0 0 480 270" role="img" aria-label={mode === 'project' ? 'Sampled projected points of a 3D Gaussian and the 2-sigma ellipse from the linearised projection' : 'Three overlapping splats composited in the chosen order, with the gradient of the pixel colour with respect to each opacity'}>
        <rect className="w-box" x={0} y={0} width={480} height={mode === 'project' ? 270 : 170} />
        {mode === 'project' ? (
          <g>
            {samples.map((p, i) => (
              <circle key={i} className="w-chain-dot" cx={CX + p[0]} cy={CY + p[1]} r={1.4} opacity={0.7} />
            ))}
            <ellipse className="w-anchor" cx={CX + m[0]} cy={CY + m[1]} rx={2 * e.sa} ry={2 * Math.max(e.sb, 0.5)} transform={`rotate(${(e.angle * 180) / Math.PI} ${CX + m[0]} ${CY + m[1]})`} />
            <circle className="w-dot" cx={CX + m[0]} cy={CY + m[1]} r={3} />
            <line className="w-grid" x1={CX - 6} x2={CX + 6} y1={CY} y2={CY} />
            <line className="w-grid" x1={CX} x2={CX} y1={CY - 6} y2={CY + 6} />
            <text className="wt" x={6} y={262}>magenta: exact samples, cyan: linearised 2-sigma ellipse, cross: centre</text>
          </g>
        ) : (
          <g>
            {[...back].map((i, k) => (
              <circle key={i} className={FILL[i]} cx={150 + 70 * k + (i === 1 ? 10 : 0)} cy={85 + (i === 2 ? 14 : 0)} r={52} opacity={a[i]} />
            ))}
            {NAMES.map((n, i) => (
              <text key={n} className="wt-b" x={150 + 70 * back.indexOf(i)} y={88 + (i === 2 ? 14 : 0)} textAnchor="middle">{n}</text>
            ))}
            <text className="wt" x={6} y={162}>drawn back to front, so the nearest splat is on top</text>
            {[0, 1, 2].map((i) => {
              const g = grads[i]
              const bx = 90 + i * 130
              return (
                <g key={i}>
                  <line className="w-axis" x1={bx - 40} x2={bx + 40} y1={225} y2={225} />
                  <rect className={g >= 0 ? 'w-bar3' : 'w-bar2'} x={bx - 14} y={g >= 0 ? 225 - 40 * g : 225} width={28} height={Math.abs(40 * g)} />
                  <text className="wt-b" x={bx} y={254} textAnchor="middle">dC/d{NAMES[i].toLowerCase()} = {g.toFixed(2)}</text>
                </g>
              )
            })}
            <text className="wt" x={6} y={190}>gradient of pixel brightness with respect to each opacity</text>
          </g>
        )}
      </svg>
      <Readout live>
        {mode === 'project' ? (
          <>
            projected radius about f sigma / z = {((f * s) / z).toFixed(1)} px, ellipse axes {e.sa.toFixed(1)} and {e.sb.toFixed(1)} px
            <br />
            {(100 * cover).toFixed(0)}% of exact samples fall inside the 2-sigma ellipse (an exact 2D Gaussian gives 86%)
          </>
        ) : (
          <>
            order {perm}: pixel brightness C = {comp.C.toFixed(3)}, light left behind = {comp.Tend.toFixed(3)}
            <br />
            transmittance in front of A, B, C: {comp.Tin.map((t) => t.toFixed(2)).join(', ')}
          </>
        )}
      </Readout>
    </Widget>
  )
}
