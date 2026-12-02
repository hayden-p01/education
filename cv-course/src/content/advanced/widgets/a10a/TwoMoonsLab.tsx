import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep, useUid } from '../../../../components'
import { classProb, crossingsPer100, eulerFlow, freshNoise, independentPairs, logSnr, makeMoons, onMoonFraction, reflowedPairs, sample, sampleMixture, schedule, scoreAndMean, tweedie, type Pt, type ScheduleKind } from './moons'

type Mode = 'noising' | 'score' | 'sampler' | 'flow' | 'guidance'

const MODES: { value: Mode; label: string }[] = [
  { value: 'noising', label: '1. Forward noising' },
  { value: 'score', label: '2. Score field and Tweedie' },
  { value: 'sampler', label: '3. SDE versus ODE sampling' },
  { value: 'flow', label: '4. Flow matching paths' },
  { value: 'guidance', label: '5. Guidance weight' },
]
const SCHEDULES: { value: ScheduleKind; label: string }[] = [
  { value: 'linear', label: 'linear: alpha = 1 - t, sigma = t' },
  { value: 'cosine', label: 'cosine: alpha = cos, sigma = sin' },
  { value: 've', label: 'variance exploding: alpha = 1' },
]

const W = 460
const PH = 300
const SC = 68
const px = (x: number, cx = W / 2) => cx + x * SC
const py = (y: number, cy = PH / 2) => cy - y * SC
const inside = (a: number, b: number, h: number) => a > 2 && a < W - 2 && b > 2 && b < h - 2
const fmt = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : 'inf')

const MIX = makeMoons()
const DATA = sampleMixture(MIX, 400, 1)
const EPS = freshNoise(400, 2)

