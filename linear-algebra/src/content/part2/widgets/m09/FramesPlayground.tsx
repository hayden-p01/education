import { useRef, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, fmt, useSweep, useUid, type Vec2 } from '../../../../components'
import { Handle } from './Handle'
import { Legend } from './Legend'
import { apply3, cameraCenter, frameFromWorld, mul3, splitT, worldFromFrame, type Mat3, type Pose } from './m09Math'

const W = 420
const K = 34
const LIM = 5.6
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const f = (x: number) => fmt(x, 2)
const pair = (v: readonly number[]) => `(${v.map(f).join(', ')})`
const rad = (d: number) => (d * Math.PI) / 180
const row3 = (T: Mat3, r: number) => `${f(T[3 * r])} ${f(T[3 * r + 1])} ${f(T[3 * r + 2])}`

/** World, object and camera frames in a 2D top view. */
export function FramesPlayground() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const [camPos, setCamPos] = useState<Vec2>([3, -3])
  const [camAng, setCamAng] = useState(135)
  const [objAng, setObjAng] = useState(20)
  const [pt, setPt] = useState<Vec2>([-1, 2])
  const [wrong, setWrong] = useState(false)
  const [stage, setStage] = useState(0)
  const anim = useSweep({ from: 0, to: 3, steps: 3, value: stage, setValue: setStage })

  const cam: Pose = { origin: camPos, theta: rad(camAng) }
  const obj: Pose = { origin: [-2, 1], theta: rad(objAng) }
  const Tcw = frameFromWorld(cam)
  const Tow = frameFromWorld(obj)
  const Twc = worldFromFrame(cam)
  const Two = worldFromFrame(obj)
  const Tco = mul3(Tcw, Two) // camera <- object = (camera <- world)(world <- object)
  const pObj = apply3(Tow, pt)
  const pCam = apply3(Tcw, pt)
  const pCamChain = apply3(Tco, pObj)
  const { t } = splitT(Tcw)
  const C = cameraCenter(Tcw)

  const X = (v: number) => W / 2 + v * K
  const Y = (v: number) => W / 2 - v * K
  const toMath = (px: number, py: number): Vec2 => [(px - W / 2) / K, (W / 2 - py) / K]
  const snap = (v: number) => Math.round(v * 4) / 4
  const dragP = (px: number, py: number) => {
    const m = toMath(px, py)
    setPt([snap(clamp(m[0], -LIM, LIM)), snap(clamp(m[1], -LIM, LIM))])
  }
  const dragC = (px: number, py: number) => {
    const m = toMath(px, py)
    setCamPos([snap(clamp(m[0], -LIM, LIM)), snap(clamp(m[1], -LIM, LIM))])
  }

  const labOf: Record<string, string> = { 'm09-arrow-x': 'm09-lab-fg', 'm09-arrow-a': 'm09-lab-a', 'm09-arrow-c': 'm09-lab-c' }
  const triad = (p: Pose, cls: string, name: string) => {
    const u: Vec2 = [Math.cos(p.theta), Math.sin(p.theta)]
    const v: Vec2 = [-Math.sin(p.theta), Math.cos(p.theta)]
    const L = 1.2
    return (
      <g>
        <line className={`m09-arrow ${cls}`} x1={X(p.origin[0])} y1={Y(p.origin[1])} x2={X(p.origin[0] + L * u[0])} y2={Y(p.origin[1] + L * u[1])} />
        <line className={`m09-arrow ${cls} m09-ay`} x1={X(p.origin[0])} y1={Y(p.origin[1])} x2={X(p.origin[0] + L * v[0])} y2={Y(p.origin[1] + L * v[1])} />
        <text className={`m09-lab ${labOf[cls]}`} x={clamp(X(p.origin[0] + L * u[0]) + 6, 14, W - 14)} y={clamp(Y(p.origin[1] + L * u[1]) - 6, 16, W - 8)}>{name}</text>
      </g>
    )
  }
  const worldPose: Pose = { origin: [0, 0], theta: 0 }
  const guess: Vec2 = [t[0], t[1]]
  const wrongSpot = wrong && Math.hypot(guess[0] - C[0], guess[1] - C[1]) > 0.05

  const lines = [
    `stage ${stage}: ${['world coordinates of the point', 'object frame: x_o = T_o←w x_w', 'camera frame: x_c = T_c←w x_w', 'chain: x_c = T_c←o x_o with T_c←o = T_c←w T_w←o'][stage]}`,
    `x_w = ${pair(pt)}`,
    stage >= 1 ? `x_o = ${pair(pObj)}` : 'x_o = ...',
    stage >= 2 ? `x_c = ${pair(pCam)}` : 'x_c = ...',
    stage >= 3 ? `T_c←o x_o = ${pair(pCamChain)}   (same as x_c)` : 'T_c←o x_o = ...',
    `T_c←w = [ ${row3(Tcw, 0)} ; ${row3(Tcw, 1)} ; 0 0 1 ]`,
    `t = ${pair(t)},  C = -Rᵀt = ${pair(C)}${wrong ? `\nwrong guess "C = t" = ${pair(guess)}${wrongSpot ? ': off by a rotation' : ': coincides here'}` : ''}`,
  ]

  return (
    <Widget title="Frames playground" id="m09-frames" ref={anim.ref}>
      <Controls anim={anim} label="Walk through the frames">
        <Slider label="Camera heading" min={0} max={355} step={5} value={camAng} onChange={setCamAng} unit="deg" />
        <Slider label="Object heading" min={-90} max={90} step={5} value={objAng} onChange={setObjAng} unit="deg" />
        <Toggle label="Show the wrong guess (camera position = t)" checked={wrong} onChange={setWrong} />
      </Controls>
      <Legend
        items={[
          { c: 'n', text: 'world frame and the point' },
          { c: 'a', text: 'object frame' },
          { c: 'c', text: 'camera frame and its center C' },
          { c: 'b', text: 'wrong guess: t drawn as a position', dashed: true },
        ]}
      />
      <svg ref={svgRef} className="m09-svg" viewBox={`0 0 ${W} ${W}`} role="img" aria-label={`Top view of three frames. World origin at the center, object frame at (-2, 1) turned ${objAng} degrees, camera at ${pair(camPos)} turned ${camAng} degrees. The point has world coordinates ${pair(pt)}, object coordinates ${pair(pObj)} and camera coordinates ${pair(pCam)}.`}>
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={W} height={W} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <line className="m09-gstd" x1={X(i)} y1={0} x2={X(i)} y2={W} />
              <line className="m09-gstd" x1={0} y1={Y(i)} x2={W} y2={Y(i)} />
            </g>
          ))}
          {stage >= 1 && stage !== 2 && <polyline className="m09-walk m09-walk-a" points={`${X(Two[2])},${Y(Two[5])} ${X(Two[2] + Two[0] * pObj[0])},${Y(Two[5] + Two[3] * pObj[0])} ${X(pt[0])},${Y(pt[1])}`} />}
          {(stage === 2 || stage === 3) && <polyline className="m09-walk m09-walk-c" points={`${X(Twc[2])},${Y(Twc[5])} ${X(Twc[2] + Twc[0] * pCam[0])},${Y(Twc[5] + Twc[3] * pCam[0])} ${X(pt[0])},${Y(pt[1])}`} />}
          {triad(worldPose, 'm09-arrow-x', 'world')}
          {triad(obj, 'm09-arrow-a', 'obj')}
          {triad(cam, 'm09-arrow-c', 'cam')}
          {wrong && <circle className="m09-wrong" cx={X(clamp(guess[0], -LIM, LIM))} cy={Y(clamp(guess[1], -LIM, LIM))} r={7} />}
          <circle className="m09-center" cx={X(C[0])} cy={Y(C[1])} r={4} />
          <text className="m09-lab m09-lab-fg" x={clamp(X(pt[0]) + 10, 14, W - 40)} y={clamp(Y(pt[1]) - 9, 16, W - 8)}>point</text>
        </g>
        <Handle svgRef={svgRef} cx={X(pt[0])} cy={Y(pt[1])} tone="a" label="The point" valueText={`world ${pair(pt)}`} onDrag={dragP} onNudge={(dx, dy) => dragP(X(pt[0]) + dx, Y(pt[1]) + dy)} />
        <Handle svgRef={svgRef} cx={X(camPos[0])} cy={Y(camPos[1])} tone="c" label="Camera center" valueText={`camera at ${pair(camPos)}`} onDrag={dragC} onNudge={(dx, dy) => dragC(X(camPos[0]) + dx, Y(camPos[1]) + dy)} />
      </svg>
      <Readout live>
        <div className="m09-pre">{lines.join('\n')}</div>
      </Readout>
    </Widget>
  )
}
