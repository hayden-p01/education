import { useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, useSweep, type Notebook } from '../../../../components'
import { NbFollow } from './NbFollow'
import { BOXES_B, BOXES_T, ax3, project3, twoViews, type V3 } from './m07Math'

const W = 400
const H = 300
const C_RANGE = [-0.5, 3] as const
const M_RANGE = [-0.6, 1.6] as const
const px = (t: number) => 60 + t * 120
const py = (y: number) => 250 - y * 55
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const snap = (v: number, lo: number, hi: number) => clamp(Math.round(v * 10) / 10, lo, hi)
const f2 = (v: number) => fmt(v, 2)
const v3 = (v: V3) => `(${f2(v[0])}, ${f2(v[1])}, ${f2(v[2])})`
const pts = (v: readonly [number, number][]) => v.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
const lab = (p: [number, number], dx: number, dy: number): [number, number] => [clamp(p[0] + dx, 18, W - 18), clamp(p[1] + dy, 16, H - 8)]

export type TwoViewsProps = {
  /** Notebook and variable name of the length-2 coefficient vector (c, m) the widget should follow (optional). */
  follow?: { nb: Notebook; name: string }
}

/** One fit seen two ways: a line through three boxes, and a point of the sheet in R^3. The three bars are the three entries of one vector. */
export function TwoViews({ follow }: TwoViewsProps = {}) {
  const [c, setC] = useState(1)
  const [m, setM] = useState(1)
  const anim = useSweep({ from: -0.6, to: 1.6, steps: 11, value: m, setValue: (v) => setM(Math.round(v * 10) / 10) })
  const s = twoViews(c, m)
  const atBest = s.sqBill < 1e-9
  const b = BOXES_B

  const lineY = (t: number) => c + m * t
  const sheet = ([[C_RANGE[0], M_RANGE[0]], [C_RANGE[1], M_RANGE[0]], [C_RANGE[1], M_RANGE[1]], [C_RANGE[0], M_RANGE[1]]] as const).map(([cc, mm]) => project3(ax3(cc, mm)))
  const pb = project3(b)
  const pa = project3(s.ax)
  const pf = project3(s.foot)
  const ghostA = project3(ax3(s.xhat[0], s.xhat[1]))
  const bLab = lab(pb, 12, -6)
  const aLab = lab(pa, -26, 16)
  const fLab = lab(pf, 14, 18)
  const sheetLab = lab(sheet[1], -10, 22)

  return (
    <Widget title="One fit, two views" id="m07-two-views" ref={anim.ref}>
      <Controls anim={anim} label="Sweep the slope m from -0.6 to 1.6">
        <Slider label="Intercept c" min={C_RANGE[0]} max={C_RANGE[1]} step={0.1} value={c} onChange={setC} />
        <Slider label="Slope m" min={M_RANGE[0]} max={M_RANGE[1]} step={0.1} value={m} onChange={setM} />
        <button type="button" className="btn" onClick={() => { setC(snap(s.xhat[0], ...C_RANGE)); setM(snap(s.xhat[1], ...M_RANGE)) }}>
          Best fit
        </button>
      </Controls>
      <div className="m07-two">
        <svg className="m07-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Data view: three boxes at heights ${b.join(', ')} and the line ${f2(c)} + ${f2(m)} t. The three pink bars are the misses ${v3(s.miss)}.`}>
          <defs>
            <clipPath id="m07-tv-clip"><rect x={20} y={10} width={W - 30} height={240} /></clipPath>
          </defs>
          <line className="m07-axis" x1={20} y1={py(0)} x2={W - 10} y2={py(0)} />
          <line className="m07-axis" x1={px(-0.3)} y1={10} x2={px(-0.3)} y2={py(0)} />
          {BOXES_T.map((t) => <text key={t} className="m07-tick" x={px(t)} y={py(0) + 18} textAnchor="middle">{t}</text>)}
          <text className="m07-tick" x={W - 12} y={py(0) + 36} textAnchor="end">box position t</text>
          <text className="m07-tick" x={px(-0.3) + 6} y={22}>height</text>
          <g clipPath="url(#m07-tv-clip)">
            {!atBest && <line className="m07-ghost" x1={px(-0.3)} y1={py(s.xhat[0] - 0.3 * s.xhat[1])} x2={px(2.3)} y2={py(s.xhat[0] + 2.3 * s.xhat[1])} />}
            <line className="m07-line-c" x1={px(-0.3)} y1={py(lineY(-0.3))} x2={px(2.3)} y2={py(lineY(2.3))} />
            {BOXES_T.map((t, i) => <line key={t} className="m07-bar-b" x1={px(t)} y1={py(lineY(t))} x2={px(t)} y2={py(b[i])} />)}
          </g>
          {BOXES_T.map((t, i) => <circle key={t} className="m07-pt" cx={px(t)} cy={py(b[i])} r={6} />)}
          <text className="m07-lab m07-lab-c" x={px(2.3) - 4} y={clamp(py(lineY(2.3)) - 10, 18, 240)} textAnchor="end">c + m t</text>
        </svg>
        <svg className="m07-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Space view: b = ${v3(b)} above the sheet of all reachable Ax. Your line reaches Ax = ${v3(s.ax)}. The pink miss is b minus Ax, of squared length ${f2(s.sqMiss)}.`}>
          <polygon className="m07-sheet" points={pts(sheet)} />
          <text className="m07-lab m07-lab-c" x={sheetLab[0]} y={sheetLab[1]} textAnchor="middle">sheet: all Ax</text>
          {!atBest && <line className="m07-seg-e" x1={pf[0]} y1={pf[1]} x2={pb[0]} y2={pb[1]} />}
          {!atBest && <line className="m07-seg-bill" x1={pa[0]} y1={pa[1]} x2={pf[0]} y2={pf[1]} />}
          <line className="m07-miss" x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} />
          {!atBest && <circle className="m07-foot-ring" cx={ghostA[0]} cy={ghostA[1]} r={5} />}
          <circle className="m07-foot" cx={pa[0]} cy={pa[1]} r={5} />
          <circle className="m07-pt" cx={pb[0]} cy={pb[1]} r={6} />
          <text className="m07-lab" x={bLab[0]} y={bLab[1]} textAnchor="start">b</text>
          <text className="m07-lab m07-lab-c" x={aLab[0]} y={aLab[1]} textAnchor="middle">Ax</text>
          {!atBest && <text className="m07-lab m07-lab-c" x={fLab[0]} y={fLab[1]} textAnchor="start">p</text>}
        </svg>
      </div>
      {follow && <NbFollow nb={follow.nb} name={follow.name} shape={[2]} onValue={(d) => { setC(snap(d[0], ...C_RANGE)); setM(snap(d[1], ...M_RANGE)) }} />}
      <Readout live>
        <div className="m07-pre">
          {`miss b - Ax = ${v3(s.miss)}   (the three bars)\n`}
          {`||b - Ax||² = ${f2(s.sqMiss)}  =  ||e||² ${f2(s.sqE)}  +  ||A(x̂ - x)||² ${f2(s.sqBill)}\n`}
          {`Aᵀ(b - Ax) = (${f2(s.atMiss[0])}, ${f2(s.atMiss[1])})   best fit x̂ = (${f2(s.xhat[0])}, ${f2(s.xhat[1])})\n`}
          {atBest ? 'Best fit: Aᵀ(b - Ax) is zero, so the miss stands at a right angle to the sheet.' : 'Not the best fit: the miss leans, and the extra bill ||A(x̂ - x)||² is the price.'}
        </div>
      </Readout>
    </Widget>
  )
}
