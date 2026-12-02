import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep, useUid } from '../../../../components'
import { clipLine, intrinsics, matVec, project, projectionMatrix, rayPoint, transpose, yawCamera, type V3 } from './cameraMath'

type Mode = 'pixels' | 'ray' | 'planes'
const MODES: { value: Mode; label: string }[] = [
  { value: 'pixels', label: 'Pixels: project the cube' },
  { value: 'ray', label: 'Ray: one pixel, many depths' },
  { value: 'planes', label: 'Planes: rows of P' },
]

const CUBE: V3[] = Array.from({ length: 8 }, (_, i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 6 : 4] as V3)
const EDGES: [number, number][] = CUBE.flatMap((_, i) => [1, 2, 4].filter((b) => !(i & b)).map((b) => [i, i | b] as [number, number]))
const IMG_W = 640
const IMG_H = 480

// panel A: top view, world X right, Z up
const TV = { x0: 4, y0: 4, x1: 476, y1: 196 }
const tx = (X: number) => 240 + X * 16
const ty = (Z: number) => 196 - (Z + 4.5) * 16
// panel B left: the image. Panel B right: side view in camera axes (depth right, y down)
const IM = { x: 10, y: 14, s: 0.34 }
const SV = { x0: 250, y0: 14, x1: 476, y1: 178 }
const sx = (Zc: number) => 262 + Zc * 15
const sy = (Yc: number) => 96 + Yc * 15

const f1 = (v: number) => (Math.abs(v) < 5e-4 ? '0.00' : v.toFixed(2))
const vec = (v: number[]) => `(${v.map(f1).join(', ')})`

