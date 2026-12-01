import { useEffect, useMemo, useState } from 'react'
import { Controls, Fig, Readout, Select, Slider, Toggle, useAnimation } from '../../../components'
import { T_STEPS, alphaBar, buildTraj, snr, type DatasetKind } from './m10denoise'

const SZ = 360
const SC = 78
const px = (v: number) => Math.max(6, Math.min(SZ - 6, SZ / 2 + v * SC))
const py = (v: number) => Math.max(6, Math.min(SZ - 6, SZ / 2 - v * SC))

const fmt = (x: number) => (Number.isFinite(x) ? (x >= 100 ? x.toFixed(0) : x >= 1 ? x.toFixed(2) : x.toFixed(3)) : '∞')

/** Denoising stepper: forward noising and exact-score DDIM sampling on a 2D toy distribution. */
export default function M10Denoise() {
  const [reverse, setReverse] = useState(true)
  const [kind, setKind] = useState<DatasetKind>('ring')
  const traj = useMemo(() => buildTraj(kind), [kind])
  const ab = useMemo(() => alphaBar(T_STEPS), [])

  // Frame k runs 0..T. Forward: time t = k. Reverse: time t = T - k.
  const timeOf = (k: number) => (reverse ? T_STEPS - k : k)
  const anim = useAnimation({
    steps: T_STEPS,
    intervalMs: 160,
    autoplay: false,
    hold: 6,
    initial: 0,
    onFrame: (k) => {
      const t = timeOf(k)
      const a = ab[t]
      const s = snr(a)
      return (
        `mode ${reverse ? 'reverse (DDIM, exact score)' : 'forward (add noise)'}<br>` +
        `t = ${t} / ${T_STEPS}    ᾱ_t = ${a.toFixed(4)}    SNR = ᾱ/(1-ᾱ) = ${fmt(s)}<br>` +
        `√ᾱ_t = ${Math.sqrt(a).toFixed(3)} (signal)    √(1-ᾱ_t) = ${Math.sqrt(1 - a).toFixed(3)} (noise)`
      )
    },
  })
  const { refresh, redraw } = anim
  useEffect(() => refresh(), [reverse, kind, refresh])
  useEffect(() => redraw(), [reverse, redraw])

  const k = anim.t
  const t = timeOf(k)
  const pts = reverse ? traj.reverse[t] : traj.forward[t]
  const ghost = traj.forward[0]

  return (
    <Fig
      ref={anim.ref}
      caption={
        <>
          Faint dots are the clean data. Bright dots are the 300 samples at time t. Forward: x_t = √ᾱ_t x₀ + √(1 − ᾱ_t) ε with a fixed ε per point. Reverse: deterministic DDIM steps driven by the exact score of the noised mixture, which stands in for the learned ε_θ. A trained network would only approximate this score.
        </>
      }
      controls={
        <Controls anim={anim} label="Denoising controls" showBack speeds={[1, 2, 4]}>
          <Toggle label="Reverse sampling (off = forward noising)" checked={reverse} onChange={setReverse} />
          <Select label="Data" value={kind} options={[{ value: 'ring', label: '8 Gaussians' }, { value: 'moons', label: 'Two moons' }]} onChange={setKind} />
          <Slider label="Step" min={0} max={T_STEPS} step={1} value={k} onChange={(v) => anim.goto(v)} format={(v) => `t = ${timeOf(v)}`} />
        </Controls>
      }
      readout={<Readout ref={anim.readout} live />}
    >
      <svg viewBox={`0 0 ${SZ} ${SZ}`} role="img" aria-label={`Scatter of 300 points at diffusion time t = ${t} of ${T_STEPS}, ${reverse ? 'denoising toward the data' : 'noising away from the data'}`} style={{ maxWidth: 420, width: '100%', margin: '0 auto', display: 'block' }}>
        <rect className="s-panel" x={0} y={0} width={SZ} height={SZ} rx={6} />
        <line className="s-grid" x1={SZ / 2} y1={0} x2={SZ / 2} y2={SZ} />
        <line className="s-grid" x1={0} y1={SZ / 2} x2={SZ} y2={SZ / 2} />
        {ghost.map((p, i) => (
          <circle key={`g${i}`} className="s-mute" cx={px(p[0])} cy={py(p[1])} r={1.8} />
        ))}
        {pts.map((p, i) => (
          <circle key={i} className={reverse ? 's-heat' : 's-acc'} cx={px(p[0])} cy={py(p[1])} r={2.6} />
        ))}
        <text className="t t-s" x={10} y={SZ - 10}>
          t = {t}
        </text>
      </svg>
    </Fig>
  )
}
