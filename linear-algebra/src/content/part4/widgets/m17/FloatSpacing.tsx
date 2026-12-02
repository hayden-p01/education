import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { FORMATS, epsilonOf, maxFinite, neighbours, roundTo, sci, spacing, type FormatName } from './m17Math'

const W = 480
const H = 150
const MID = 240
const STEP = 34 // px between neighbouring representable numbers
const AXIS = 86

/** Draw the representable numbers around a magnitude and round a typed value to the nearest one. */
export function FloatSpacing() {
  const [fmtName, setFmtName] = useState<FormatName>('float32')
  const [k, setK] = useState(0)
  const [delta, setDelta] = useState('3e-8')
  const anim = useSweep({ from: -6, to: 6, steps: 12, value: k, setValue: (v) => setK(Math.round(v * 2) / 2) })
  const f = FORMATS[fmtName]
  const center = 10 ** k
  const d = Number(delta)
  const dOk = delta.trim() !== '' && Number.isFinite(d)
  const exact = center + (dOk ? d : 0)
  const stored = roundTo(exact, f)
  const base = roundTo(center, f)
  const overflow = !Number.isFinite(base)
  const grid = neighbours(center, f, 6, 6)
  const gap = spacing(overflow ? maxFinite(f) : base, f)
  const ref = grid[6]
  const pos = (v: number) => MID + ((v - ref) / gap) * STEP
  const clampX = (v: number) => Math.max(18, Math.min(W - 18, v))
  const exactX = clampX(pos(exact))
  const storedX = Number.isFinite(stored) ? clampX(pos(stored)) : W - 18
  const lost = dOk && d !== 0 && stored === base
  const err = Number.isFinite(stored) ? Math.abs(stored - exact) : Infinity

  return (
    <Widget title="What each format can tell apart" id="m17-float-spacing" ref={anim.ref}>
      <Controls anim={anim} label="Grow the magnitude from 1e-6 to 1e6">
        <Select<FormatName> label="Format" value={fmtName} options={Object.values(FORMATS).map((x) => ({ value: x.name, label: x.label }))} onChange={setFmtName} />
        <Slider label="Magnitude, as a power of ten" min={-6} max={6} step={0.5} value={k} onChange={setK} format={(v) => `10^${fmt(v, 1)}`} />
        <div className="inp m17-typed">
          <label htmlFor="m17-delta">Add this to the magnitude</label>
          <input id="m17-delta" type="number" step="any" inputMode="decimal" value={delta} onChange={(e) => setDelta(e.target.value)} />
        </div>
      </Controls>
      <svg
        className="m17-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Representable ${f.name} numbers near ${sci(center, 2)}. Neighbouring numbers are ${sci(gap)} apart. The exact sum ${sci(exact, 6)} is stored as ${sci(stored, 6)}.`}
      >
        <line className="m17-axis" x1={8} y1={AXIS} x2={W - 8} y2={AXIS} />
        {grid.map((v, i) => (
          <line key={i} className={i === 6 ? 'm17-tick m17-tick-c' : 'm17-tick'} x1={pos(v)} y1={AXIS - 14} x2={pos(v)} y2={AXIS + 14} />
        ))}
        <line className="m17-mark m17-mark-exact" x1={exactX} y1={20} x2={exactX} y2={AXIS - 18} />
        <circle className="m17-dot m17-dot-exact" cx={exactX} cy={20} r={5} />
        <line className="m17-mark m17-mark-stored" x1={storedX} y1={AXIS + 18} x2={storedX} y2={H - 28} />
        <circle className="m17-dot m17-dot-stored" cx={storedX} cy={H - 28} r={5} />
        <text className="m17-lab" x={clampX(exactX + 34)} y={24} textAnchor="middle">
          exact
        </text>
        <text className="m17-lab" x={clampX(storedX + 34)} y={H - 24} textAnchor="middle">
          stored
        </text>
      </svg>
      <Readout live>
        <div className="m17-pre">
          {`${f.name}: gap between neighbours near ${sci(center, 2)} is ${sci(gap)}  (${sci(gap / Math.abs(overflow ? maxFinite(f) : base), 2)} of the value; epsilon ${sci(epsilonOf(f), 2)})\n`}
          {overflow
            ? `${sci(center, 2)} is above the largest ${f.name} (${sci(maxFinite(f), 3)}): it overflows to inf\n`
            : `${sci(center, 2)} + ${dOk ? sci(d, 2) : '?'} = ${sci(exact, 8)} is stored as ${sci(stored, 8)}  (error ${sci(err, 2)})\n`}
          {lost ? 'The addition changed nothing: the stored value equals the stored magnitude.' : 'The addition survived, up to rounding.'}
        </div>
      </Readout>
    </Widget>
  )
}
