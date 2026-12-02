import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, fmt, norm, useAnimation, useUid, type Mat2, type Vec2 } from '../../../../components'
import { Entry } from './Entry'
import { PRESETS, START, describe, fitRadius, lineAngleDeg, rotateScale, trajectory } from './repeatedMapMath'

const STEPS = 20
const SIZE = 400
const C = SIZE / 2
const HALF = 176

export type RepeatedMapProps = {
  /** "matrix": pick a preset or type entries. "polar": pick the modulus r and the angle of a rotate-and-scale matrix. */
  mode?: 'matrix' | 'polar'
  id?: string
  title?: string
}

const NAMES = ['a11', 'a12', 'a21', 'a22']

export function RepeatedMap({ mode = 'matrix', id = 'm10b-repeated-map', title = 'Repeated map' }: RepeatedMapProps) {
  const polar = mode === 'polar'
  const [preset, setPreset] = useState(polar ? 'custom' : 'settle')
  const [A, setA] = useState<Mat2>(polar ? rotateScale(0.9, 30) : PRESETS[0].m)
  const [r, setR] = useState(0.9)
  const [deg, setDeg] = useState(30)
  const [x, setX] = useState(START[0])
  const [y, setY] = useState(START[1])
  const [normalize, setNormalize] = useState(false)
  const uid = useUid()

  const anim = useAnimation({ steps: STEPS, intervalMs: 380, autoplay: false, initial: 5, hold: 4, onFrame: () => undefined })
  const k = anim.t

  const polarM = useMemo(() => rotateScale(r, deg), [r, deg])
  const M = polar ? polarM : A
  const x0 = useMemo<Vec2>(() => [x, y], [x, y])
  const info = useMemo(() => describe(M), [M])
  const pts = useMemo(() => trajectory(M, x0, STEPS, normalize && !polar), [M, x0, normalize, polar])
  const shown = pts.slice(0, k + 1)
  const R = fitRadius(shown, normalize && !polar ? 1.3 : 1.5)
  const s = HALF / R
  const px = (v: Vec2): [number, number] => [C + s * v[0], C - s * v[1]]
  const path = shown.map((p, i) => `${i ? 'L' : 'M'}${px(p)[0].toFixed(1)},${px(p)[1].toFixed(1)}`).join('')
  const cur = shown[k]
  const prev = k > 0 ? shown[k - 1] : null
  const curPx = px(cur)

  const line = (v: Vec2, cls: string, label: string) => {
    const a = px([-R * v[0], -R * v[1]])
    const b = px([R * v[0], R * v[1]])
    const lx = Math.min(SIZE - 16, Math.max(16, C + s * 0.86 * R * v[0] + (v[0] >= 0 ? 6 : -6)))
    const ly = Math.min(SIZE - 8, Math.max(18, C - s * 0.86 * R * v[1] - 8))
    return (
      <g key={label}>
        <line className={cls} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <text className={`t t-b m10b-lab ${cls}-t`} x={lx} y={ly} textAnchor="middle">
          {label}
        </text>
      </g>
    )
  }

  const onPreset = (pid: string) => {
    const p = PRESETS.find((q) => q.id === pid)
    if (p) {
      setPreset(pid)
      setA(p.m)
    }
  }
  const setCell = (i: number, v: number) => {
    setPreset('custom')
    setA(A.map((c, j) => (j === i ? Math.max(-3, Math.min(3, v)) : c)) as unknown as Mat2)
  }

  const len = norm(cur)
  const ratio = prev && norm(prev) > 1e-12 ? len / norm(prev) : null
  const ang = info.dirs ? lineAngleDeg(cur, info.dirs[0]) : null
  const eigLine =
    info.kind === 'complex'
      ? `λ = ${fmt(info.re)} ± ${fmt(info.im)}i,  |λ| = ${fmt(info.modulus, 3)},  turn ${fmt(info.angleDeg, 1)}° per step`
      : info.kind === 'real'
        ? `λ₁ = ${fmt(info.values[0], 3)},  λ₂ = ${fmt(info.values[1], 3)}`
        : info.kind === 'scalar'
          ? `λ = ${fmt(info.values[0], 3)} twice, every direction is an eigenvector`
          : `λ = ${fmt(info.values[0], 3)} twice, only one eigen line`
  const aria = `Trajectory of a point under repeated multiplication, ${k} steps so far. ${info.verdict}.`

  return (
    <Widget title={title} id={id} ref={anim.ref}>
      <div className="m10b-rm">
        <div className="m10b-inputs">
          {polar ? (
            <>
              <Slider label="Modulus r" min={0.5} max={1.3} step={0.01} value={r} onChange={setR} />
              <Slider label="Angle θ" min={0} max={90} step={1} value={deg} onChange={setDeg} unit="°" />
            </>
          ) : (
            <>
              <Select
                label="Matrix"
                value={preset}
                options={[...PRESETS.map((p) => ({ value: p.id, label: p.label })), ...(preset === 'custom' ? [{ value: 'custom', label: 'custom' }] : [])]}
                onChange={onPreset}
              />
              <div className="m10b-cells" role="group" aria-label="Matrix entries">
                {NAMES.map((n, i) => (
                  <Entry key={n} name={n} value={A[i]} onCommit={(v) => setCell(i, v)} />
                ))}
              </div>
              <Toggle label="Normalize each step (power iteration)" checked={normalize} onChange={setNormalize} />
            </>
          )}
          <Slider label="Start x" min={-1.5} max={1.5} step={0.1} value={x} onChange={setX} />
          <Slider label="Start y" min={-1.5} max={1.5} step={0.1} value={y} onChange={setY} />
        </div>

        <svg className="m10b-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={aria}>
          <defs>
            <marker id={`${uid}ah`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path className="m10b-ah" d="M0,0 L10,5 L0,10 z" />
            </marker>
          </defs>
          <line className="m10b-axis" x1={0} y1={C} x2={SIZE} y2={C} />
          <line className="m10b-axis" x1={C} y1={0} x2={C} y2={SIZE} />
          {normalize && !polar && <circle className="m10b-unit" cx={C} cy={C} r={s} />}
          {info.dirs && line(info.dirs[0], 'm10b-e1', 'v₁')}
          {info.dirs && line(info.dirs[1], 'm10b-e2', 'v₂')}
          <path className="m10b-path" d={path} />
          {shown.map((p, i) => (
            <circle key={i} className={i === 0 ? 'm10b-p0' : 'm10b-pt'} cx={px(p)[0]} cy={px(p)[1]} r={i === 0 ? 5 : 3.2} opacity={i === k ? 0 : 0.5 + (0.5 * i) / Math.max(1, k)} />
          ))}
          {prev && <line className="m10b-step" x1={px(prev)[0]} y1={px(prev)[1]} x2={curPx[0]} y2={curPx[1]} markerEnd={`url(#${uid}ah)`} />}
          <circle className="m10b-cur" cx={curPx[0]} cy={curPx[1]} r={6} />
        </svg>

        <Controls anim={anim} showBack />

        <Readout live>
          <div>{eigLine}</div>
          <div>
            step k = {k},  |x_k| = {fmt(len, 4)}
            {ratio !== null && <>,  |x_k| / |x_(k-1)| = {fmt(ratio, 3)}</>}
          </div>
          {ang !== null && <div>angle between x_k and the v₁ line = {fmt(ang, 1)}°</div>}
          <div>x_k = ({fmt(cur[0], 3)}, {fmt(cur[1], 3)})</div>
          <div>{info.verdict}</div>
        </Readout>
      </div>
    </Widget>
  )
}
