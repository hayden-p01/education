import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { GrayPanel } from './Gray'
import {
  N, applyMask, componentOrder, dft2, idealMask, idft2, keepFirst, logSpectrum, magnitude, phaseMix, plate, priceTag, rmse, sinusoid,
  type MaskKind,
} from './fourier'
import './widgets.css'

type Mode = 'sin' | 'build' | 'filter' | 'phase'
const MODES: { value: Mode; label: string }[] = [
  { value: 'sin', label: 'One sinusoid' },
  { value: 'build', label: 'Build the image' },
  { value: 'filter', label: 'Filter the spectrum' },
  { value: 'phase', label: 'Phase versus magnitude' },
]
const KINDS: { value: MaskKind; label: string }[] = [
  { value: 'low', label: 'low-pass (keep r or less)' },
  { value: 'high', label: 'high-pass (keep above r)' },
  { value: 'band', label: 'band-pass (keep r plus or minus 2)' },
]
const ORDERS: { value: 'freq' | 'mag'; label: string }[] = [
  { value: 'mag', label: 'largest magnitude first' },
  { value: 'freq', label: 'lowest frequency first' },
]
const CELL = 7
const PW = N * CELL
const W = 2 * PW + 24
const clamp01 = (a: ArrayLike<number>) => Float64Array.from(a as ArrayLike<number>, (v) => Math.max(0, Math.min(1, v)))

