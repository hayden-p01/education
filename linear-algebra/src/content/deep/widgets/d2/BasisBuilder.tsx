import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { GROUPS, SIGNALS, basisVector, cAbs, dft, errorNorm, partialSum, signalById, type SignalId } from './d2Math'

const W = 480
const XS = (j: number) => 40 + 56 * j
const BASE_A = 128
const SCALE_A = 10

type View = 'pointer' | 'samples'
const sub = (k: number) => String(k).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)])
const cplx = (re: number, im: number) => `${fmt(re, 2)} ${im < 0 ? '-' : '+'} ${fmt(Math.abs(im), 2)}i`

/** Add the Fourier basis vectors to a signal one frequency pair at a time and watch the sum rebuild it. */
export function BasisBuilder() {
  const [sig, setSig] = useState<SignalId>('scan')
  const [view, setView] = useState<View>('pointer')
  const [step, setStep] = useState(0)
  const last = GROUPS.length
  const anim = useSweep({ from: 0, to: last, steps: last, value: step, setValue: (v) => setStep(Math.round(v)), intervalMs: 1100 })
  const f = Math.min(Math.round(step), last)

  const x = useMemo(() => signalById(sig), [sig])
  const X = useMemo(() => dft(x), [x])
  const part = useMemo(() => partialSum(X, f), [X, f])
  const err = errorNorm(part, x)
  const newest = f > 0 ? GROUPS[f - 1] : []
  const k = f > 0 ? GROUPS[f - 1][0] : 0
  const w = useMemo(() => basisVector(k), [k])
  const kept = GROUPS.slice(0, f).flat()

  const yA = (v: number) => BASE_A - v * SCALE_A
  const cx = 240
  const cy = 258
  const R = 62
  const pt = (j: number): [number, number] => [cx + R * w[j][0], cy - R * w[j][1]]
  const path = w.map((_, j) => pt(j).join(',')).join(' ')
  const BASE_B = 258
  const SCALE_B = 50

  return (
    <Widget title="Basis builder: rebuild a signal from Fourier vectors" id="d2-basis-builder" ref={anim.ref}>
      <Controls anim={anim} label="Add frequencies">
        <Select<SignalId> label="Signal" value={sig} options={SIGNALS.map((s) => ({ value: s.id, label: s.label }))} onChange={setSig} />
        <Select<View>
          label="Basis vector shown as"
          value={view}
          options={[
            { value: 'pointer', label: 'Pointer on the circle' },
            { value: 'samples', label: 'Real and imaginary samples' },
          ]}
          onChange={setView}
        />
        <Slider label="Frequency groups added" min={0} max={last} step={1} value={f} onChange={(v) => setStep(Math.round(v))} />
      </Controls>
      <svg
        className="d2-svg"
        viewBox={`0 0 ${W} 330`}
        role="img"
        aria-label={`Signal x as hollow circles and the partial sum of ${kept.length} Fourier vectors as filled circles. Frequencies kept: ${kept.join(', ') || 'none'}. Error ${fmt(err, 2)}.`}
      >
        <line className="d2-axis" x1={20} y1={BASE_A} x2={W - 14} y2={BASE_A} />
        {x.map((v, j) => (
          <g key={j}>
            <line className="d2-stem-ghost" x1={XS(j)} y1={BASE_A} x2={XS(j)} y2={yA(v)} />
            <circle className="d2-dot-ghost" cx={XS(j)} cy={yA(v)} r={7} />
            <line className="d2-stem" x1={XS(j)} y1={BASE_A} x2={XS(j)} y2={yA(part[j])} />
            <circle className="d2-dot" cx={XS(j)} cy={yA(part[j])} r={4.5} />
            <text className="d2-tick" x={XS(j)} y={182} textAnchor="middle">{j}</text>
          </g>
        ))}
        <text className="d2-tick" x={12} y={182} textAnchor="start">j</text>
        <line className="d2-sep" x1={14} y1={192} x2={W - 14} y2={192} />
        {view === 'pointer' ? (
          <g>
            <circle className="d2-unit" cx={cx} cy={cy} r={R} />
            <line className="d2-axis" x1={cx - R - 8} y1={cy} x2={cx + R + 8} y2={cy} />
            <line className="d2-axis" x1={cx} y1={cy - R - 8} x2={cx} y2={cy + R + 8} />
            {k > 0 && <polygon className="d2-walk" points={path} />}
            {w.map((_, j) => {
              const [px, py] = pt(j)
              return <circle key={j} className={j === 0 ? 'd2-pt0' : j === 1 ? 'd2-pt1' : 'd2-pt'} cx={px} cy={py} r={j < 2 ? 6 : 4} />
            })}
            <text className="d2-lab d2-lab-heat" x={cx + R + 22} y={cy + 4} textAnchor="middle">j=0</text>
            {k > 0 && (
              <text className="d2-lab d2-lab-acc" x={cx + (R + 16) * w[1][0]} y={cy - (R + 16) * w[1][1] + 4} textAnchor="middle">
                j=1
              </text>
            )}
            <text className="d2-lab" x={52} y={258} textAnchor="middle">{`w${sub(k)}`}</text>
          </g>
        ) : (
          <g>
            <line className="d2-axis" x1={20} y1={BASE_B} x2={W - 14} y2={BASE_B} />
            {w.map((c, j) => (
              <g key={j}>
                <line className="d2-stem" x1={XS(j) - 7} y1={BASE_B} x2={XS(j) - 7} y2={BASE_B - c[0] * SCALE_B} />
                <circle className="d2-dot" cx={XS(j) - 7} cy={BASE_B - c[0] * SCALE_B} r={4} />
                <line className="d2-stem-heat" x1={XS(j) + 7} y1={BASE_B} x2={XS(j) + 7} y2={BASE_B - c[1] * SCALE_B} />
                <circle className="d2-dot-heat" cx={XS(j) + 7} cy={BASE_B - c[1] * SCALE_B} r={4} />
              </g>
            ))}
            <text className="d2-lab d2-lab-acc" x={W - 70} y={212} textAnchor="middle">Re</text>
            <text className="d2-lab d2-lab-heat" x={W - 36} y={212} textAnchor="middle">Im</text>
            <text className="d2-lab" x={30} y={212} textAnchor="middle">{`w${sub(k)}`}</text>
          </g>
        )}
      </svg>
      <Readout live>
        <div className="d2-pre">
          {f === 0
            ? 'nothing added yet: the partial sum is the zero vector\n'
            : `added frequencies ${newest.join(' and ')} (${kept.length} of 8 coordinates)\n`}
          {f > 0 ? `X${sub(k)} = ${cplx(X[k][0], X[k][1])}, |X${sub(k)}| = ${fmt(cAbs(X[k]), 2)}${newest.length > 1 ? `, and X${sub(newest[1])} is its conjugate` : ''}\n` : ''}
          {`error length of (x minus partial sum) = ${fmt(err, 2)}${f === last ? '  (zero: all 8 coordinates used)' : ''}`}
        </div>
      </Readout>
      <p className="d2-note">
        Hollow circles: the signal x. Filled cyan circles: the sum of the Fourier vectors added so far, each scaled by its coefficient. Frequency groups go in as mirror pairs (k and 8 minus k), so the partial sum stays real. A smooth signal is rebuilt after few groups, a step edge or a spike needs almost all of them.
      </p>
    </Widget>
  )
}
