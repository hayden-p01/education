import { useCallback, useEffect, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useNotebookValue, useSweep, type Notebook } from '../../../../components'
import { REACH_PRESETS, add3, coefficients, nearestInSpan, scale3, sub3, view3, type V3 } from './spaceMath'

const W = 480
const H = 340
const CX = 240
const CY = 175
const S = 26

const clampPt = (p: [number, number]): [number, number] => [Math.max(8, Math.min(W - 8, p[0])), Math.max(8, Math.min(H - 8, p[1]))]
const f1 = (v: number) => fmt(v, 2)
const vec = (v: V3) => `(${f1(v[0])}, ${f1(v[1])}, ${f1(v[2])})`

const snapB = (v: number) => Math.max(-4, Math.min(4, Math.round(v * 2) / 2))

/** Follows a length-3 vector variable of a notebook, so editing b in a cell and running it moves the target. */
function NbSync({ nb, name, onVec }: { nb: Notebook; name: string; onVec: (v: V3) => void }) {
  const v = useNotebookValue(nb, name)
  useEffect(() => {
    if (v && v.kind === 'ndarray' && v.shape.length === 1 && v.shape[0] === 3 && v.data.every((d) => d !== null)) {
      const [p, q, r] = v.data as unknown as number[]
      onVec([snapB(p), snapB(q), snapB(r)])
    }
  }, [v, onVec])
  return null
}

export type ReachabilityProps = {
  /** Notebook and variable name of a length-3 vector the widget should use as b (optional). */
  follow?: { nb: Notebook; name: string }
}

export function Reachability({ follow }: ReachabilityProps = {}) {
  const [preset, setPreset] = useState('plane')
  const [b, setB] = useState<V3>([2, 3, 4])
  const [pull, setPull] = useState(0)
  const [az, setAz] = useState(35)
  const anim = useSweep({ from: 0, to: 1, steps: 8, value: pull, setValue: setPull })
  const onFollow = useCallback((v: V3) => {
    setB(v)
    setPull(0)
  }, [])

  const P = REACH_PRESETS.find((p) => p.value === preset) ?? REACH_PRESETS[0]
  const near = nearestInSpan([P.a1, P.a2], b)
  const eff = add3(b, scale3(sub3(near.p, b), pull))
  const dist = nearestInSpan([P.a1, P.a2], eff).dist
  const reachable = dist < 1e-6
  const x = coefficients(P.a1, P.a2, near.p)

  const pt = (v: V3): [number, number] => {
    const [r, u] = view3(v, az)
    return [CX + r * S, CY - u * S]
  }
  const poly = (vs: V3[]) => vs.map((v) => pt(v).join(',')).join(' ')
  const sheet: V3[] =
    near.rank === 2
      ? [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]].map(([s, t]) => add3(scale3(P.a1, s), scale3(P.a2, t)))
      : []
  const seg: [V3, V3] = [scale3(P.a1, -1.5), scale3(P.a1, 1.5)]
  const axes: { v: V3; n: string }[] = [
    { v: [4, 0, 0], n: 'x' },
    { v: [0, 4, 0], n: 'y' },
    { v: [0, 0, 4], n: 'z' },
  ]
  const o = pt([0, 0, 0])
  const pe = pt(eff)
  const pn = pt(near.p)
  const a1t = pt(P.a1)
  const a2t = pt(P.a2)
  const lab = (p: [number, number], dx: number, dy: number) => clampPt([p[0] + dx, p[1] + dy])
  const lb = lab(pe, 8, -8)
  const lp = lab(pn, 10, 14)
  const l1 = lab(a1t, 6, -6)
  const l2 = lab(a2t, 6, -6)
  const setB_ = (i: number) => (v: number) => {
    const nb: V3 = [...b]
    nb[i] = v
    setB(nb)
    setPull(0)
  }

  return (
    <Widget title="Reachability: is b in the column space?" id="m05a-reach">
      {follow && <NbSync nb={follow.nb} name={follow.name} onVec={onFollow} />}
      <div className="m05a-top">
        <Select label="Matrix A (3 by 2)" value={preset} options={REACH_PRESETS.map((p) => ({ value: p.value, label: p.label }))} onChange={(v) => { setPreset(v); setPull(0) }} />
        <Slider label="View angle" min={-80} max={80} step={5} value={az} onChange={setAz} unit="deg" />
      </div>
      <Controls anim={anim} label="Pull b onto the sheet">
        <Slider label="Pull toward C(A)" min={0} max={1} step={0.125} value={pull} onChange={setPull} />
      </Controls>
      <div className="m05a-sliders">
        <Slider label="b1" min={-4} max={4} step={0.5} value={b[0]} onChange={setB_(0)} />
        <Slider label="b2" min={-4} max={4} step={0.5} value={b[1]} onChange={setB_(1)} />
        <Slider label="b3" min={-4} max={4} step={0.5} value={b[2]} onChange={setB_(2)} />
      </div>
      <svg className="m05a-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The column space of A drawn as a ${near.rank === 2 ? 'plane' : 'line'} in 3D, with the target b ${reachable ? 'on it' : `at distance ${f1(dist)} from it`}.`}>
        {axes.map((a) => {
          const e = pt(a.v)
          return <line key={a.n} x1={o[0]} y1={o[1]} x2={e[0]} y2={e[1]} className="m05a-axis" />
        })}
        {near.rank === 2 ? <polygon points={poly(sheet)} className="m05a-sheet" /> : <polyline points={poly(seg)} className="m05a-line" />}
        <line x1={o[0]} y1={o[1]} x2={a1t[0]} y2={a1t[1]} className="m05a-col1" />
        <line x1={o[0]} y1={o[1]} x2={a2t[0]} y2={a2t[1]} className="m05a-col2" />
        <circle cx={a1t[0]} cy={a1t[1]} r={4} className="m05a-dot1" />
        <circle cx={a2t[0]} cy={a2t[1]} r={4} className="m05a-dot2" />
        {!reachable && <line x1={pe[0]} y1={pe[1]} x2={pn[0]} y2={pn[1]} className="m05a-resid" />}
        {!reachable && <circle cx={pn[0]} cy={pn[1]} r={4} className="m05a-foot" />}
        <circle cx={pe[0]} cy={pe[1]} r={6} className={reachable ? 'm05a-b ok' : 'm05a-b'} />
        <text className="t t-b m05a-l1" x={l1[0]} y={l1[1]}>a1</text>
        <text className="t t-b m05a-l2" x={l2[0]} y={l2[1]}>a2</text>
        <text className="t t-b m05a-lb" x={lb[0]} y={lb[1]}>b</text>
        {!reachable && <text className="t m05a-lp" x={lp[0]} y={lp[1]}>p</text>}
      </svg>
      <Readout live>
        <div className="m05a-pre">
          {`b = ${vec(eff)}\ndistance from b to C(A) = ${f1(dist)}\n${reachable ? `b is in C(A): Ax = b has a solution, e.g. x = (${f1(x[0])}, ${f1(x[1])})` : `b is not in C(A): Ax = b has no solution\nnearest reachable p = ${vec(near.p)}`}\ncolumn space: ${near.rank === 2 ? 'a plane (rank 2)' : 'a line (rank 1)'}`}
        </div>
      </Readout>
    </Widget>
  )
}
