import { useEffect, useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useAnimation } from '../../../components'
import { analyse, ruleFires, type Filter } from './features'
import { EDGES, makeSequence, phaseAt, type SeqKind } from './pose'

const PLOT_X0 = 74
const PLOT_X1 = 626
const PLOT_Y0 = 268
const ROW_H = 50
const ROW_GAP = 18
const VB_H = PLOT_Y0 + 4 * (ROW_H + ROW_GAP) - 6

type PlotSpec = { key: 'hipH' | 'hipV' | 'torso' | 'aspect'; title: string; lo: number; hi: number; fmt: (v: number) => string; thr?: number; zero?: boolean }
const PLOTS: PlotSpec[] = [
  { key: 'hipH', title: 'hip height (body heights)', lo: 0, hi: 0.7, fmt: (v) => v.toFixed(2), thr: 0.3 },
  { key: 'hipV', title: 'hip velocity (body heights/s)', lo: -2.2, hi: 1.2, fmt: (v) => v.toFixed(2), thr: -0.8, zero: true },
  { key: 'torso', title: 'torso angle from vertical (deg)', lo: 0, hi: 100, fmt: (v) => v.toFixed(0), thr: 60 },
  { key: 'aspect', title: 'bounding box width / height', lo: 0, hi: 4, fmt: (v) => v.toFixed(2) },
]

