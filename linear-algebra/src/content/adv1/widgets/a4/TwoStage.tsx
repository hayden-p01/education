import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, useSweep } from '../../../../components'
import { CLOUD_N, makeCloud, twoStage, type V3 } from './sketch'

const W = 460
const H = 300
const SC = 21

const STAGES = ['draw Omega', 'sketch Y = A Omega', 'orthonormalize: Q', 'compare with the truth']

/** Project a 3D point to the screen: spin about the vertical axis by `az` degrees, then look down by a fixed elevation. */
const project = (p: V3, az: number): [number, number] => {
  const a = (az * Math.PI) / 180
  const x = p[0] * Math.cos(a) - p[1] * Math.sin(a)
  const y = p[0] * Math.sin(a) + p[1] * Math.cos(a)
  const el = 0.45
  return [W / 2 + SC * x, H / 2 + 8 - SC * (p[2] * Math.cos(el) + y * Math.sin(el))]
}

const quad = (u: V3, v: V3, ru: number, rv: number, az: number) => {
  const pt = (a: number, b: number): V3 => [a * ru * u[0] + b * rv * v[0], a * ru * u[1] + b * rv * v[1], a * ru * u[2] + b * rv * v[2]]
  return [pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)].map((p) => project(p, az).map((c) => c.toFixed(1)).join(',')).join(' ')
}

export function TwoStage() {
  const [stage, setStage] = useState(0)
  const [noise, setNoise] = useState(0.5)
  const [seed, setSeed] = useState(1)
  const [az, setAz] = useState(30)
  const anim = useSweep({ from: 0, to: 3, steps: 3, value: stage, setValue: setStage })
  const s = Math.round(stage)
  const cloud = useMemo(() => makeCloud(noise), [noise])
  const st = useMemo(() => twoStage(cloud, seed), [cloud, seed])

  const norm = (v: V3, len: number): V3 => {
    const n = Math.hypot(v[0], v[1], v[2])
    return [(v[0] * len) / n, (v[1] * len) / n, (v[2] * len) / n]
  }
  const o = project([0, 0, 0], az)
  const tip = (v: V3) => project(norm(v, 9), az)
  const axes: V3[] = [[7, 0, 0], [0, 7, 0], [0, 0, 7]]
  const y1 = tip(st.Y[0])
  const y2 = tip(st.Y[1])

  return (
    <Widget title="Two stages on a 3D point cloud" id="a4-twostage">
      <Controls anim={anim}>
        <Slider label="stage" min={0} max={3} step={1} value={s} onChange={setStage} format={(v) => STAGES[Math.round(v)]} />
        <Slider label="spread off the plane" min={0.1} max={1.6} step={0.1} value={noise} onChange={setNoise} />
        <Slider label="random draw" min={1} max={30} step={1} value={seed} onChange={setSeed} />
        <Slider label="view angle" min={0} max={360} step={10} value={az} onChange={setAz} unit="°" />
      </Controls>
      <svg className="a4-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Thirty-six points near a plane in 3D. Stage ${s}: ${STAGES[s]}. The angle between the sketched plane and the true plane is ${fmt(st.angleDeg)} degrees.`}>
        {axes.map((a, i) => {
          const t = project(a, az)
          return <line key={i} className="a4-axis" x1={o[0]} y1={o[1]} x2={t[0]} y2={t[1]} />
        })}
        {s >= 3 && <polygon className="a4-plane-true" points={quad(cloud.plane[0], cloud.plane[1], 9, 5.5, az)} />}
        {s >= 2 && <polygon className="a4-plane-q" points={quad(st.Q[0], st.Q[1], 8, 8, az)} />}
        {cloud.pts.map((p, i) => {
          const q = project(p, az)
          return <circle key={i} className="a4-pt" cx={q[0]} cy={q[1]} r={3} />
        })}
        {s >= 1 && (
          <g>
            <line className="a4-yvec" x1={o[0]} y1={o[1]} x2={y1[0]} y2={y1[1]} />
            <line className="a4-yvec a4-yvec2" x1={o[0]} y1={o[1]} x2={y2[0]} y2={y2[1]} />
            <circle className="a4-ytip" cx={y1[0]} cy={y1[1]} r={4} />
            <circle className="a4-ytip a4-ytip2" cx={y2[0]} cy={y2[1]} r={4} />
            <text className="a4-lab" x={Math.min(W - 24, Math.max(4, y1[0] + 6))} y={Math.min(H - 6, Math.max(14, y1[1] - 6))}>y1</text>
            <text className="a4-lab a4-lab2" x={Math.min(W - 24, Math.max(4, y2[0] + 6))} y={Math.min(H - 6, Math.max(14, y2[1] - 6))}>y2</text>
          </g>
        )}
      </svg>
      <Readout live>
        <div>
          stage {s}: {STAGES[s]}
        </div>
        <div>
          A is 3 × {CLOUD_N} (one point per column), Omega is {CLOUD_N} × 2{s >= 1 ? `, Y = A Omega is 3 × 2` : ''}
          {s >= 2 ? `, Q is 3 × 2, B = QᵀA is 2 × ${CLOUD_N}` : ''}
        </div>
        {s >= 2 && <div>error ‖A − QQᵀA‖₂ = {fmt(st.err)}</div>}
        {s >= 3 && (
          <div>
            optimum σ₃ = {fmt(cloud.sig[2])}, so the ratio is {fmt(st.err / cloud.sig[2])}; angle to the true plane = {fmt(st.angleDeg)}°
          </div>
        )}
      </Readout>
    </Widget>
  )
}
