import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { Entry } from './Entry'
import {
  CUBE_CORNERS, CUBE_EDGES, FLAT_PRESETS, LIFT_PRESETS, apply23, apply32, clampEntry, cols23, cols32, dot3, fitLabel, project, rank23, rank32, sheetNormal, squashedDirection,
  type Mat23, type Mat32, type V2, type V3,
} from './liftMath'

type Mode = 'lift' | 'flatten'
const W = 480
const LIFT_H = 300
const FLAT_H = 450
const SPLIT = 225
const IN_NAMES_LIFT = ['11', '12', '21', '22', '31', '32']
const IN_NAMES_FLAT = ['11', '12', '13', '21', '22', '23']
const f2 = (x: number) => fmt(x, 2)
const v3s = (v: V3) => `(${f2(v[0])}, ${f2(v[1])}, ${f2(v[2])})`
const v2s = (v: V2) => `(${f2(v[0])}, ${f2(v[1])})`

function presetOf<T extends readonly number[]>(list: { value: string; m: T }[], m: T): string {
  return list.find((p) => p.m.every((x, i) => Math.abs(x - m[i]) < 1e-9))?.value ?? 'custom'
}

/** A 3x2 matrix lifts the plane into a sheet in 3D; a 2x3 matrix flattens a cube onto the plane. */
export function LiftFlatten() {
  const [mode, setMode] = useState<Mode>('lift')
  const [L, setL] = useState<Mat32>(LIFT_PRESETS[0].m)
  const [Fl, setFl] = useState<Mat23>(FLAT_PRESETS[1].m)
  const [yawDeg, setYawDeg] = useState(25)
  const anim = useSweep({ from: -70, to: 70, steps: 14, value: yawDeg, setValue: setYawDeg })
  const yaw = (yawDeg * Math.PI) / 180

  const lift = mode === 'lift'
  const entries = lift ? L : Fl
  const names = lift ? IN_NAMES_LIFT : IN_NAMES_FLAT
  const list = lift ? LIFT_PRESETS : FLAT_PRESETS
  const hit = presetOf(list as { value: string; m: readonly number[] }[], entries)
  const opts = [...(hit === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []), ...list.map((p) => ({ value: p.value, label: p.label }))]
  const setEntry = (i: number, v: number) => {
    const next = entries.map((x, k) => (k === i ? clampEntry(v) : x))
    if (lift) setL(next as unknown as Mat32)
    else setFl(next as unknown as Mat23)
  }
  const pickPreset = (v: string) => {
    if (lift) { const p = LIFT_PRESETS.find((x) => x.value === v); if (p) setL(p.m) }
    else { const p = FLAT_PRESETS.find((x) => x.value === v); if (p) setFl(p.m) }
  }

  const H = lift ? LIFT_H : FLAT_H
  let body: React.ReactNode
  let readout: string
  let aria: string

  if (lift) {
    const S = 45
    const cx = 240
    const cy = 165
    const pt = (p: V3): V2 => {
      const q = project(p, yaw)
      return [cx + S * q[0], cy - S * q[1]]
    }
    const [a1, a2] = cols32(L)
    const n = sheetNormal(L)
    const o = pt([0, 0, 0])
    const ks = [-1, -0.5, 0, 0.5, 1]
    const img = (u: number, v: number) => pt(apply32(L, [u, v]))
    const sq = ([[0, 0], [1, 0], [1, 1], [0, 1]] as V2[]).map(([u, v]) => img(u, v).map((x) => x.toFixed(1)).join(',')).join(' ')
    const tip1 = pt(a1)
    const tip2 = pt(a2)
    const nTip = n ? pt([n[0] * 1.3, n[1] * 1.3, n[2] * 1.3]) : o
    const lab = (t: V2, dx: number, dy: number) => fitLabel(t[0] + dx, t[1] + dy, W, H)
    const [l1x, l1y] = lab(tip1, 0, -10)
    const [l2x, l2y] = lab(tip2, 0, -10)
    const [lnx, lny] = lab(nTip, 0, -10)
    const axes: { e: V3; t: string }[] = [{ e: [1, 0, 0], t: 'x' }, { e: [0, 1, 0], t: 'y' }, { e: [0, 0, 1], t: 'z' }]
    aria = `A 3 by 2 matrix sends the plane to a sheet in 3D space. Its columns a1 = ${v3s(a1)} and a2 = ${v3s(a2)} are drawn from the origin${n ? `, with the normal n = ${v3s(n)} to the sheet` : '. The columns are parallel, so the sheet is a line'}.`
    body = (
      <g>
        {axes.map(({ e, t }) => {
          const s = pt([-1.8 * e[0], -1.8 * e[1], -1.8 * e[2]])
          const f = pt([1.8 * e[0], 1.8 * e[1], 1.8 * e[2]])
          const [tx, ty] = fitLabel(pt([2.05 * e[0], 2.05 * e[1], 2.05 * e[2]])[0], pt([2.05 * e[0], 2.05 * e[1], 2.05 * e[2]])[1] + 4, W, H, 6)
          return (
            <g key={t}>
              <line className="m02-axis" x1={s[0]} y1={s[1]} x2={f[0]} y2={f[1]} />
              <text className="m02-lab m02-lab-mute" x={tx} y={ty} textAnchor="middle">{t}</text>
            </g>
          )
        })}
        {ks.map((k) => {
          const p = img(k, -1)
          const q = img(k, 1)
          const r = img(-1, k)
          const s = img(1, k)
          return (
            <g key={k}>
              <line className="m02-tgrid" x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />
              <line className="m02-tgrid" x1={r[0]} y1={r[1]} x2={s[0]} y2={s[1]} />
            </g>
          )
        })}
        <polygon className="m02-sq" points={sq} />
        {n && <line className="m02-normal" x1={o[0]} y1={o[1]} x2={nTip[0]} y2={nTip[1]} />}
        <line className="m02-arrow1" x1={o[0]} y1={o[1]} x2={tip1[0]} y2={tip1[1]} />
        <line className="m02-arrow2" x1={o[0]} y1={o[1]} x2={tip2[0]} y2={tip2[1]} />
        <circle className="m02-dot1" cx={tip1[0]} cy={tip1[1]} r={5} />
        <circle className="m02-dot2" cx={tip2[0]} cy={tip2[1]} r={5} />
        <text className="m02-lab m02-lab1" x={l1x} y={l1y} textAnchor="middle">a1</text>
        <text className="m02-lab m02-lab2" x={l2x} y={l2y} textAnchor="middle">a2</text>
        {n && <text className="m02-lab m02-labn" x={lnx} y={lny} textAnchor="middle">n</text>}
      </g>
    )
    const rk = rank32(L)
    const rows = [0, 1, 2].map((r) => `[ ${f2(L[2 * r])}  ${f2(L[2 * r + 1])} ]`)
    readout = [
      'A has shape (3, 2): input R^2, output R^3',
      ...rows,
      `a1 = ${v3s(a1)}, a2 = ${v3s(a2)}`,
      `${rk} independent column${rk === 1 ? '' : 's'}: the outputs fill ${rk === 2 ? 'a plane' : rk === 1 ? 'a line' : 'only the origin'} in R^3`,
      n ? `n = a1 x a2 = ${v3s(n)}, and n . A(1, 1) = ${f2(dot3(n, apply32(L, [1, 1])))}` : 'a1 and a2 are parallel, so no normal: the sheet collapsed',
    ].join('\n')
  } else {
    const S = 70
    const cx = 240
    const cy = 120
    const pt = (p: V3): V2 => {
      const q = project([p[0] - 0.5, p[1] - 0.5, p[2] - 0.5], yaw)
      return [cx + S * q[0], cy - S * q[1]]
    }
    const corners2 = CUBE_CORNERS.map((c) => apply23(Fl, c))
    const ext = Math.max(1, Math.ceil(2 * Math.max(...corners2.flatMap((c) => [Math.abs(c[0]), Math.abs(c[1])]))) / 2)
    const sc = Math.min(40, 85 / ext)
    const ox = 240
    const oy = SPLIT + 112
    const q2 = (v: V2): V2 => [ox + sc * v[0], oy - sc * v[1]]
    const [c1, c2, c3] = cols23(Fl)
    const nd = squashedDirection(Fl)
    const o3 = pt([0, 0, 0])
    const tips: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    const tcls = ['m02-arrow1', 'm02-arrow2', 'm02-arrow3']
    const lcls = ['m02-lab1', 'm02-lab2', 'm02-lab3']
    const dcls = ['m02-dot1', 'm02-dot2', 'm02-dot3']
    const outs = [c1, c2, c3]
    const gridK = Array.from({ length: 2 * Math.floor(ext) + 1 }, (_, i) => i - Math.floor(ext))
    const lab2 = (t: V2, dx: number, dy: number) => {
      const [x, y] = fitLabel(t[0] + dx, t[1] + dy - SPLIT, W, H - SPLIT)
      return [x, y + SPLIT] as const
    }
    aria = `Top: the unit cube in 3D space with its edges from the origin e1, e2 and e3${nd ? ' and the dashed line of directions that the 2 by 3 matrix squashes to zero' : ''}. Bottom: the image of the cube in the plane, with the three columns a1 = ${v2s(c1)}, a2 = ${v2s(c2)} and a3 = ${v2s(c3)} drawn from the origin.`
    body = (
      <g>
        <text className="m02-lab m02-lab-mute" x={8} y={20}>input: R3</text>
        <text className="m02-lab m02-lab-mute" x={8} y={SPLIT + 20}>output: R2</text>
        <line className="m02-split" x1={0} y1={SPLIT - 2} x2={W} y2={SPLIT - 2} />
        {CUBE_EDGES.map(([i, j]) => {
          const a = pt(CUBE_CORNERS[i])
          const b = pt(CUBE_CORNERS[j])
          return <line key={`${i}-${j}`} className="m02-cube" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        })}
        {nd && (() => {
          const a = pt([-1.3 * nd[0], -1.3 * nd[1], -1.3 * nd[2]])
          const b = pt([1.3 * nd[0] + 0, 1.3 * nd[1], 1.3 * nd[2]])
          return <line className="m02-normal" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        })()}
        {tips.map((t, i) => {
          const p = pt(t)
          const [lx, ly] = fitLabel(p[0] + (p[0] >= o3[0] ? 12 : -12), p[1] + (p[1] >= o3[1] ? 16 : -8), W, SPLIT - 4, 10)
          return (
            <g key={i}>
              <line className={tcls[i]} x1={o3[0]} y1={o3[1]} x2={p[0]} y2={p[1]} />
              <text className={`m02-lab ${lcls[i]}`} x={lx} y={ly} textAnchor="middle">{`e${i + 1}`}</text>
            </g>
          )
        })}
        <g clipPath="url(#m02-flat-clip)">
          {gridK.map((k) => (
            <g key={k}>
              <line className="m02-grid" x1={ox + sc * k} y1={SPLIT} x2={ox + sc * k} y2={H} />
              <line className="m02-grid" x1={0} y1={oy - sc * k} x2={W} y2={oy - sc * k} />
            </g>
          ))}
          {CUBE_EDGES.map(([i, j]) => {
            const a = q2(corners2[i])
            const b = q2(corners2[j])
            return <line key={`o${i}-${j}`} className="m02-cube" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
          })}
          {outs.map((c, i) => {
            const t = q2(c)
            return (
              <g key={i}>
                <line className={tcls[i]} x1={ox} y1={oy} x2={t[0]} y2={t[1]} />
                <circle className={dcls[i]} cx={t[0]} cy={t[1]} r={5} />
              </g>
            )
          })}
          <circle className="m02-zero" cx={ox} cy={oy} r={8} />
        </g>
        {outs.map((c, i) => {
          const [lx, ly] = lab2(q2(c), 0, -12)
          return <text key={i} className={`m02-lab ${lcls[i]}`} x={lx} y={ly} textAnchor="middle">{`a${i + 1}`}</text>
        })}
      </g>
    )
    const rk = rank23(Fl)
    const rows = [0, 1].map((r) => `[ ${f2(Fl[3 * r])}  ${f2(Fl[3 * r + 1])}  ${f2(Fl[3 * r + 2])} ]`)
    readout = [
      'A has shape (2, 3): input R^3, output R^2',
      ...rows,
      `a1 = ${v2s(c1)}, a2 = ${v2s(c2)}, a3 = ${v2s(c3)}`,
      `${rk} independent column${rk === 1 ? '' : 's'}: the outputs fill ${rk === 2 ? 'the whole plane' : rk === 1 ? 'only a line' : 'only the origin'}`,
      nd ? `squashed direction n = rows x = ${v3s(nd)}, and A n = ${v2s(apply23(Fl, nd))}` : 'the rows are parallel, so a whole plane of inputs is squashed to zero',
    ].join('\n')
  }

  return (
    <Widget title="Lift and flatten" id="m02-lift" ref={anim.ref}>
      <div className="m02-root">
        <div className="m02-top">
          <Select label="Map" value={mode} options={[{ value: 'lift', label: '3 x 2: lift the plane' }, { value: 'flatten', label: '2 x 3: flatten space' }]} onChange={(v) => setMode(v as Mode)} />
          <Select label="Preset" value={hit} options={opts} onChange={pickPreset} />
        </div>
        <div className={lift ? 'm02-entries m02-e2' : 'm02-entries m02-e3'} role="group" aria-label="Matrix entries">
          {names.map((nm, i) => <Entry key={nm} name={`a${nm}`} value={entries[i]} onCommit={(v) => setEntry(i, v)} />)}
        </div>
        <Controls anim={anim} label="Turn the view">
          <Slider label="View angle" min={-70} max={70} step={1} value={yawDeg} onChange={setYawDeg} format={(v) => String(Math.round(v))} unit="°" />
        </Controls>
        <svg className="m02-svg m02-svg-wide" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
          <defs>
            <clipPath id="m02-flat-clip"><rect x={0} y={SPLIT} width={W} height={FLAT_H - SPLIT} /></clipPath>
          </defs>
          {body}
        </svg>
        <Readout live>
          <div className="m02-pre">{readout}</div>
        </Readout>
      </div>
    </Widget>
  )
}