const clip = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function SkeletonTimeline() {
  const [kind, setKind] = useState<SeqKind>('fall')
  const [smooth, setSmooth] = useState(true)
  const [filter, setFilter] = useState<'oneeuro' | 'ema'>('oneeuro')
  const seqs = useMemo(() => ({ fall: makeSequence('fall'), sitlie: makeSequence('sitlie') }), [])
  const seq = seqs[kind]
  const active: Filter = smooth ? filter : 'none'
  const a = useMemo(() => analyse(seq, active), [seq, active])
  const rawA = useMemo(() => analyse(seq, 'none'), [seq])
  const N = seq.frames.length
  const fire = useMemo(() => ruleFires(a.feat, seq.fps), [a, seq.fps])

  const readoutHtml = (t: number) => {
    const f = a.feat
    const missing = seq.frames[t].c.filter((c) => c < 0.3).length
    const rule = fire >= 0 && t >= fire ? '<span class="hot">rule fired at ' + (fire / seq.fps).toFixed(2) + ' s</span>' : 'rule not fired'
    return (
      `<b>t = ${(t / seq.fps).toFixed(2)} s</b> · ${phaseAt(seq, t / seq.fps)} · ${missing} keypoint${missing === 1 ? '' : 's'} missing<br>` +
      `hip height <b>${f.hipH[t].toFixed(2)}</b> · hip v <b>${f.hipV[t].toFixed(2)}</b> H/s · torso <b>${f.torso[t].toFixed(0)}°</b> · aspect <b>${f.aspect[t].toFixed(2)}</b> · ${rule}`
    )
  }

  const anim = useAnimation({ steps: N - 1, intervalMs: 1000 / seq.fps, autoplay: false, initial: 56, hold: 10, onFrame: (t) => readoutHtml(t) })
  const { redraw, goto } = anim
  useEffect(() => redraw(), [kind, active, redraw])
  useEffect(() => goto(kind === 'fall' ? 56 : 70), [kind, goto])

  const t = anim.t
  const fr = a.frames[t]
  const rawFr = seq.frames[t]
  const X = (i: number) => PLOT_X0 + ((PLOT_X1 - PLOT_X0) * i) / (N - 1)

  const path = (vals: number[], p: PlotSpec, y0: number) =>
    vals
      .map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${(y0 + ROW_H - ((clip(v, p.lo, p.hi) - p.lo) / (p.hi - p.lo)) * ROW_H).toFixed(1)}`)
      .join(' ')
  const yOf = (v: number, p: PlotSpec, y0: number) => y0 + ROW_H - ((clip(v, p.lo, p.hi) - p.lo) / (p.hi - p.lo)) * ROW_H

  return (
    <Widget title="Skeleton timeline" id="skeleton-timeline">
      <Controls anim={anim} label="Skeleton timeline controls" speeds={[0.25, 0.5, 1]}>
        <Select label="Sequence" value={kind} options={[{ value: 'fall', label: 'Walk, stumble, fall' }, { value: 'sitlie', label: 'Sit on sofa, lie down' }]} onChange={setKind} />
        <Toggle label="Smooth keypoints" checked={smooth} onChange={setSmooth} />
        <Select label="Filter" value={filter} options={[{ value: 'oneeuro', label: 'One Euro' }, { value: 'ema', label: 'EMA (alpha 0.3)' }]} onChange={setFilter} />
        <Slider label="Frame" min={0} max={N - 1} step={1} value={t} onChange={(v) => { anim.pause(); goto(v) }} format={(v) => `${v} (${(v / seq.fps).toFixed(2)} s)`} />
      </Controls>
      <div className="fig-scroll">
      <svg viewBox={`0 0 640 ${VB_H}`} role="img" aria-label={`COCO 17-keypoint skeleton for the sequence ${seq.label}, drawn at frame ${t}, with time series of hip height, hip vertical velocity, torso angle and bounding box aspect ratio underneath and a cursor at the current frame.`}>
        <rect className="s-panel" x={0} y={0} width={640} height={250} rx={6} />
        {seq.sofa && (
          <g>
            <rect className="s-mute" x={seq.sofa.seat[0]} y={seq.sofa.seat[1]} width={seq.sofa.seat[2]} height={seq.sofa.seat[3]} rx={4} />
            <rect className="s-mute" x={seq.sofa.back[0]} y={seq.sofa.back[1]} width={seq.sofa.back[2]} height={seq.sofa.back[3]} rx={4} />
            <text className="t t-s" x={seq.sofa.seat[0] + 6} y={seq.sofa.seat[1] + 22}>sofa</text>
          </g>
        )}
        <line className="s-line" x1={0} y1={seq.floorY} x2={640} y2={seq.floorY} />
        <text className="t t-s" x={8} y={16}>image frame, floor line known from calibration</text>
        <text className="t t-s end" x={632} y={16}>{phaseAt(seq, t / seq.fps)}</text>
        {EDGES.map(([i, j]) => {
          const ok = rawFr.c[i] >= 0.3 && rawFr.c[j] >= 0.3
          return <line key={`${i}-${j}`} className={ok ? 's-line' : 's-line s-dash'} x1={fr.x[i]} y1={fr.y[i]} x2={fr.x[j]} y2={fr.y[j]} style={ok ? undefined : { opacity: 0.5 }} />
        })}
        {fr.x.map((x, k) => (rawFr.c[k] >= 0.3 ? <circle key={k} className="s-accf" cx={x} cy={fr.y[k]} r={3.2} /> : <circle key={k} className="s-pend" cx={x} cy={fr.y[k]} r={3.6} />))}
        {PLOTS.map((p, r) => {
          const y0 = PLOT_Y0 + r * (ROW_H + ROW_GAP)
          const cur = a.feat[p.key][t]
          return (
            <g key={p.key}>
              <rect className="s-panel" x={PLOT_X0} y={y0} width={PLOT_X1 - PLOT_X0} height={ROW_H} />
              {p.zero && <line className="s-grid" x1={PLOT_X0} x2={PLOT_X1} y1={yOf(0, p, y0)} y2={yOf(0, p, y0)} />}
              {p.thr !== undefined && <line className="s-heat s-dash" style={{ fill: 'none' }} x1={PLOT_X0} x2={PLOT_X1} y1={yOf(p.thr, p, y0)} y2={yOf(p.thr, p, y0)} />}
              {active !== 'none' && <path className="s-line" style={{ opacity: 0.35 }} d={path(rawA.feat[p.key], p, y0)} />}
              <path className="s-lineacc" d={path(a.feat[p.key], p, y0)} />
              <line className="s-line" x1={X(t)} x2={X(t)} y1={y0} y2={y0 + ROW_H} />
              <circle className="s-heatf" cx={X(t)} cy={yOf(cur, p, y0)} r={3.5} />
              <text className="t t-s" x={PLOT_X0 - 6} y={y0 + 11} style={{ textAnchor: 'end' }}>{p.hi}</text>
              <text className="t t-s" x={PLOT_X0 - 6} y={y0 + ROW_H} style={{ textAnchor: 'end' }}>{p.lo}</text>
              <text className="t t-s" x={PLOT_X0} y={y0 - 4}>{p.title}</text>
              <text className="t t-b end" x={PLOT_X1} y={y0 - 4}>{p.fmt(cur)}</text>
            </g>
          )
        })}
        <text className="t t-s" x={PLOT_X0} y={VB_H - 1}>0 s</text>
        <text className="t t-s end" x={PLOT_X1} y={VB_H - 1}>{(seq.frames.length - 1) / seq.fps} s</text>
      </svg>
      </div>
      <Readout ref={anim.readout} live />
    </Widget>
  )
}
