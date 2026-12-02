import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep, type Vec2 } from '../../../../components'
import { classify, clamp, contourOne, project, quad, symEig } from './m11Math'

const S = 300
const C0 = S / 2
const K = 56 // px per unit in the contour panel
const PRESETS = [
  { value: 'custom', label: 'Custom (use the sliders)', m: null },
  { value: 'bowl', label: 'Bowl: [[2, 1], [1, 2]]', m: [2, 1, 2] },
  { value: 'axis', label: 'Axis-aligned: [[4, 0], [0, 1]]', m: [4, 0, 1] },
  { value: 'valley', label: 'Valley: [[1, 1], [1, 1]]', m: [1, 1, 1] },
  { value: 'saddle', label: 'Saddle: [[1, 2], [2, -1]]', m: [1, 2, -1] },
] as const

const GRID = 12
const RANGE = 1.5

/** Quadratic form explorer: contour x^T A x = 1 beside the surface z = x^T A x. */
export function QuadraticFormExplorer() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(1)
  const [c, setC] = useState(2)
  const [yaw, setYaw] = useState(30)
  const [preset, setPreset] = useState<string>('bowl')
  const anim = useSweep({ from: -1, to: 3, steps: 20, value: c, setValue: (v) => { setC(Math.round(v * 100) / 100); setPreset('custom') } })

  const eg = useMemo(() => symEig(a, b, c), [a, b, c])
  const kind = classify(eg.l[0], eg.l[1])
  const curves = useMemo(() => contourOne(a, b, c), [a, b, c])

  const sx = (x: number) => C0 + x * K
  const sy = (y: number) => C0 - y * K
  const path = (pts: readonly Vec2[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join('')

  // surface wireframe, coloured by the sign of z
  const surf = useMemo(() => {
    const pt = (x: number, y: number): Vec2 => {
      const z = clamp(quad(a, b, c, x, y), -9, 9) / 6
      const [u, v] = project(x, y, z, yaw)
      return [C0 + u * 70, 150 - v * 50]
    }
    const segs: { d: string; pos: boolean }[] = []
    for (let i = 0; i <= GRID; i++) {
      const t = -RANGE + (2 * RANGE * i) / GRID
      for (let j = 0; j < GRID; j++) {
        const s0 = -RANGE + (2 * RANGE * j) / GRID
        const s1 = -RANGE + (2 * RANGE * (j + 1)) / GRID
        for (const [p, q, mx, my] of [[pt(t, s0), pt(t, s1), t, (s0 + s1) / 2], [pt(s0, t), pt(s1, t), (s0 + s1) / 2, t]] as const) {
          segs.push({ d: `M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}`, pos: quad(a, b, c, mx, my) >= 0 })
        }
      }
    }
    return segs
  }, [a, b, c, yaw])

  const onPreset = (v: string) => {
    setPreset(v)
    const p = PRESETS.find((q) => q.value === v)
    if (p && p.m) {
      setA(p.m[0])
      setB(p.m[1])
      setC(p.m[2])
    }
  }
  const edit = (set: (v: number) => void) => (v: number) => {
    set(v)
    setPreset('custom')
  }

  const [q1, q2] = eg.q
  const arm = (l: number) => (l > 1e-9 ? Math.min(1 / Math.sqrt(l), 2.4) : 2.4)
  const ends = (v: Vec2, len: number): [number, number, number, number] => [sx(-v[0] * len), sy(-v[1] * len), sx(v[0] * len), sy(v[1] * len)]
  const e1 = ends(q1, arm(eg.l[0]))
  const e2 = ends(q2, arm(eg.l[1]))
  const tag = (v: Vec2, len: number): [number, number] => [clamp(sx(v[0] * len) + (v[0] >= 0 ? 12 : -12), 14, S - 14), clamp(sy(v[1] * len) + (v[1] >= 0 ? -6 : 14), 14, S - 8)]
  const t1 = tag(q1, Math.min(arm(eg.l[0]) + 0.15, 2.4))
  const t2 = tag(q2, Math.min(arm(eg.l[1]) + 0.15, 2.4))

  return (
    <Widget title="Quadratic form explorer" id="m11-quadratic-form" ref={anim.ref}>
      <Controls anim={anim} label="Sweep c from -1 to 3">
        <Select label="Preset" value={preset} options={PRESETS.map((p) => ({ value: p.value, label: p.label }))} onChange={onPreset} />
      </Controls>
      <div className="m11-sliders">
        <Slider label="a (top-left)" min={-1} max={3} step={0.1} value={a} onChange={edit(setA)} />
        <Slider label="b (off-diagonal)" min={-2} max={2} step={0.1} value={b} onChange={edit(setB)} />
        <Slider label="c (bottom-right)" min={-1} max={3} step={0.1} value={c} onChange={edit(setC)} />
        <Slider label="Surface view angle" min={-60} max={60} step={5} value={yaw} onChange={setYaw} unit="deg" />
      </div>
      <div className="m11-pair">
        <svg className="m11-svg" viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`Contour of x transpose A x equal to 1 for A = [[${fmt(a)}, ${fmt(b)}], [${fmt(b)}, ${fmt(c)}]]. The matrix is ${kind}. Eigenvalues ${fmt(eg.l[0])} and ${fmt(eg.l[1])}.`}>
          <defs>
            <clipPath id="m11-qf-clip"><rect x={0} y={0} width={S} height={S} /></clipPath>
          </defs>
          <line className="m11-axis" x1={0} y1={C0} x2={S} y2={C0} />
          <line className="m11-axis" x1={C0} y1={0} x2={C0} y2={S} />
          <g clipPath="url(#m11-qf-clip)">
            <line className="m11-q1" x1={e1[0]} y1={e1[1]} x2={e1[2]} y2={e1[3]} />
            <line className="m11-q2" x1={e2[0]} y1={e2[1]} x2={e2[2]} y2={e2[3]} />
            {curves.map((pts, i) => (
              <path key={i} className="m11-contour" d={path(pts)} />
            ))}
          </g>
          <text className="m11-lab m11-lab-1" x={t1[0]} y={t1[1]} textAnchor="middle">q₁</text>
          <text className="m11-lab m11-lab-2" x={t2[0]} y={t2[1]} textAnchor="middle">q₂</text>
          {curves.length === 0 && <text className="m11-lab" x={C0} y={24} textAnchor="middle">no points at level 1</text>}
        </svg>
        <svg className="m11-svg" viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`Surface z = x transpose A x, drawn as a ${kind === 'positive definite' ? 'bowl' : kind === 'indefinite' ? 'saddle' : 'valley or ridge'}.`}>
          {surf.map((s, i) => (
            <path key={i} className={s.pos ? 'm11-wire-pos' : 'm11-wire-neg'} d={s.d} />
          ))}
          <text className="m11-lab" x={C0} y={S - 10} textAnchor="middle">{kind === 'positive definite' ? 'bowl' : kind === 'indefinite' ? 'saddle' : kind.includes('semi') ? 'valley or ridge' : 'dome'}</text>
        </svg>
      </div>
      <Readout live>
        <div className="m11-pre">
          {`A = [[${fmt(a)}, ${fmt(b)}], [${fmt(b)}, ${fmt(c)}]]\n`}
          {`λ₁ = ${fmt(eg.l[0], 3)}, λ₂ = ${fmt(eg.l[1], 3)}   (trace ${fmt(a + c, 2)}, det ${fmt(a * c - b * b, 2)})\n`}
          {`q₁ = (${fmt(q1[0], 2)}, ${fmt(q1[1], 2)}), q₂ = (${fmt(q2[0], 2)}, ${fmt(q2[1], 2)})\n`}
          {`${kind}`}
          {eg.l[0] > 1e-9 && eg.l[1] > 1e-9 ? `\naxes: 1/√λ₁ = ${fmt(1 / Math.sqrt(eg.l[0]), 3)}, 1/√λ₂ = ${fmt(1 / Math.sqrt(eg.l[1]), 3)}` : ''}
        </div>
      </Readout>
    </Widget>
  )
}
