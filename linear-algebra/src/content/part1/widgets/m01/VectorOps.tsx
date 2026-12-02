import { useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep, useUid, type Vec2 } from '../../../../components'
import { ArrowDefs, type Tone } from './svgBits'
import { clampLabel, markerOf } from './svgHelpers'
import { RANGE, VIEW, opScene, scaleFactor, toSvg, type OpMode } from './vectorOpsMath'

const MODES: { value: OpMode; label: string }[] = [
  { value: 'add', label: 'Add: walk one arrow, then the other' },
  { value: 'subtract', label: 'Subtract: arrow from tip to tip' },
  { value: 'scale', label: 'Scale: stretch, shrink, flip' },
]
const TONE = { u: 'a', v: 'b', result: 'r', ghost: 'g' } as const satisfies Record<string, Tone>
const SLIDER: Record<OpMode, string> = { add: 'Slide the second arrow', subtract: 'Slide u - v to the origin', scale: 'Scale factor c (from -2 to 2)' }

const ticks = Array.from({ length: 2 * RANGE + 1 }, (_, i) => i - RANGE)

export function VectorOps() {
  const uid = useUid()
  const [mode, setMode] = useState<OpMode>('add')
  const [swap, setSwap] = useState(false)
  const [t, setT] = useState(0)
  const anim = useSweep({ from: 0, to: 1, steps: 10, value: t, setValue: setT })
  const sc = opScene(mode, t, swap)
  const origin = toSvg([0, 0])

  return (
    <Widget title="Add, subtract and scale arrows" id="m01-vector-ops">
      <Controls anim={anim}>
        <Select label="Operation" value={mode} options={MODES} onChange={(m) => { setMode(m); setT(0) }} />
        {mode === 'add' && <Toggle label="Walk v first" checked={swap} onChange={setSwap} />}
      </Controls>
      <Slider
        label={SLIDER[mode]}
        min={0}
        max={1}
        step={0.1}
        value={t}
        onChange={setT}
        format={(v) => (mode === 'scale' ? String(scaleFactor(v)) : `${Math.round(v * 100)}%`)}
      />
      <svg className="m01-svg" viewBox={`0 0 ${VIEW} ${VIEW}`} role="img" aria-label={`The plane from -${RANGE} to ${RANGE}. ${sc.text.join('. ')}.`}>
        <ArrowDefs uid={uid} />
        {ticks.map((k) => (
          <g key={k}>
            <line className={k === 0 ? 'm01-axis' : 'm01-grid'} x1={toSvg([k, 0])[0]} y1={0} x2={toSvg([k, 0])[0]} y2={VIEW} />
            <line className={k === 0 ? 'm01-axis' : 'm01-grid'} x1={0} y1={toSvg([0, k])[1]} x2={VIEW} y2={toSvg([0, k])[1]} />
          </g>
        ))}
        {sc.arrows.map((a, i) => {
          const f = toSvg(a.from)
          const to = toSvg(a.to)
          const mid: Vec2 = [(f[0] + to[0]) / 2, (f[1] + to[1]) / 2]
          const dx = to[0] - f[0]
          const dy = to[1] - f[1]
          const n = Math.hypot(dx, dy) || 1
          const lab = clampLabel([mid[0] - (dy / n) * 16, mid[1] + (dx / n) * 16], VIEW)
          const tone = TONE[a.kind]
          return (
            <g key={i}>
              <line className={`m01-arrow m01-arrow-${tone}${a.kind === 'ghost' ? ' dashed' : ''}`} x1={f[0]} y1={f[1]} x2={to[0]} y2={to[1]} markerEnd={markerOf(uid, tone)} />
              <text className={`m01-lab m01-lab-${tone}`} x={lab[0]} y={lab[1]} textAnchor="middle">{a.label}</text>
            </g>
          )
        })}
        <circle cx={origin[0]} cy={origin[1]} r={3.5} className="m01-origin" />
        <text className="m01-lab m01-lab-g" x={origin[0] - 10} y={origin[1] + 18} textAnchor="end">0</text>
      </svg>
      <Readout live>
        <div className="m01-pre">{sc.text.join('\n')}</div>
      </Readout>
    </Widget>
  )
}