/** A pinhole camera you can move: the cube projects through P = K[R|t], one pixel becomes a ray, and the rows of P are planes. */
export function CameraBuilder() {
  const uid = useUid()
  const [mode, setMode] = useState<Mode>('pixels')
  const [f, setF] = useState(700)
  const [yaw, setYaw] = useState(30)
  const [cxw, setCxw] = useState(-3)
  const [czw, setCzw] = useState(0)
  const [chw, setChw] = useState(-1)
  const [vert, setVert] = useState(7)
  const [pu, setPu] = useState(400)
  const [pv, setPv] = useState(200)
  const [depth, setDepth] = useState(6)
  const anim = useSweep({ from: -60, to: 60, steps: 24, value: yaw, setValue: setYaw })

  const C: V3 = [cxw, chw, czw]
  const K = intrinsics(f, f, IMG_W / 2, IMG_H / 2)
  const { R, t } = yawCamera(C, yaw)
  const P = projectionMatrix(K, R, t)
  const proj = CUBE.map((X) => project(P, X))
  const iu = (u: number) => IM.x + u * IM.s
  const iv = (v: number) => IM.y + v * IM.s
  const d = R[2] // viewing direction in world axes (third row of R)
  const half = Math.atan(IMG_W / 2 / f)
  const fovDir = (a: number): [number, number] => [Math.sin(yaw * Math.PI / 180 + a), Math.cos(yaw * Math.PI / 180 + a)]
  const line = (p: [number, number], dir: [number, number], box: typeof TV, cls: string, key: string) => {
    const seg = clipLine(p, dir, box)
    return seg ? <line key={key} className={cls} x1={seg[0][0]} y1={seg[0][1]} x2={seg[1][0]} y2={seg[1][1]} /> : null
  }
  // ray and planes
  const far = rayPoint(K, R, C, pu, pv, 14)
  const rayAt = (Z: number) => rayPoint(K, R, C, pu, pv, Z)
  const rayTop = (Z: number): [number, number] => [tx(rayAt(Z)[0]), ty(rayAt(Z)[2])]
  const slope = (pv - IMG_H / 2) / f
  const uPlane = P[0].slice(0, 3).map((v, i) => v - pu * P[2][i]) // p1 - u p3 (xyz part)
  const uDir: [number, number] = [-uPlane[2], -uPlane[0]] // direction in (px x, px y): world (-n_z, n_x) with Z up
  const p3Dir: [number, number] = [-P[2][2], -P[2][0]]
  const selP = proj[vert]
  const Xc = matVec(R, CUBE[vert]).map((v, i) => v + t[i])
  const xh = matVec(K, Xc)
  const probe = project(P, rayAt(depth))
  const camPts = [
    [C[0] + 0.7 * d[0], C[2] + 0.7 * d[2]],
    [C[0] - 0.45 * d[0] + 0.35 * R[0][0], C[2] - 0.45 * d[2] + 0.35 * R[0][2]],
    [C[0] - 0.45 * d[0] - 0.35 * R[0][0], C[2] - 0.45 * d[2] - 0.35 * R[0][2]],
  ]
    .map((p) => `${tx(p[0]).toFixed(1)},${ty(p[1]).toFixed(1)}`)
    .join(' ')
  const clampX = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

  const readout =
    mode === 'pixels'
      ? `vertex ${vert} X = ${vec(CUBE[vert])}\nXc = R X + t = ${vec(Xc)}\nK Xc = ${vec(xh)}\n(u, v) = (${f1(xh[0])}/${f1(xh[2])}, ${f1(xh[1])}/${f1(xh[2])}) = (${f1(selP.u)}, ${f1(selP.v)})${selP.front ? '' : '   behind the camera'}`
      : mode === 'ray'
        ? `pixel (${pu}, ${pv}), point at depth ${depth.toFixed(1)}: X = ${vec(rayAt(depth))}\nP X projects to (${f1(probe.u)}, ${f1(probe.v)}), depth ${f1(probe.depth)}\nchange the depth: the pixel never changes`
        : `p1 = ${vec(P[0])}\np2 = ${vec(P[1])}\np3 = ${vec(P[2])}\nu-plane (p1 - u p3) and v-plane (p2 - v p3) meet in the ray of (${pu}, ${pv})`
  const common = `t = ${vec(t)}   C = -Rᵀt = ${vec(matVec(transpose(R), t).map((v) => -v))}\n`

  return (
    <Widget title="Camera builder: pixels, rays and the rows of P" id="d1-camera-builder" ref={anim.ref}>
      <Controls anim={anim} label="Turn the camera">
        <Select<Mode> label="Mode" value={mode} options={MODES} onChange={setMode} />
        <Slider label="Focal length f" min={300} max={1200} step={25} value={f} onChange={setF} unit="px" />
        <Slider label="Yaw" min={-60} max={60} step={5} value={yaw} onChange={setYaw} unit="deg" />
        <Slider label="Camera X" min={-6} max={6} step={0.5} value={cxw} onChange={setCxw} />
        <Slider label="Camera Z" min={-4} max={2} step={0.5} value={czw} onChange={setCzw} />
        <Slider label="Camera Y (down is +)" min={-3} max={1} step={0.5} value={chw} onChange={setChw} />
        {mode === 'pixels' && <Slider label="Vertex" min={0} max={7} step={1} value={vert} onChange={setVert} />}
        {mode !== 'pixels' && <Slider label="Pixel u" min={0} max={IMG_W} step={20} value={pu} onChange={setPu} />}
        {mode !== 'pixels' && <Slider label="Pixel v" min={0} max={IMG_H} step={20} value={pv} onChange={setPv} />}
        {mode === 'ray' && <Slider label="Depth Z" min={1} max={14} step={0.5} value={depth} onChange={setDepth} />}
      </Controls>
      <svg className="d1-svg" viewBox="0 0 480 200" role="img" aria-label={`Top view of the world: the camera at X ${f1(cxw)}, Z ${f1(czw)} turned ${yaw} degrees, its field of view, and the cube.`}>
        <defs>
          <clipPath id={`${uid}tv`}>
            <rect x={TV.x0} y={TV.y0} width={TV.x1 - TV.x0} height={TV.y1 - TV.y0} />
          </clipPath>
        </defs>
        <rect className="d1-panel" x={TV.x0} y={TV.y0} width={TV.x1 - TV.x0} height={TV.y1 - TV.y0} />
        <g clipPath={`url(#${uid}tv)`}>
          <line className="d1-axis" x1={tx(0)} y1={TV.y0} x2={tx(0)} y2={TV.y1} />
          <line className="d1-axis" x1={TV.x0} y1={ty(0)} x2={TV.x1} y2={ty(0)} />
          <polygon className="d1-cube" points={[[-1, 4], [1, 4], [1, 6], [-1, 6]].map((p) => `${tx(p[0])},${ty(p[1])}`).join(' ')} />
          {[-half, half].map((a) => line([tx(C[0]), ty(C[2])], [fovDir(a)[0], -fovDir(a)[1]], TV, 'd1-fov', `fov${a}`))}
          {mode === 'planes' && line([tx(C[0]), ty(C[2])], p3Dir, TV, 'd1-plane d1-plane-dash', 'p3')}
          {mode === 'planes' && line([tx(C[0]), ty(C[2])], uDir, TV, 'd1-plane', 'pu')}
          {mode === 'ray' && <line className="d1-ray" x1={tx(C[0])} y1={ty(C[2])} x2={rayTop(14)[0]} y2={rayTop(14)[1]} />}
          {mode === 'ray' && [2, 5, 9].map((Z) => <circle key={Z} className="d1-dot-soft" cx={rayTop(Z)[0]} cy={rayTop(Z)[1]} r={3.5} />)}
          {mode === 'ray' && <circle className="d1-dot-heat" cx={rayTop(depth)[0]} cy={rayTop(depth)[1]} r={5} />}
          {mode === 'planes' && <line className="d1-ray" x1={tx(C[0])} y1={ty(C[2])} x2={tx(far[0])} y2={ty(far[2])} />}
          {mode === 'pixels' && <line className="d1-ray" x1={tx(C[0])} y1={ty(C[2])} x2={tx(CUBE[vert][0])} y2={ty(CUBE[vert][2])} />}
          {mode === 'pixels' && <circle className="d1-dot-heat" cx={tx(CUBE[vert][0])} cy={ty(CUBE[vert][2])} r={4.5} />}
          <polygon className="d1-cam" points={camPts} />
        </g>
        <text className="d1-lab d1-lab-cam" x={clampX(tx(C[0]) + 10, 10, 456)} y={clampX(ty(C[2]) + 4, 28, 194)}>
          C
        </text>
        <text className="d1-lab" x={tx(0) + 14} y={ty(5) + 4}>
          cube
        </text>
        <text className="d1-lab d1-lab-mute" x={10} y={20}>
          top view, X right, Z up
        </text>
      </svg>
      <svg className="d1-svg" viewBox="0 0 480 196" role="img" aria-label="Left: the image the camera records. Right: a side view in camera axes, depth to the right and y down.">
        <defs>
          <clipPath id={`${uid}im`}>
            <rect x={IM.x} y={IM.y} width={IMG_W * IM.s} height={IMG_H * IM.s} />
          </clipPath>
          <clipPath id={`${uid}sv`}>
            <rect x={SV.x0} y={SV.y0} width={SV.x1 - SV.x0} height={SV.y1 - SV.y0} />
          </clipPath>
        </defs>
        <rect className="d1-panel" x={IM.x} y={IM.y} width={IMG_W * IM.s} height={IMG_H * IM.s} />
        <g clipPath={`url(#${uid}im)`}>
          {EDGES.map(([a, b]) =>
            proj[a].front && proj[b].front ? <line key={`${a}${b}`} className="d1-edge" x1={iu(proj[a].u)} y1={iv(proj[a].v)} x2={iu(proj[b].u)} y2={iv(proj[b].v)} /> : null,
          )}
          {proj.map((q, i) => (q.front ? <circle key={i} className={mode === 'pixels' && i === vert ? 'd1-dot-heat' : 'd1-dot'} cx={iu(q.u)} cy={iv(q.v)} r={mode === 'pixels' && i === vert ? 5 : 3} /> : null))}
          {mode === 'planes' && <line className="d1-plane" x1={iu(pu)} y1={IM.y} x2={iu(pu)} y2={IM.y + IMG_H * IM.s} />}
          {mode === 'planes' && <line className="d1-plane d1-plane-v" x1={IM.x} y1={iv(pv)} x2={IM.x + IMG_W * IM.s} y2={iv(pv)} />}
          {mode !== 'pixels' && <circle className="d1-dot-heat" cx={iu(pu)} cy={iv(pv)} r={5} />}
        </g>
        <text className="d1-lab d1-lab-mute" x={10} y={190}>
          image, 640 by 480 px
        </text>
        <rect className="d1-panel" x={SV.x0} y={SV.y0} width={SV.x1 - SV.x0} height={SV.y1 - SV.y0} />
        <g clipPath={`url(#${uid}sv)`}>
          <line className="d1-axis" x1={SV.x0} y1={sy(0)} x2={SV.x1} y2={sy(0)} />
          <line className="d1-axis" x1={sx(0)} y1={SV.y0} x2={sx(0)} y2={SV.y1} />
          <line className="d1-img-plane" x1={sx(1)} y1={sy(-IMG_H / 2 / f)} x2={sx(1)} y2={sy(IMG_H / 2 / f)} />
          {EDGES.map(([a, b]) => {
            const A = matVec(R, CUBE[a]).map((v, i) => v + t[i])
            const B = matVec(R, CUBE[b]).map((v, i) => v + t[i])
            return <line key={`${a}${b}`} className="d1-edge" x1={sx(A[2])} y1={sy(A[1])} x2={sx(B[2])} y2={sy(B[1])} />
          })}
          {mode === 'pixels' && <circle className="d1-dot-heat" cx={sx(Xc[2])} cy={sy(Xc[1])} r={4.5} />}
          {mode === 'ray' && <line className="d1-ray" x1={sx(0)} y1={sy(0)} x2={sx(14)} y2={sy(14 * slope)} />}
          {mode === 'ray' && [2, 5, 9].map((Z) => <circle key={Z} className="d1-dot-soft" cx={sx(Z)} cy={sy(Z * slope)} r={3.5} />)}
          {mode === 'ray' && <circle className="d1-dot-heat" cx={sx(depth)} cy={sy(depth * slope)} r={5} />}
          {mode === 'planes' && <line className="d1-plane d1-plane-v" x1={sx(0)} y1={sy(0)} x2={sx(14)} y2={sy(14 * slope)} />}
          {mode === 'planes' && <line className="d1-plane d1-plane-dash" x1={sx(0)} y1={SV.y0} x2={sx(0)} y2={SV.y1} />}
          <circle className="d1-cam-dot" cx={sx(0)} cy={sy(0)} r={4.5} />
        </g>
        <text className="d1-lab d1-lab-mute" x={250} y={190}>
          side view in camera axes
        </text>
      </svg>
      <Readout live>
        <div className="d1-pre">{common + readout}</div>
      </Readout>
      <p className="d1-note">
        Magenta: the selected vertex or pixel. Cyan edges: the cube. Green: the viewing ray. Yellow: planes (solid for the pixel&apos;s own planes, dashed for the depth-zero plane p3). In the side view the short vertical line is the image plane at depth 1.
      </p>
    </Widget>
  )
}
