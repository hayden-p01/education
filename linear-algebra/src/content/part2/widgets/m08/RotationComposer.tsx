import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep, type Notebook } from '../../../../components'
import { NbFollowNumber } from './NbFollow'
import { apply3, axisGap, camera, defect3, det3, eulerNudge, fromEuler, mul3, rotX, rotY, rotZ, toQuat, visibleFaces, type Mat3, type Vec3 } from './m08Math'

type Mode = 'order' | 'gimbal'
const W = 460
const H = 270
const f1 = (v: number) => fmt(v, 1)
const f2 = (v: number) => fmt(v, 2)
const rowText = (m: Mat3) => m.map((r) => `[ ${r.map((x) => f2(x).padStart(5, ' ')).join(' ')} ]`)

const cam = camera(-25, 28)

/** A book drawn at orientation R inside a panel centred at (cx, cy), plus the two world axes the turns happen about. */
function Book({ r, cx, cy, k, axes, tag }: { r: Mat3; cx: number; cy: number; k: number; axes: { v: Vec3; cls: string }[]; tag: string }) {
  const faces = visibleFaces(r, cam)
  const pt = (p: readonly [number, number]) => `${cx + p[0] * k},${cy - p[1] * k}`
  return (
    <g data-panel={tag}>
      {faces.map((fc) => (
        <polygon key={fc.index} className={`m08-face m08-face-${fc.index}`} points={fc.pts.map(pt).join(' ')} />
      ))}
      {axes.map((ax, i) => {
        const a = cam([ax.v[0] * 1.9, ax.v[1] * 1.9, ax.v[2] * 1.9])
        const b = cam([-ax.v[0] * 1.9, -ax.v[1] * 1.9, -ax.v[2] * 1.9])
        return <line key={i} className={ax.cls} x1={cx + a[0] * k} y1={cy - a[1] * k} x2={cx + b[0] * k} y2={cy - b[1] * k} />
      })}
    </g>
  )
}

export type RotationComposerProps = {
  /** Notebook variables holding the turn about x and the turn about z in degrees (plain numbers); the widget switches to the order view and follows them (optional). */
  follow?: { nb: Notebook; x: string; z: string }
}

const snap15 = (v: number) => Math.min(180, Math.max(0, Math.round(v / 15) * 15))

/**
 * A book turned by two rotations in either order, and the three Euler angles with a quaternion beside them.
 * Every line and shading here is neutral: the book is not one of the lesson's named symbols.
 */
