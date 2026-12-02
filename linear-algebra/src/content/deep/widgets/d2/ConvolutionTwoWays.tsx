import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { FILTERS, SIGNALS, cAbs, cMul, circulant, dft, filterAt, filterStats, matVec, signalById, type FilterId, type SignalId } from './d2Math'

const XS = (j: number) => 296 + 22 * j
const cell = 15
const MX = 16
const MY = 14

/** Convolution as a circulant matrix times a signal (space) and as one multiplication per frequency. */
export function ConvolutionTwoWays() {
  const [sig, setSig] = useState<SignalId>('scan')
  const [filt, setFilt] = useState<FilterId>('blur')
  const [t, setT] = useState(0.6)
  const anim = useSweep({ from: 0, to: 1, steps: 20, value: t, setValue: (v) => setT(Math.round(v * 100) / 100), intervalMs: 300 })

  const x = useMemo(() => signalById(sig), [sig])
  const h = useMemo(() => filterAt(filt, t), [filt, t])
  const C = useMemo(() => circulant(h), [h])
  const y = useMemo(() => matVec(C, x), [C, x])
  const Xh = useMemo(() => dft(x), [x])
  const Hh = useMemo(() => dft(h), [h])
  const Yh = useMemo(() => Hh.map((hk, k) => cMul(hk, Xh[k])), [Hh, Xh])
  const stats = filterStats(Hh)
  const Yd = useMemo(() => dft(y), [y])
  const gap = Math.max(...Yh.map((v, k) => Math.hypot(v[0] - Yd[k][0], v[1] - Yd[k][1])))

  const vmax = Math.max(...x, ...y.map(Math.abs), 1e-9)
  const fill = (v: number, m = 1) => ({ className: v >= 0 ? 'd2-cell-pos' : 'd2-cell-neg', fillOpacity: Math.min(1, Math.abs(v) / m) })
  const BASE = 92
  const SC = 56 / vmax
  const magMax = Math.max(...Xh.map(cAbs), ...Yh.map(cAbs), 1e-9)
  const FY = 330
  const mulMax = Math.max(1, ...Hh.map(cAbs))
  const gx = (k: number) => 40 + 52 * k

  return (
    <Widget title="Convolution two ways: matrix in space, one number per frequency" id="d2-convolution" ref={anim.ref}>
      <Controls anim={anim} label="Strengthen the filter">
        <Select<FilterId> label="Filter" value={filt} options={FILTERS.map((f) => ({ value: f.id, label: f.label }))} onChange={setFilt} />
        <Select<SignalId> label="Signal" value={sig} options={SIGNALS.map((s) => ({ value: s.id, label: s.label }))} onChange={setSig} />
        <Slider label="Filter strength t" min={0} max={1} step={0.05} value={t} onChange={setT} />
      </Controls>
      <svg
        className="d2-svg"
        viewBox="0 0 480 400"
        role="img"
        aria-label={`Space: circulant matrix times signal gives output y. Frequency: spectrum of x times spectrum of the filter gives spectrum of y. Smallest filter value ${fmt(stats.minAbs, 3)}${stats.singular ? ', so the matrix is singular' : ''}.`}
      >
        {C.map((row, j) =>
          row.map((v, k) => (
            <rect key={`${j}-${k}`} x={MX + cell * k} y={MY + cell * j} width={cell - 1} height={cell - 1} {...fill(v, 1)} />
          )),
        )}
        {x.map((v, j) => (
          <rect key={`x${j}`} x={150} y={MY + cell * j} width={cell - 1} height={cell - 1} {...fill(v, vmax)} />
        ))}
        {y.map((v, j) => (
          <rect key={`y${j}`} x={190} y={MY + cell * j} width={cell - 1} height={cell - 1} {...fill(v, vmax)} />
        ))}
        <text className="d2-lab" x={142} y={MY + 4 * cell + 5} textAnchor="end">×</text>
        <text className="d2-lab" x={182} y={MY + 4 * cell + 5} textAnchor="end">=</text>
        <text className="d2-tick" x={MX + 4 * cell} y={MY + 8 * cell + 16} textAnchor="middle">C</text>
        <text className="d2-tick" x={158} y={MY + 8 * cell + 16} textAnchor="middle">x</text>
        <text className="d2-tick" x={198} y={MY + 8 * cell + 16} textAnchor="middle">y</text>
        <line className="d2-axis" x1={290} y1={BASE} x2={472} y2={BASE} />
        {x.map((v, j) => (
          <g key={j}>
            <circle className="d2-dot-ghost" cx={XS(j)} cy={BASE - v * SC} r={5} />
            <line className="d2-stem" x1={XS(j)} y1={BASE} x2={XS(j)} y2={BASE - y[j] * SC} />
            <circle className="d2-dot" cx={XS(j)} cy={BASE - y[j] * SC} r={3.5} />
          </g>
        ))}
        <line className="d2-sep" x1={14} y1={160} x2={466} y2={160} />

        {Hh.map((c, k) => (
          <g key={`m${k}`}>
            <rect className="d2-bar-heat" x={gx(k) - 8} y={196 - (cAbs(c) / mulMax) * 28} width={16} height={(cAbs(c) / mulMax) * 28 + 0.01} />
          </g>
        ))}
        <line className="d2-axis" x1={20} y1={196} x2={466} y2={196} />
        <text className="d2-lab d2-lab-heat" x={20} y={214} textAnchor="start">filter multipliers, one per frequency k</text>
        {Xh.map((c, k) => (
          <g key={`s${k}`}>
            <rect className="d2-bar-ghost" x={gx(k) - 15} y={FY - (cAbs(c) / magMax) * 90} width={14} height={(cAbs(c) / magMax) * 90 + 0.01} />
            <rect className="d2-bar" x={gx(k) + 1} y={FY - (cAbs(Yh[k]) / magMax) * 90} width={14} height={(cAbs(Yh[k]) / magMax) * 90 + 0.01} />
            <text className="d2-tick" x={gx(k)} y={FY + 18} textAnchor="middle">{k}</text>
          </g>
        ))}
        <line className="d2-axis" x1={20} y1={FY} x2={466} y2={FY} />
        <text className="d2-tick" x={12} y={FY + 18} textAnchor="start">k</text>
        <text className="d2-lab" x={20} y={234} textAnchor="start">hollow: signal spectrum, cyan: output</text>
      </svg>
      <Readout live>
        <div className="d2-pre">
          {`t = ${fmt(t, 2)}: filter weights h = [${h.map((v) => fmt(v, 2)).join(' ')}]\n`}
          {`space: y = C x      frequency: spectrum(y) = spectrum(h) times spectrum(x) (gap ${gap < 1e-9 ? '< 1e-9' : gap.toExponential(1)})\n`}
          {`filter multipliers |.| from ${fmt(stats.minAbs, 3)} to ${fmt(stats.maxAbs, 2)}, det C = ${fmt(stats.det, 4)}\n`}
          {stats.singular ? 'a filter value is exactly 0: C is singular, no deblurring exists' : `condition number max/min = ${fmt(stats.cond, 1)}`}
        </div>
      </Readout>
      <p className="d2-note">
        Top left: the circulant matrix C of the filter (cyan positive, magenta negative), the signal x and the output y. Top right: x (hollow) and y (filled) as samples. Middle bars: the filter's spectrum, one multiplier for each frequency k. Bottom: the signal's spectrum (hollow) and the output spectrum, which is just the signal's spectrum times the middle bars. Press Play to strengthen the filter and watch a bar fall to zero.
      </p>
    </Widget>
  )
}
