import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, apply, fmt, svd2, unitCircle, useSweep, useUid, type Mat2, type Vec2 } from '../../../../components'
import { PRESETS, angleBetween, foldDeg, gram, rightVectors, stretchAt, stretchCurve, unitAt } from './m12aMath'

const W = 480
const H = 350
const CI: Vec2 = [120, 120]
const CO: Vec2 = [360, 120]
const RIN = 85
const NAMES = ['a11', 'a12', 'a21', 'a22']
const PX0 = 24
const PX1 = 456
const PBASE = 335
const PTOP = 262
const CIRC = unitCircle(96)

/** Drag the input angle around the circle and watch ||Av|| rise to sigma1 and fall to sigma2. */
export function StretchFinder() {
  const [A, setA] = useState<Mat2>(PRESETS[0].m)
  const [drafts, setDrafts] = useState<string[]>(() => PRESETS[0].m.map(String))
  const [preset, setPreset] = useState(PRESETS[0].id)
  const [deg, setDeg] = useState(20)
  const [showEig, setShowEig] = useState(false)
  const uid = useUid()

  const anim = useSweep({ from: 0, to: 360, steps: 72, value: deg, setValue: (v) => setDeg(Math.round(v)), intervalMs: 110 })

  const rv = useMemo(() => rightVectors(A), [A])
  const { v1, v2, s1, s2 } = rv
  const curve = useMemo(() => stretchCurve(A, 120), [A])
  const svd = useMemo(() => svd2(A), [A])
  const G = useMemo(() => gram(A), [A])

  const sc = 105 / (Math.max(s1, 0.5) * 1.05)
  const xi = (p: Vec2): [number, number] => [CI[0] + p[0] * RIN, CI[1] - p[1] * RIN]
  const xo = (p: Vec2): [number, number] => [CO[0] + p[0] * sc, CO[1] - p[1] * sc]
  const pathOf = (pts: readonly Vec2[], f: (p: Vec2) => [number, number]) => pts.map((p, i) => `${i ? 'L' : 'M'}${f(p)[0].toFixed(1)},${f(p)[1].toFixed(1)}`).join('') + 'Z'

  const v = unitAt(deg)
  const Av = apply(A, v)
  const len = stretchAt(A, deg)
  const ymax = Math.max(s1, 0.5) * 1.12
  const px = (d: number) => PX0 + (d / 360) * (PX1 - PX0)
  const py = (y: number) => PBASE - (y / ymax) * (PBASE - PTOP)
  const curvePath = curve.map((y, i) => `${i ? 'L' : 'M'}${px((360 * i) / 120).toFixed(1)},${py(y).toFixed(1)}`).join('')
  const d1 = foldDeg(v1)
  const eigDegs = [d1, (d1 + 180) % 360, (d1 + 90) % 360, (d1 + 270) % 360]

  const Av1 = apply(A, v1)
  const Av2 = apply(A, v2)
  const nearest = Math.min(angleBetween(v, v1), angleBetween(v, [-v1[0], -v1[1]]))
  const nearest2 = Math.min(angleBetween(v, v2), angleBetween(v, [-v2[0], -v2[1]]))
  const vGv = v[0] * (G[0] * v[0] + G[1] * v[1]) + v[1] * (G[2] * v[0] + G[3] * v[1])

  const setMatrix = (m: Mat2, id: string) => {
    setA(m)
    setDrafts(m.map((x) => String(x)))
    setPreset(id)
  }
  const onCell = (i: number, s: string) => {
    const next = drafts.slice()
    next[i] = s
    setDrafts(next)
    const nums = next.map((x) => (x.trim() === '' ? NaN : Number(x)))
    if (nums.every(Number.isFinite)) {
      setA(nums as unknown as Mat2)
      setPreset('custom')
    }
  }

  const clampLab = (p: [number, number], dx: number, dy: number, x0: number, x1: number): [number, number] => [Math.min(x1 - 14, Math.max(x0 + 14, p[0] + dx)), Math.min(H - 110, Math.max(16, p[1] + dy))]
  const tip = (vec: Vec2, f: (p: Vec2) => [number, number]) => f(vec)
  const lbl = (vec: Vec2, f: (p: Vec2) => [number, number], x0: number, x1: number) => {
    const p = tip(vec, f)
    const l = Math.hypot(vec[0], vec[1]) || 1
    const o = f([0, 0])
    const ux = (p[0] - o[0]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1)
    const uy = (p[1] - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1)
    void l
    return clampLab(p, ux * 16, uy * 16 + 4, x0, x1)
  }

  const inTip = xi(v)
  const outTip = xo(Av)
  const e1i = xi(v1)
  const e2i = xi(v2)
  const e1o = xo(Av1)
  const e2o = xo(Av2)
  const L1i = lbl(v1, xi, 0, 240)
  const L2i = lbl(v2, xi, 0, 240)
  const L1o = lbl(Av1, xo, 240, 480)
  const L2o = lbl(Av2, xo, 240, 480)
  const showL2o = Math.hypot(Av2[0], Av2[1]) > 0.08

  return (
    <Widget title="Stretch finder" id="m12a-stretch-finder" ref={anim.ref}>
      <Controls anim={anim} label="Sweep the input angle">
        <Select
          label="Matrix"
          value={preset}
          options={[...PRESETS.map((p) => ({ value: p.id, label: p.label })), { value: 'custom', label: 'custom' }]}
          onChange={(id) => {
            const p = PRESETS.find((q) => q.id === id)
            if (p) setMatrix(p.m, id)
          }}
        />
        <Slider label="Input angle" min={0} max={360} step={1} value={deg} onChange={setDeg} unit="°" />
        <Toggle label="Show eigenvectors of AᵀA" checked={showEig} onChange={setShowEig} />
      </Controls>
      <div className="m12a-cells" role="group" aria-label="Matrix entries">
        {NAMES.map((n, i) => (
          <label key={n}>
            {n}
            <input type="number" step={0.1} aria-label={n} value={drafts[i]} onChange={(e) => onCell(i, e.target.value)} />
          </label>
        ))}
      </div>
      <svg
        className="m12a-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Left, the unit circle with an input direction at ${deg} degrees. Right, the ellipse A makes, with the image A v of length ${fmt(len)}. Below, the length of A v against the input angle, between sigma 2 = ${fmt(s2)} and sigma 1 = ${fmt(s1)}.`}
      >
        <defs>
          {(['in', 'out', 'eig'] as const).map((k) => (
            <marker key={k} id={`${uid}${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path className={`m12a-ah-${k}`} d="M0,0 L10,5 L0,10 z" />
            </marker>
          ))}
        </defs>
        <line className="m12a-axis" x1={CI[0] - 110} y1={CI[1]} x2={CI[0] + 110} y2={CI[1]} />
        <line className="m12a-axis" x1={CI[0]} y1={10} x2={CI[0]} y2={230} />
        <line className="m12a-axis" x1={CO[0] - 110} y1={CO[1]} x2={CO[0] + 110} y2={CO[1]} />
        <line className="m12a-axis" x1={CO[0]} y1={10} x2={CO[0]} y2={230} />
        <path className="m12a-circle" d={pathOf(CIRC, xi)} />
        <path className="m12a-ellipse" d={pathOf(CIRC.map((p) => apply(A, p)), xo)} />
        {showEig && (
          <>
            <line className="m12a-eig" x1={CI[0]} y1={CI[1]} x2={e1i[0]} y2={e1i[1]} markerEnd={`url(#${uid}eig)`} />
            <line className="m12a-eig" x1={CI[0]} y1={CI[1]} x2={e2i[0]} y2={e2i[1]} markerEnd={`url(#${uid}eig)`} />
            <line className="m12a-eig" x1={CO[0]} y1={CO[1]} x2={e1o[0]} y2={e1o[1]} markerEnd={`url(#${uid}eig)`} />
            {showL2o && <line className="m12a-eig" x1={CO[0]} y1={CO[1]} x2={e2o[0]} y2={e2o[1]} markerEnd={`url(#${uid}eig)`} />}
            <text className="m12a-lab m12a-lab-eig" x={L1i[0]} y={L1i[1]} textAnchor="middle">v₁</text>
            <text className="m12a-lab m12a-lab-eig" x={L2i[0]} y={L2i[1]} textAnchor="middle">v₂</text>
            <text className="m12a-lab m12a-lab-eig" x={L1o[0]} y={L1o[1]} textAnchor="middle">Av₁</text>
            {showL2o && <text className="m12a-lab m12a-lab-eig" x={L2o[0]} y={L2o[1]} textAnchor="middle">Av₂</text>}
          </>
        )}
        <line className="m12a-in" x1={CI[0]} y1={CI[1]} x2={inTip[0]} y2={inTip[1]} markerEnd={`url(#${uid}in)`} />
        <line className="m12a-out" x1={CO[0]} y1={CO[1]} x2={outTip[0]} y2={outTip[1]} markerEnd={`url(#${uid}out)`} />
        <text className="m12a-tick" x={CI[0]} y={246} textAnchor="middle">input v</text>
        <text className="m12a-tick" x={CO[0]} y={246} textAnchor="middle">output Av</text>

        <line className="m12a-axis" x1={PX0} y1={PBASE} x2={PX1} y2={PBASE} />
        <line className="m12a-guide" x1={PX0} y1={py(s1)} x2={PX1} y2={py(s1)} />
        <line className="m12a-guide" x1={PX0} y1={py(s2)} x2={PX1} y2={py(s2)} />
        {showEig && eigDegs.map((d, i) => <line key={i} className="m12a-eig" x1={px(d)} y1={PTOP - 4} x2={px(d)} y2={PBASE} />)}
        <path className="m12a-curve" d={curvePath} />
        <circle className="m12a-marker" cx={px(deg)} cy={py(len)} r={5} />
        <text className="m12a-tick" x={PX0 + 4} y={Math.max(PTOP + 10, py(s1) - 4)}>σ₁</text>
        <text className="m12a-tick" x={PX1 - 4} y={Math.min(PBASE - 6, py(s2) - 4)} textAnchor="end">σ₂</text>
        <text className="m12a-tick" x={PX0} y={PBASE + 13}>0°</text>
        <text className="m12a-tick" x={PX1} y={PBASE + 13} textAnchor="end">360°</text>
      </svg>
      <Readout live>
        <div className="m12a-pre">
          {`input angle ${deg}°,  ‖Av‖ = ${fmt(len, 3)}\n`}
          {`σ₁ = ${fmt(s1, 3)} (largest),  σ₂ = ${fmt(s2, 3)} (smallest)\n`}
          {`vᵀ(AᵀA)v = ${fmt(vGv, 3)}  equals ‖Av‖² = ${fmt(len * len, 3)}\n`}
          {`v₁ at ${fmt(d1, 1)}°; this input is ${fmt(nearest, 1)}° from the v₁ line and ${fmt(nearest2, 1)}° from the v₂ line\n`}
          {`(Av₁)·(Av₂) = ${fmt(Av1[0] * Av2[0] + Av1[1] * Av2[1], 3)},  σ₁σ₂ = ${fmt(s1 * s2, 3)},  |det A| = ${fmt(Math.abs(A[0] * A[3] - A[1] * A[2]), 3)}`}
        </div>
        <div className="m12a-pre">{svd.s[1] < 0.01 ? 'rank 1: σ₂ = 0, every output lies on one line' : ''}</div>
      </Readout>
    </Widget>
  )
}