/** One 2D two-moons toy, five modes. Precomputed samples, closed-form score of a Gaussian-mixture approximation of the moons. */
export function TwoMoonsLab() {
  const uid = useUid()
  const [mode, setMode] = useState<Mode>('noising')
  const [p, setP] = useState(0.5)
  const [sched, setSched] = useState<ScheduleKind>('linear')
  const [qx, setQx] = useState(0.6)
  const [qy, setQy] = useState(1.0)
  const [sde, setSde] = useState(false)
  const [nSteps, setNSteps] = useState(12)
  const [coupling, setCoupling] = useState<'independent' | 'reflowed'>('independent')
  const anim = useSweep({ from: 0, to: 1, steps: 10, value: p, setValue: setP })

  // Mode 3
  const frames = useMemo(() => (mode === 'sampler' ? sample(MIX, { n: 400, steps: nSteps, sde, seed: 7 }) : null), [mode, nSteps, sde])
  // Mode 4
  const pairs = useMemo(() => {
    if (mode !== 'flow') return null
    const ind = independentPairs(MIX, 400, 5)
    const rf = reflowedPairs(MIX, ind)
    return { ind, rf, cInd: crossingsPer100(ind), cRf: crossingsPer100(rf) }
  }, [mode])
  const nEuler = 1 + Math.round(15 * p)
  const eul = useMemo(() => {
    if (!pairs) return null
    return eulerFlow(coupling === 'independent' ? pairs.ind : pairs.rf, EPS.slice(0, 200), nEuler)
  }, [pairs, coupling, nEuler])
  // Mode 5
  const w = 8 * p
  const guided = useMemo(() => (mode === 'guidance' ? sample(MIX, { n: 300, steps: 24, sde: false, seed: 3, w, cond: 1 }).at(-1)! : null), [mode, w])

  const marker = `${uid}m`
  const t = 0.02 + 0.96 * p
  const { alpha, sigma } = schedule(sched, t)

  let svgBody: React.ReactNode = null
  let height = PH
  let info: React.ReactNode = null
  let sliderLabel = 't'
  let sliderFmt: (v: number) => string = (v) => (0.02 + 0.96 * v).toFixed(2)
  let aria = ''

  const ghost = DATA.map((d, i) => (inside(px(d[0]), py(d[1]), PH) ? <circle key={`g${i}`} className="s-mute" cx={px(d[0])} cy={py(d[1])} r={1.6} /> : null))

  if (mode === 'noising') {
    height = PH + 120
    const pts = DATA.map((d, i) => [alpha * d[0] + sigma * EPS[i][0], alpha * d[1] + sigma * EPS[i][1]] as Pt)
    const curve = Array.from({ length: 49 }, (_, i) => {
      const tt = 0.02 + (0.96 * i) / 48
      const s = schedule(sched, tt)
      return { tt, ls: logSnr(s.alpha, s.sigma) }
    })
    const lo = Math.min(...curve.map((c) => c.ls))
    const hi = Math.max(...curve.map((c) => c.ls))
    const cx = (tt: number) => 40 + ((tt - 0.02) / 0.96) * (W - 60)
    const cy = (ls: number) => PH + 100 - ((ls - lo) / (hi - lo)) * 70
    const here = logSnr(alpha, sigma)
    svgBody = (
      <>
        <rect className="s-panel" x={0} y={0} width={W} height={PH} rx={6} />
        {ghost}
        {pts.map((q, i) => (inside(px(q[0]), py(q[1]), PH) ? <circle key={i} className="s-acc" cx={px(q[0])} cy={py(q[1])} r={2.4} /> : null))}
        <text className="t t-s" x={10} y={PH - 10}>t = {fmt(t)}</text>
        <rect className="s-panel" x={0} y={PH + 10} width={W} height={100} rx={6} />
        <polyline className="s-lineacc" fill="none" points={curve.map((c) => `${cx(c.tt)},${cy(c.ls)}`).join(' ')} />
        <circle className="s-heat" cx={cx(t)} cy={cy(here)} r={5} />
        <text className="t t-s" x={10} y={PH + 26}>log10 SNR</text>
        <text className="t t-s" x={W - 40} y={PH + 106}>t</text>
      </>
    )
    info = (
      <>
        schedule: {sched}<br />
        t = {fmt(t)}   alpha_t = {fmt(alpha, 3)}   sigma_t = {fmt(sigma, 3)}<br />
        SNR = alpha^2 / sigma^2 = {fmt((alpha * alpha) / (sigma * sigma), 3)}   (log10 = {fmt(logSnr(alpha, sigma))})
      </>
    )
    aria = `Noised two-moons points at t = ${fmt(t)}, with the log SNR curve for the ${sched} schedule below`
  } else if (mode === 'score') {
    const sch = schedule(sched, t)
    const probe: Pt = [qx, qy]
    const { score, mean } = scoreAndMean(MIX, sch.alpha, sch.sigma, probe)
    const x0 = tweedie(sch.alpha, sch.sigma, probe, score)
    const arrows: React.ReactNode[] = []
    for (let i = -7; i <= 7; i++)
      for (let j = -4; j <= 4; j++) {
        const g: Pt = [i * 0.42, j * 0.42]
        const s = scoreAndMean(MIX, sch.alpha, sch.sigma, g).score
        const mag = Math.hypot(s[0], s[1]) * sch.sigma
        if (mag < 1e-6) continue
        const len = 0.3 * Math.min(1, mag)
        const ux = s[0] / Math.hypot(s[0], s[1])
        const uy = s[1] / Math.hypot(s[0], s[1])
        arrows.push(<line key={`a${i},${j}`} className="s-line" x1={px(g[0])} y1={py(g[1])} x2={px(g[0] + len * ux)} y2={py(g[1] + len * uy)} markerEnd={`url(#${marker})`} />)
      }
    const sl = Math.hypot(score[0], score[1])
    const sf = Math.min(1, 1.2 / Math.max(sl, 1e-9))
    svgBody = (
      <>
        <defs>
          <marker id={marker} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={5} markerHeight={5} orient="auto">
            <path className="ah" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <rect className="s-panel" x={0} y={0} width={W} height={PH} rx={6} />
        {ghost}
        {arrows}
        <line className="s-lineacc" x1={px(qx)} y1={py(qy)} x2={px(qx + score[0] * sf * 0.25)} y2={py(qy + score[1] * sf * 0.25)} />
        <line className="s-dash" x1={px(qx)} y1={py(qy)} x2={px(x0[0])} y2={py(x0[1])} />
        <circle className="s-ok" cx={px(x0[0])} cy={py(x0[1])} r={6} />
        <circle className="s-heat" cx={px(qx)} cy={py(qy)} r={5} />
        <text className="t t-s" x={10} y={PH - 10}>t = {fmt(t)}   sigma_t = {fmt(sch.sigma)}</text>
      </>
    )
    info = (
      <>
        probe x_t = ({fmt(qx)}, {fmt(qy)})   score = ({fmt(score[0])}, {fmt(score[1])})<br />
        Tweedie: (x_t + sigma^2 score) / alpha = ({fmt(x0[0])}, {fmt(x0[1])})   Bayes mean = ({fmt(mean[0])}, {fmt(mean[1])})<br />
        eps_hat = -sigma score = ({fmt(-sch.sigma * score[0])}, {fmt(-sch.sigma * score[1])})
      </>
    )
    aria = `Score field of the noised two moons at noise level t = ${fmt(t)}, with the probe point and its one-step denoised estimate`
  } else if (mode === 'sampler' && frames) {
    sliderLabel = 'progress'
    sliderFmt = (v) => `step ${Math.round(v * nSteps)} of ${nSteps}`
    const f = Math.round(p * nSteps)
    const cur = frames[f]
    const fin = frames[frames.length - 1]
    svgBody = (
      <>
        <rect className="s-panel" x={0} y={0} width={W} height={PH} rx={6} />
        {ghost}
        {Array.from({ length: 10 }, (_, k) => (
          <polyline key={`pl${k}`} className="s-lineacc" fill="none" points={frames.slice(0, f + 1).map((fr) => `${Math.max(0, Math.min(W, px(fr[k * 7][0])))},${Math.max(0, Math.min(PH, py(fr[k * 7][1])))}`).join(' ')} />
        ))}
        {cur.map((q, i) => (inside(px(q[0]), py(q[1]), PH) ? <circle key={i} className="s-heat" cx={px(q[0])} cy={py(q[1])} r={2.4} /> : null))}
        <text className="t t-s" x={10} y={PH - 10}>{sde ? 'SDE' : 'ODE'}, {nSteps} steps, frame {f}</text>
      </>
    )
    info = (
      <>
        sampler: {sde ? 'reverse SDE (fresh noise each step)' : 'probability-flow ODE (deterministic)'}   network evaluations = {nSteps}<br />
        shown: step {f} of {nSteps}   final points within 0.3 of the moons: {fmt(100 * onMoonFraction(MIX, fin), 0)}%
      </>
    )
    aria = `${sde ? 'SDE' : 'ODE'} sampling paths of ten points and 400 current points at step ${f} of ${nSteps}`
  } else if (mode === 'flow' && pairs && eul) {
    sliderLabel = 'Euler steps'
    sliderFmt = (v) => String(1 + Math.round(15 * v))
    const pr = coupling === 'independent' ? pairs.ind : pairs.rf
    const H1 = 230
    const S2 = 50
    const fx = (x: number) => W / 2 + x * S2
    const fy = (y: number, o: number) => o + H1 / 2 - y * S2
    height = 2 * H1 + 20
    const off = H1 + 20
    const cInd = coupling === 'independent' ? pairs.cInd : pairs.cRf
    svgBody = (
      <>
        <rect className="s-panel" x={0} y={0} width={W} height={H1} rx={6} />
        {pr.slice(0, 40).map((q, i) => (
          <line key={`s${i}`} className="s-line" x1={fx(q.x0[0])} y1={fy(q.x0[1], 0)} x2={fx(q.eps[0])} y2={fy(q.eps[1], 0)} />
        ))}
        {pr.slice(0, 40).map((q, i) => (
          <g key={`e${i}`}>
            <circle className="s-acc" cx={fx(q.x0[0])} cy={fy(q.x0[1], 0)} r={2.6} />
            <circle className="s-heat" cx={fx(q.eps[0])} cy={fy(q.eps[1], 0)} r={2.6} />
          </g>
        ))}
        <text className="t t-s" x={10} y={H1 - 10}>40 pairs: data (cyan) to noise (magenta)</text>
        <rect className="s-panel" x={0} y={off} width={W} height={H1} rx={6} />
        {DATA.slice(0, 300).map((d, i) => (
          <circle key={`d${i}`} className="s-mute" cx={fx(d[0])} cy={fy(d[1], off)} r={1.5} />
        ))}
        {eul.map((q, i) => (inside(fx(q[0]), fy(q[1], off) - off, H1) ? <circle key={`o${i}`} className="s-ok" cx={fx(q[0])} cy={fy(q[1], off)} r={2.4} /> : null))}
        <text className="t t-s" x={10} y={off + H1 - 10}>Euler outputs, {nEuler} step{nEuler > 1 ? 's' : ''}</text>
      </>
    )
    info = (
      <>
        coupling: {coupling}   crossing pairs per 100 segments = {fmt(cInd, 0)}<br />
        {nEuler} Euler step{nEuler > 1 ? 's' : ''}: outputs within 0.35 of the moons = {fmt(100 * onMoonFraction(MIX, eul, 0.35), 0)}%
      </>
    )
    aria = `Straight flow-matching paths for ${coupling} coupling above, and Euler samples with ${nEuler} steps below`
  } else if (mode === 'guidance' && guided) {
    sliderLabel = 'w'
    sliderFmt = (v) => (8 * v).toFixed(1)
    const frac = guided.filter((q) => classProb(MIX, q) > 0.5).length / guided.length
    const mx = guided.reduce((s, q) => s + q[0], 0) / guided.length
    const my = guided.reduce((s, q) => s + q[1], 0) / guided.length
    const spread = Math.sqrt(guided.reduce((s, q) => s + (q[0] - mx) ** 2 + (q[1] - my) ** 2, 0) / guided.length)
    svgBody = (
      <>
        <rect className="s-panel" x={0} y={0} width={W} height={PH} rx={6} />
        {ghost}
        {guided.map((q, i) => (inside(px(q[0]), py(q[1]), PH) ? <circle key={i} className={classProb(MIX, q) > 0.5 ? 's-ok' : 's-heat'} cx={px(q[0])} cy={py(q[1])} r={2.6} /> : null))}
        <text className="t t-s" x={10} y={PH - 10}>w = {fmt(w, 1)}</text>
      </>
    )
    info = (
      <>
        guidance w = {fmt(w, 1)} (w = 1 is plain conditional)   network evaluations = 2 x 24 = 48<br />
        samples in the requested class (upper moon): {fmt(100 * frac, 0)}%   spread = {fmt(spread, 2)}
      </>
    )
    aria = `300 samples conditioned on the upper moon with guidance weight ${fmt(w, 1)}; lime points are in the requested class`
  }

  return (
    <Widget title="Two-moons lab" id="two-moons-lab">
      <Controls anim={anim} label="Two-moons lab controls">
        <Select label="Mode" value={mode} options={MODES} onChange={setMode} />
        {(mode === 'noising' || mode === 'score') && <Select label="Schedule" value={sched} options={SCHEDULES} onChange={setSched} />}
        <Slider label={sliderLabel} min={0} max={1} step={0.01} value={p} onChange={setP} format={sliderFmt} />
        {mode === 'score' && (
          <>
            <Slider label="probe x" min={-1.6} max={1.6} step={0.05} value={qx} onChange={setQx} />
            <Slider label="probe y" min={-1.2} max={1.4} step={0.05} value={qy} onChange={setQy} />
          </>
        )}
        {mode === 'sampler' && (
          <>
            <Toggle label="stochastic (SDE)" checked={sde} onChange={setSde} />
            <Slider label="steps" min={3} max={40} step={1} value={nSteps} onChange={setNSteps} />
          </>
        )}
        {mode === 'flow' && <Select label="Coupling" value={coupling} options={[{ value: 'independent', label: 'independent pairs' }, { value: 'reflowed', label: 'reflowed pairs' }]} onChange={setCoupling} />}
      </Controls>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto' }}>
        {svgBody}
      </svg>
      <Readout live>{info}</Readout>
    </Widget>
  )
}
