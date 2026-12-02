import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { cAbs, cArg, dft, shift, wrap } from './d2Math'

type Sig = 'scan' | 'tone' | 'spike'
const SIG: Record<Sig, { label: string; x: number[] }> = {
  scan: { label: 'Shelf scan line', x: [5, 3, 1, 4, 6, 7, 2, 0] },
  tone: { label: 'Pure frequency 2', x: [0, 1, 0, -1, 0, 1, 0, -1].map((v) => v * 3 + 4) },
  spike: { label: 'Single spike', x: [0, 0, 0, 6, 0, 0, 0, 0] },
}
const XS = (j: number) => 40 + 56 * j
const BASE = 118
const SC = 10
const deg = (r: number) => (r * 180) / Math.PI

/** Shift a signal and watch its Fourier coordinates only turn, never change length. */
export function ShiftSpinner() {
  const [sig, setSig] = useState<Sig>('scan')
  const [s, setS] = useState(0)
  const anim = useSweep({ from: 0, to: 8, steps: 8, value: s, setValue: (v) => setS(Math.round(v)), intervalMs: 900 })
  const sh = Math.round(s)
  const x = SIG[sig].x
  const y = useMemo(() => shift(x, sh), [x, sh])
  const X = useMemo(() => dft(x), [x])
  const Y = useMemo(() => dft(y), [y])
  const maxAbs = Math.max(...[1, 2, 3].map((k) => cAbs(X[k])), 1e-9)
  const R = 46
  const centers = [80, 240, 400]
  const CY = 238

  return (
    <Widget title="Shift spinner: a shift only turns the Fourier coordinates" id="d2-shift" ref={anim.ref}>
      <Controls anim={anim} label="Shift the signal">
        <Select<Sig> label="Signal" value={sig} options={(Object.keys(SIG) as Sig[]).map((v) => ({ value: v, label: SIG[v].label }))} onChange={setSig} />
        <Slider label="Shift s (places later)" min={0} max={8} step={1} value={sh} onChange={(v) => setS(Math.round(v))} />
      </Controls>
      <svg
        className="d2-svg"
        viewBox="0 0 480 308"
        role="img"
        aria-label={`Signal shifted by ${sh} places, and the Fourier coordinates X1, X2 and X3 drawn as pointers. Their lengths stay the same and each turns clockwise by 45 degrees times k per shift.`}
      >
        <line className="d2-axis" x1={20} y1={BASE} x2={460} y2={BASE} />
        {x.map((v, j) => (
          <g key={j}>
            <circle className="d2-dot-ghost" cx={XS(j)} cy={BASE - v * SC} r={7} />
            <line className="d2-stem" x1={XS(j)} y1={BASE} x2={XS(j)} y2={BASE - y[j] * SC} />
            <circle className="d2-dot" cx={XS(j)} cy={BASE - y[j] * SC} r={4.5} />
            <text className="d2-tick" x={XS(j)} y={146} textAnchor="middle">{j}</text>
          </g>
        ))}
        <line className="d2-sep" x1={14} y1={158} x2={466} y2={158} />
        {centers.map((c, i) => {
          const k = i + 1
          const sc = (R * 0.92) / maxAbs
          const p0: [number, number] = [c + X[k][0] * sc, CY - X[k][1] * sc]
          const p1: [number, number] = [c + Y[k][0] * sc, CY - Y[k][1] * sc]
          return (
            <g key={k}>
              <circle className="d2-unit" cx={c} cy={CY} r={R} />
              <line className="d2-axis" x1={c - R} y1={CY} x2={c + R} y2={CY} />
              <line className="d2-axis" x1={c} y1={CY - R} x2={c} y2={CY + R} />
              <line className="d2-resid" x1={c} y1={CY} x2={p0[0]} y2={p0[1]} />
              <line className="d2-arrow" x1={c} y1={CY} x2={p1[0]} y2={p1[1]} />
              <circle className="d2-pt1" cx={p1[0]} cy={p1[1]} r={5} />
              <text className="d2-lab" x={c} y={CY + R + 16} textAnchor="middle">{`X${'₀₁₂₃'[k]}`}</text>
            </g>
          )
        })}
      </svg>
      <Readout live>
        <div className="d2-pre">
          {`shift s = ${sh}: signal ${y.map((v) => fmt(v, 0)).join(' ')}\n`}
          {[1, 2, 3].map((k) => cAbs(X[k]) < 1e-9 ? `k=${k}: X = 0, nothing to turn` : `k=${k}: |X| = ${fmt(cAbs(Y[k]), 2)} (was ${fmt(cAbs(X[k]), 2)}), turned ${fmt(deg(wrap(cArg(Y[k]) - cArg(X[k]))), 0)} deg (predicted ${fmt(deg(wrap((-2 * Math.PI * k * sh) / 8)), 0)})`).join('\n')}
        </div>
      </Readout>
      <p className="d2-note">
        Top: the signal after s cyclic shifts (hollow circles are the unshifted signal). Bottom: the coordinates X1, X2 and X3 as points in the complex plane, dashed line for s = 0. Each shift turns X<sub>k</sub> clockwise by k eighths of a full turn and changes nothing else. At s = 8 everything is back where it started. A pure frequency 2 signal has only X2 and its mirror X6 different from zero, so the other two circles stay empty.
      </p>
    </Widget>
  )
}
