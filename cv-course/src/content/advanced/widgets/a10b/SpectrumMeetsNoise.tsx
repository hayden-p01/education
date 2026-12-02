import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { amplitude, cutoff, linearSchedule, shiftedTime } from './spectrum'

const W = 460
const H = 270
const L = 44
const R = 12
const T = 14
const B = 34
const X0 = 0
const X1 = 2.8
const Y0 = -4.4
const Y1 = 4.2
const gx = (lk: number) => L + ((lk - X0) / (X1 - X0)) * (W - L - R)
const gy = (ly: number) => T + ((Y1 - ly) / (Y1 - Y0)) * (H - T - B)
const SIZES = [64, 128, 256, 512]

/** Image power spectrum 1/k^2 against the flat noise floor, on log-log axes. */
export function SpectrumMeetsNoise() {
  const [t, setT] = useState(0.5)
  const [n, setN] = useState(64)
  const anim = useSweep({ from: 0.05, to: 0.95, steps: 9, value: t, setValue: setT })
  const { alpha, sigma } = linearSchedule(t)
  const kc = cutoff(n, alpha, sigma)
  const nyq = n / 2
  const kMax = Math.log10(nyq)
  const kcClamped = Math.min(Math.max(kc, 1), nyq)
  const sigPow = (k: number) => Math.log10((alpha * alpha * amplitude(n)) / (k * k))
  const noisePow = Math.log10(sigma * sigma)
  const ks = Array.from({ length: 41 }, (_, i) => (i / 40) * kMax)
  const line = ks.map((lk) => `${gx(lk)},${gy(sigPow(10 ** lk))}`).join(' ')
  const ticks = [1, 10, 100].filter((k) => k <= 1000)
  const t64 = shiftedTime(t, n, 64)
  return (
    <Widget title="Spectrum meets noise" id="spectrum-meets-noise">
      <Controls anim={anim} label="Noise sweep">
        <Slider label="noise level t" min={0.05} max={0.95} step={0.01} value={t} onChange={setT} />
        <Select label="Image side" value={n} options={SIZES.map((s) => ({ value: s, label: `${s} px` }))} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Log-log plot of signal power falling as one over k squared and a flat noise floor at t = ${t.toFixed(2)}. They cross at ${kc.toFixed(1)} cycles per image.`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto' }}>
        <rect className="s-panel" x={0} y={0} width={W} height={H} rx={6} />
        <rect className="s-okf" x={gx(0)} y={T} width={Math.max(0, gx(Math.log10(kcClamped)) - gx(0))} height={H - T - B} opacity={0.18} />
        <rect className="s-heatf" x={gx(Math.log10(kcClamped))} y={T} width={Math.max(0, gx(kMax) - gx(Math.log10(kcClamped)))} height={H - T - B} opacity={0.18} />
        {ticks.map((k) => (
          <g key={k}>
            <line className="s-grid" x1={gx(Math.log10(k))} y1={T} x2={gx(Math.log10(k))} y2={H - B} />
            <text className="t t-s mid" x={gx(Math.log10(k))} y={H - B + 14} textAnchor="middle">{k}</text>
          </g>
        ))}
        <text className="t t-s" x={W - 150} y={H - 6}>k, cycles per image</text>
        <text className="t t-s" x={6} y={T + 8}>power</text>
        <polyline className="s-lineacc" fill="none" points={line} strokeWidth={2.5} />
        <line className="s-lineheat" x1={gx(0)} y1={gy(noisePow)} x2={gx(kMax)} y2={gy(noisePow)} strokeWidth={2.5} />
        {kc > 1 && kc < nyq && <circle className="s-ok" cx={gx(Math.log10(kc))} cy={gy(noisePow)} r={5} />}
        <text className="t t-s t-acc" x={L + 6} y={gy(sigPow(1)) + 14}>signal</text>
        <text className="t t-s t-heat" x={gx(kMax) - 44} y={gy(noisePow) - 6}>noise</text>
      </svg>
      <Readout live>
        alpha = {alpha.toFixed(2)}, sigma = {sigma.toFixed(2)}   cutoff k_c = sqrt(A) alpha / sigma = {kc.toFixed(1)} cycles per image (Nyquist = {nyq})<br />
        {kc >= nyq ? 'every band is still above the noise' : kc <= 1 ? 'every band is below the noise' : `bands up to k = ${Math.floor(kc)} are recoverable, finer ones are drowned`}.
        {n !== 64 ? ` To destroy the same band as t = ${t.toFixed(2)} does at 64 px, use t = ${shiftedTime(t, 64, n).toFixed(2)} here.` : ` The same band at 256 px needs t = ${shiftedTime(t, 64, 256).toFixed(2)}.`}
        {n !== 64 ? ` (This image at t = ${t.toFixed(2)} equals t = ${t64.toFixed(2)} at 64 px.)` : ''}
      </Readout>
    </Widget>
  )
}
