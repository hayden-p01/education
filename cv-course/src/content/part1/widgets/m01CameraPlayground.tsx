import { useId, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep, cameraCenter } from '../../../components'
import { CUBE_EDGES, DEFAULT_CAM, HILITE, IMG_H, IMG_W, camFromParams, cubeVertices, dollyZ, edgeSegment, fovDeg, projectVertices, rayWorld, type CamParams } from './m01camera'

const f1 = (x: number) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).padStart(6)
const f0 = (x: number) => x.toFixed(1).padStart(7)
const SC = 18 // top view: pixels per meter
const sx = (X: number) => 160 + SC * X
const sy = (Z: number) => 250 - SC * Z

export function CameraPlayground() {
  const uid = useId().replace(/:/g, '')
  const [p, setP] = useState<CamParams>(DEFAULT_CAM)
  const [dolly, setDolly] = useState(false)
  const set = (k: keyof CamParams) => (v: number) => setP((q) => ({ ...q, [k]: v }))
  const anim = useSweep({ from: 250, to: 1200, steps: 19, value: p.fx, setValue: (v) => setP((q) => ({ ...q, fx: v })), intervalMs: 160 })

  const effZ = dolly ? dollyZ(p.fx) : p.Z
  const eff: CamParams = { ...p, Z: effZ }
  const { K, R, t, C } = camFromParams(eff)
  const verts = cubeVertices()
  const proj = projectVertices(eff, verts)
  const hv = proj[HILITE]
  const Cw = cameraCenter(R, t)
  const fwd = R[2]
  const left = rayWorld(eff, 0)
  const right = rayWorld(eff, IMG_W)
  const L = 10
  const foot = [0, 1, 5, 4] // vertices with y = -0.5 (bits: 1 -> +x, 4 -> +z)
  const plan = foot.map((i) => `${sx(verts[i][0])},${sy(verts[i][2])}`).join(' ')

  return (
    <Widget title="Camera playground" id="camera-playground" ref={anim.ref}>
      <Controls anim={anim} label="Focal length sweep">
        <Toggle label="Dolly zoom (camera Z follows fx)" checked={dolly} onChange={setDolly} />
        <button type="button" className="btn" onClick={() => { setP(DEFAULT_CAM); setDolly(false) }}>
          Reset camera
        </button>
      </Controls>
      <div className="controls" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2px 18px' }}>
        <Slider label="fx = fy" min={250} max={1200} step={10} value={p.fx} onChange={set('fx')} unit="px" />
        <Slider label="cx" min={160} max={480} step={5} value={p.cx} onChange={set('cx')} unit="px" />
        <Slider label="cy" min={120} max={360} step={5} value={p.cy} onChange={set('cy')} unit="px" />
        <Slider label="yaw (about Y)" min={-40} max={40} step={1} value={p.yawDeg} onChange={set('yawDeg')} unit="°" />
        <Slider label="pitch (about X)" min={-30} max={30} step={1} value={p.pitchDeg} onChange={set('pitchDeg')} unit="°" />
        <Slider label="camera X" min={-3} max={3} step={0.1} value={p.X} onChange={set('X')} unit="m" />
        <Slider label="camera Y" min={-2} max={2} step={0.1} value={p.Y} onChange={set('Y')} unit="m" />
        <Slider label="camera Z" min={-8} max={3} step={0.1} value={effZ} onChange={(v) => { setDolly(false); set('Z')(v) }} unit="m" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, alignItems: 'start' }}>
        <svg viewBox="0 0 320 320" role="img" aria-label="Top-down scene view: a cube, and a camera with its field of view drawn as two rays." style={{ width: '100%', height: 'auto' }}>
          <defs>
            <clipPath id={`${uid}top`}>
              <rect x={0} y={0} width={320} height={320} />
            </clipPath>
          </defs>
          <rect className="s-panel" x={0} y={0} width={320} height={320} />
          <g clipPath={`url(#${uid}top)`}>
            {[-8, -4, 0, 4, 8].map((m) => (
              <g key={m}>
                <line className="s-grid" x1={sx(m)} y1={0} x2={sx(m)} y2={320} />
                <line className="s-grid" x1={0} y1={sy(m)} x2={320} y2={sy(m)} />
              </g>
            ))}
            <polygon className="s-acc" points={plan} />
            <polygon className="s-acc" opacity={0.35} points={`${sx(C[0])},${sy(C[2])} ${sx(C[0] + L * left[0])},${sy(C[2] + L * left[2])} ${sx(C[0] + L * right[0])},${sy(C[2] + L * right[2])}`} style={{ stroke: 'none' }} />
            <line className="s-lineacc" x1={sx(C[0])} y1={sy(C[2])} x2={sx(C[0] + L * left[0])} y2={sy(C[2] + L * left[2])} />
            <line className="s-lineacc" x1={sx(C[0])} y1={sy(C[2])} x2={sx(C[0] + L * right[0])} y2={sy(C[2] + L * right[2])} />
            <line className="s-line" x1={sx(C[0])} y1={sy(C[2])} x2={sx(C[0] + 2 * fwd[0])} y2={sy(C[2] + 2 * fwd[2])} />
            <circle className="s-accf" style={{ filter: 'none' }} cx={sx(C[0])} cy={sy(C[2])} r={5} />
            <circle className="s-heatf" style={{ filter: 'none' }} cx={sx(verts[HILITE][0])} cy={sy(verts[HILITE][2])} r={4} />
          </g>
          <text className="t t-s" x={8} y={16}>top view: X right, Z up</text>
          <text className="t t-s" x={8} y={312}>camera (dot), optical axis, FOV {fovDeg(p.fx).toFixed(0)}°</text>
        </svg>
        <svg viewBox={`0 0 ${IMG_W} ${IMG_H}`} role="img" aria-label="Camera view: the projected cube, with one highlighted vertex and the principal point marked." style={{ width: '100%', height: 'auto' }}>
          <defs>
            <clipPath id={`${uid}img`}>
              <rect x={0} y={0} width={IMG_W} height={IMG_H} />
            </clipPath>
          </defs>
          <rect className="s-panel" x={0} y={0} width={IMG_W} height={IMG_H} />
          <g clipPath={`url(#${uid}img)`}>
            <line className="s-grid" x1={p.cx} y1={0} x2={p.cx} y2={IMG_H} />
            <line className="s-grid" x1={0} y1={p.cy} x2={IMG_W} y2={p.cy} />
            {CUBE_EDGES.map(([a, b], i) => {
              const s = edgeSegment(eff, verts[a], verts[b])
              return s ? <line key={i} className="s-lineacc" x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} /> : null
            })}
            {hv.visible && (
              <g>
                <circle className="s-heatf" style={{ filter: 'none' }} cx={hv.u} cy={hv.v} r={7} />
                <text className="t t-heat t-b" x={Math.min(hv.u + 12, IMG_W - 150)} y={Math.max(hv.v - 10, 20)} style={{ fontSize: 18 }}>
                  ({hv.u.toFixed(0)}, {hv.v.toFixed(0)})
                </text>
              </g>
            )}
          </g>
          <circle className="s-pend" cx={p.cx} cy={p.cy} r={5} />
          <text className="t t-s" x={8} y={IMG_H - 10} style={{ fontSize: 16 }}>image 640×480, u right, v down</text>
        </svg>
      </div>
      <Readout live>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 28px' }}>
          <pre style={{ margin: 0 }}>{`K = [${f0(K[0][0])}${f0(K[0][1])}${f0(K[0][2])} ]\n    [${f0(K[1][0])}${f0(K[1][1])}${f0(K[1][2])} ]\n    [${f0(K[2][0])}${f0(K[2][1])}${f0(K[2][2])} ]`}</pre>
          <pre style={{ margin: 0 }}>{`[R | t] = [${f1(R[0][0])}${f1(R[0][1])}${f1(R[0][2])} |${f1(t[0])}]\n          [${f1(R[1][0])}${f1(R[1][1])}${f1(R[1][2])} |${f1(t[1])}]\n          [${f1(R[2][0])}${f1(R[2][1])}${f1(R[2][2])} |${f1(t[2])}]`}</pre>
        </div>
        <div>
          C = −Rᵀt = ({Cw.map((x) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2)).join(', ')}) m · FOV<sub>x</sub> = <b>{fovDeg(p.fx).toFixed(1)}°</b>
        </div>
        <div>
          vertex {HILITE}: X<sub>w</sub> = ({verts[HILITE].map((x) => x.toFixed(2)).join(', ')}) →{' '}
          {hv.visible ? (
            <>
              Z<sub>c</sub> = {hv.z.toFixed(2)} m → pixel <b>(u, v) = ({hv.u.toFixed(1)}, {hv.v.toFixed(1)})</b>
              {hv.u < 0 || hv.u > IMG_W || hv.v < 0 || hv.v > IMG_H ? ' (outside the image)' : ''}
            </>
          ) : (
            <span className="hot">behind the camera (Z<sub>c</sub> ≤ 0), not drawn</span>
          )}
        </div>
      </Readout>
    </Widget>
  )
}