export function RotationComposer({ follow }: RotationComposerProps = {}) {
  const [mode, setMode] = useState<Mode>('order')
  const [p, setP] = useState(1) // progress 0..1: order mode plays both turns, gimbal mode is pitch / 90
  const [alpha, setAlpha] = useState(90)
  const [beta, setBeta] = useState(90)
  const [yaw, setYaw] = useState(30)
  const [roll, setRoll] = useState(20)
  const anim = useSweep({ from: 0, to: 1, steps: mode === 'order' ? 8 : 9, value: p, setValue: setP })

  const followers = follow && (
    <>
      <NbFollowNumber nb={follow.nb} name={follow.x} onValue={(v) => { setMode('order'); setP(1); setAlpha(snap15(v)) }} />
      <NbFollowNumber nb={follow.nb} name={follow.z} onValue={(v) => { setMode('order'); setP(1); setBeta(snap15(v)) }} />
    </>
  )

  const u1 = Math.min(1, 2 * p)
  const u2 = Math.max(0, 2 * p - 1)
  const ax = { v: [1, 0, 0] as Vec3, cls: 'm08-ax-x' }
  const az = { v: [0, 0, 1] as Vec3, cls: 'm08-ax-z' }

  if (mode === 'order') {
    // left: x first then z; right: z first then x
    const left = mul3(rotZ(beta * u2), rotX(alpha * u1))
    const right = mul3(rotX(alpha * u2), rotZ(beta * u1))
    const diff = Math.max(...left.flatMap((row, i) => row.map((x, j) => Math.abs(x - right[i][j]))))
    return (
      <Widget title="3D rotation composer" id="m08-rotation-3d" ref={anim.ref}>
        {followers}
        <Controls anim={anim} label="Play the two turns">
          <Select<Mode> label="Mode" value={mode} options={[{ value: 'order', label: 'Order of two turns' }, { value: 'gimbal', label: 'Gimbal lock' }]} onChange={(m) => { setMode(m); anim.reset() }} />
          <Slider label="Turn about x (solid line)" min={0} max={180} step={15} value={alpha} onChange={setAlpha} unit="deg" />
          <Slider label="Turn about z (dashed line)" min={0} max={180} step={15} value={beta} onChange={setBeta} unit="deg" />
        </Controls>
        <svg className="m08-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Two books turned by the same two rotations in opposite orders: ${alpha} degrees about x and ${beta} degrees about z. The final matrices differ by up to ${f2(diff)} in some entry.`}>
          <Book r={left} cx={115} cy={130} k={50} axes={[ax, az]} tag="xz" />
          <Book r={right} cx={345} cy={130} k={50} axes={[ax, az]} tag="zx" />
          <text className="m08-tick" x={115} y={H - 14} textAnchor="middle">x first, then z</text>
          <text className="m08-tick" x={345} y={H - 14} textAnchor="middle">z first, then x</text>
        </svg>
        <Readout live>
          <div className="m08-pre">
            {`left  = Rz Rx           right = Rx Rz\n`}
            {left.map((_, i) => `${rowText(left)[i]}     ${rowText(right)[i]}\n`)}
            {`largest entry difference: ${f2(diff)}   (det ${f2(det3(left))} and ${f2(det3(right))}: both are rotations)`}
          </div>
        </Readout>
        <p className="m08-note">Both books follow the same two turns, with the order swapped. The final pictures agree only when one of the turns is 0 (or both are 180). The solid line is the x axis and the dashed line the z axis, and both stay fixed in the room.</p>
      </Widget>
    )
  }

  const pitch = p * 90
  const e = { yaw, pitch, roll }
  const R = fromEuler(e)
  const q = toQuat(R)
  const gap = axisGap(e)
  const nudge = eulerNudge(e, 1)
  // yaw axis is world z; roll axis is the body x axis after yaw and pitch
  const rollAxis = apply3(mul3(rotZ(yaw), rotY(pitch)), [1, 0, 0])
  const locked = gap < 8
  return (
    <Widget title="3D rotation composer" id="m08-rotation-3d" ref={anim.ref}>
      {followers}
      <Controls anim={anim} label="Raise the pitch">
        <Select<Mode> label="Mode" value={mode} options={[{ value: 'order', label: 'Order of two turns' }, { value: 'gimbal', label: 'Gimbal lock' }]} onChange={(m) => { setMode(m); anim.reset() }} />
        <Slider label="Pitch" min={0} max={90} step={5} value={Math.round(pitch)} onChange={(v) => setP(v / 90)} unit="deg" />
        <Slider label="Yaw" min={-90} max={90} step={5} value={yaw} onChange={setYaw} unit="deg" />
        <Slider label="Roll" min={-90} max={90} step={5} value={roll} onChange={setRoll} unit="deg" />
      </Controls>
      <svg className="m08-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A book at yaw ${yaw}, pitch ${f1(pitch)} and roll ${roll} degrees. The yaw axis and the roll axis are ${f1(gap)} degrees apart${locked ? ', nearly the same line, so one degree of freedom is lost' : ''}.`}>
        <Book r={R} cx={230} cy={130} k={62} axes={[az, { v: rollAxis, cls: 'm08-ax-x' }]} tag="euler" />
        <text className="m08-tick" x={230} y={H - 14} textAnchor="middle">{locked ? 'locked: the two lines nearly coincide' : 'yaw line (dashed), roll line (solid)'}</text>
      </svg>
      <Readout live>
        <div className="m08-pre">
          {`yaw ${f1(yaw)}  pitch ${f1(pitch)}  roll ${f1(roll)}  (R = Rz(yaw) Ry(pitch) Rx(roll))\n`}
          {`angle between yaw and roll lines: ${f1(gap)}°${locked ? '  <- gimbal lock' : ''}\n`}
          {`nudge the book 1° about a world axis:\n`}
          {`  Euler angles change by up to ${f1(nudge.euler)}°\n`}
          {`  quaternion (x,y,z,w) changes by at most ${fmt(nudge.dquat, 4)}\n`}
          {`quaternion = (${q.map((x) => f2(x)).join(', ')}),  |RᵀR − I| = ${defect3(R).toExponential(0)}`}
        </div>
      </Readout>
      <p className="m08-note">Raise the pitch toward 90 degrees. The two axis lines merge, a 1 degree nudge of the book needs a huge change in yaw or roll, and the quaternion still moves by under 0.01.</p>
    </Widget>
  )
}