export function FrequencyPlayground() {
  const [mode, setMode] = useState<Mode>('sin')
  const [kx, setKx] = useState(3)
  const [ky, setKy] = useState(2)
  const [phase, setPhase] = useState(0)
  const [amp, setAmp] = useState(1)
  const [order, setOrder] = useState<'freq' | 'mag'>('mag')
  const [K, setK] = useState(10)
  const [kind, setKind] = useState<MaskKind>('low')
  const [r, setR] = useState(6)
  const [t, setT] = useState(0)
  const aSin = useSweep({ from: -8, to: 8, steps: 16, value: kx, setValue: (v) => setKx(Math.round(v)) })
  const aBuild = useSweep({ from: 0, to: 80, steps: 40, value: K, setValue: (v) => setK(Math.round(v)) })
  const aFilter = useSweep({ from: 1, to: 16, steps: 15, value: r, setValue: (v) => setR(Math.round(v)) })
  const aPhase = useSweep({ from: 0, to: 1, steps: 10, value: t, setValue: setT })
  const anim = { sin: aSin, build: aBuild, filter: aFilter, phase: aPhase }[mode]

  const base = useMemo(() => {
    const A = priceTag()
    const B = plate()
    const FA = dft2(A)
    const FB = dft2(B)
    const mag = Array.from(magnitude(FA))
    const ref = Math.max(...mag.filter((_, i) => i !== 0))
    return { A, B, FA, FB, ref, ordMag: componentOrder(FA, 'mag'), ordFreq: componentOrder(FA, 'freq'), energy: mag.reduce((s, v) => s + v * v, 0) }
  }, [])

  const view = useMemo(() => {
    if (mode === 'sin') {
      const g = sinusoid(kx, ky, (phase * Math.PI) / 180, amp)
      const img = g.map((v) => 0.5 + 0.5 * v)
      return { img, spec: logSpectrum(dft2(g), (N * N) / 2), info: '' }
    }
    if (mode === 'build') {
      const mask = keepFirst(order === 'mag' ? base.ordMag : base.ordFreq, K)
      const sp = applyMask(base.FA, mask)
      const img = idft2(sp)
      const kept = magnitude(sp).reduce((s, v) => s + v * v, 0) / base.energy
      return { img: clamp01(img), spec: logSpectrum(sp, base.ref), info: `${Math.round(100 * kept)}|${rmse(img, base.A).toFixed(3)}` }
    }
    if (mode === 'filter') {
      const mask = idealMask(kind, r)
      const sp = applyMask(base.FA, mask)
      const out = idft2(sp)
      const off = kind === 'low' ? 0 : 0.5
      const kept = magnitude(sp).reduce((s, v) => s + v * v, 0) / base.energy
      return { img: clamp01(out.map((v) => v + off)), spec: logSpectrum(sp, base.ref), info: `${Math.round(100 * kept)}|0` }
    }
    const sp = phaseMix(base.FA, base.FB, t)
    return { img: clamp01(idft2(sp)), spec: logSpectrum(sp, base.ref), info: '' }
  }, [mode, kx, ky, phase, amp, order, K, kind, r, t, base])

  const [kept, err] = view.info.split('|')
  const fx = kx / N
  const fy = ky / N
  const f = Math.hypot(fx, fy)

  return (
    <Widget title="Frequency playground" id="frequency-playground">
      <div className="fpl">
        <Controls anim={anim} label="Frequency playground controls">
          <Select label="Mode" value={mode} options={MODES} onChange={setMode} />
          {mode === 'sin' && (
            <>
              <Slider label="kx" min={-8} max={8} step={1} value={kx} onChange={setKx} unit="cyc/image" />
              <Slider label="ky" min={-8} max={8} step={1} value={ky} onChange={setKy} unit="cyc/image" />
              <Slider label="amplitude" min={0.1} max={1} step={0.1} value={amp} onChange={setAmp} />
              <Slider label="phase" min={0} max={360} step={15} value={phase} onChange={setPhase} unit="deg" />
            </>
          )}
          {mode === 'build' && (
            <>
              <Select label="Add components" value={order} options={ORDERS} onChange={setOrder} />
              <Slider label="pairs added" min={0} max={80} step={1} value={K} onChange={setK} />
            </>
          )}
          {mode === 'filter' && (
            <>
              <Select label="Mask" value={kind} options={KINDS} onChange={setKind} />
              <Slider label="radius r" min={1} max={16} step={1} value={r} onChange={setR} unit="cyc/image" />
            </>
          )}
          {mode === 'phase' && <Slider label="phase blend" min={0} max={1} step={0.1} value={t} onChange={setT} />}
        </Controls>
        <svg viewBox={`0 0 ${W} ${PW + 26}`} role="img" aria-label="An image on the left and its centered log magnitude spectrum on the right">
          <text className="fpl-t" x={0} y={11}>image</text>
          <GrayPanel values={view.img} x={0} y={18} cell={CELL} />
          <text className="fpl-t" x={PW + 24} y={11}>spectrum (center = 0)</text>
          <GrayPanel values={view.spec} x={PW + 24} y={18} cell={CELL} tone="spec" />
          <line className="fpl-axis" x1={PW + 24 + PW / 2} x2={PW + 24 + PW / 2} y1={18 + PW / 2 - 4} y2={18 + PW / 2 + 4} />
          <line className="fpl-axis" x1={PW + 24 + PW / 2 - 4} x2={PW + 24 + PW / 2 + 4} y1={18 + PW / 2} y2={18 + PW / 2} />
        </svg>
        <Readout live>
          {mode === 'sin' && (
            <>
              (kx, ky) = ({kx}, {ky}) cycles per image = ({fx.toFixed(3)}, {fy.toFixed(3)}) cycles per pixel
              <br />
              {f === 0 ? 'zero frequency: a flat gray image' : `stripe period = ${(1 / f).toFixed(1)} px, stripes run ${Math.abs(kx) === 0 ? 'horizontally' : Math.abs(ky) === 0 ? 'vertically' : 'diagonally'}`}
              <br />
              amplitude {amp.toFixed(1)}, phase {phase} deg: the two bright spots in the spectrum sit at (kx, ky) and (-kx, -ky)
            </>
          )}
          {mode === 'build' && (
            <>
              DC plus {K} conjugate pairs = {1 + 2 * K} of {N * N} coefficients kept
              <br />
              energy kept {kept} percent, RMSE against the original {err} (gray levels 0 to 1)
            </>
          )}
          {mode === 'filter' && (
            <>
              {kind} mask, r = {r} cycles per image = {(r / N).toFixed(3)} cycles per pixel
              <br />
              energy kept {kept} percent
              {kind !== 'low' ? '; gray 0.5 means zero (the average is removed)' : ''}
            </>
          )}
          {mode === 'phase' && (
            <>
              magnitude spectrum of the price tag, phase blended {Math.round(t * 100)} percent toward the plate
              <br />
              {t === 0 ? 'unchanged price tag' : t >= 1 ? 'the plate appears, drawn with the price tag magnitudes' : 'a mix of both layouts'}
            </>
          )}
        </Readout>
      </div>
    </Widget>
  )
}
