import { useState } from 'react'
import { Controls, Readout, Select, Widget, useNotebookValue, useSweep, type Notebook } from '../../../../components'
import { BROADCAST_PRESETS, STATUS_TEXT, broadcast, formatShape, parseShape, prod, type AxisStatus } from './broadcastMath'

const W = 480
const SLOTS = 5
const SLOT = 84
const X0 = W - SLOTS * SLOT

const cls = (s: AxisStatus) => (s === 'equal' ? 'm02t-b-eq' : s === 'error' ? 'm02t-b-err' : 'm02t-b-st')
const short = (s: AxisStatus) => (s === 'equal' ? 'equal' : s === 'error' ? 'error' : s.startsWith('stretch') ? 'stretch' : 'pad 1')

/** The visualizer, following the shapes of two Python variables in a notebook once they exist. */
export function LinkedBroadcast({ nb, a, b }: { nb: Notebook; a: string; b: string }) {
  const va = useNotebookValue(nb, a)
  const vb = useNotebookValue(nb, b)
  const follow: [string, string] | undefined = va?.kind === 'ndarray' && vb?.kind === 'ndarray' ? [formatShape(va.shape), formatShape(vb.shape)] : undefined
  return <BroadcastVisualizer follow={follow} names={[a, b]} />
}

/** Two shapes, aligned from the right, one axis at a time. `follow` replaces the shapes (for example from a notebook run). */
export function BroadcastVisualizer({ follow, names }: { follow?: [string, string]; names?: [string, string] } = {}) {
  const [preset, setPreset] = useState('bug')
  const [ta, setTa] = useState('(8,)')
  const [tb, setTb] = useState('(8, 1)')
  const [t, setT] = useState(0)
  const anim = useSweep({ from: 0, to: SLOTS, steps: SLOTS, value: t, setValue: setT })
  const [fa, fb] = follow ?? [undefined, undefined]
  const [seen, setSeen] = useState<string>()
  const key = fa === undefined || fb === undefined ? undefined : `${fa}|${fb}`
  if (key !== seen) {
    // adjust state during render when the followed shapes change (a new run of the cell)
    setSeen(key)
    if (fa !== undefined && fb !== undefined) {
      setTa(fa)
      setTb(fb)
      setPreset('custom')
      setT(0)
    }
  }
  const pick = (v: string) => {
    setPreset(v)
    const p = BROADCAST_PRESETS.find((q) => q.value === v)
    if (p) {
      setTa(p.a)
      setTb(p.b)
    }
  }
  const a = parseShape(ta)
  const b = parseShape(tb)
  const valid = a !== null && b !== null && a.length <= SLOTS && b.length <= SLOTS
  const res = valid ? broadcast(a, b) : null
  const n = res ? res.rows.length : 0
  const done = Math.round(t) // axes resolved, counted from the right
  const slot = (c: number) => X0 + (SLOTS - n + c) * SLOT

  let readout = 'Type two shapes with up to 5 axes each, for example (8,) and (8, 1).'
  if (res && a && b) {
    const status = res.ok
      ? `${formatShape(a)} with ${formatShape(b)} gives ${formatShape(res.result as number[])}, ${prod(res.result as number[])} values from inputs of ${prod(a)} and ${prod(b)}.`
      : `${formatShape(a)} with ${formatShape(b)} raises ValueError: an axis pair is not equal and neither is 1.`
    const last = done > 0 && done <= n ? res.rows[n - done] : null
    readout = `${status}${last ? `\nAxis ${done} from the right: ${last.a ?? 1} against ${last.b ?? 1}, ${STATUS_TEXT[last.status]}.` : '\nPress Step to compare the axes from the right.'}`
  }

  return (
    <Widget title="Broadcasting visualizer" id="m02t-broadcast" ref={anim.ref}>
      <Controls anim={anim} label="Compare one more axis, from the right">
        <Select label="Example" value={preset} options={[...BROADCAST_PRESETS.map((p) => ({ value: p.value, label: p.label })), { value: 'custom', label: 'Your own shapes' }]} onChange={pick} />
        <div className="inp">
          <label htmlFor="m02t-bc-a">Shape A</label>
          <input id="m02t-bc-a" type="text" value={ta} aria-invalid={a === null} onChange={(e) => (setTa(e.target.value), setPreset('custom'))} />
        </div>
        <div className="inp">
          <label htmlFor="m02t-bc-b">Shape B</label>
          <input id="m02t-bc-b" type="text" value={tb} aria-invalid={b === null} onChange={(e) => (setTb(e.target.value), setPreset('custom'))} />
        </div>
      </Controls>
      <svg className="m02t-svg" viewBox={`0 0 ${W} 214`} role="img" aria-label={res ? `Shapes ${formatShape(a as number[])} and ${formatShape(b as number[])} aligned from the right. ${res.ok ? `Result ${formatShape(res.result as number[])}.` : 'The shapes do not broadcast.'}` : 'Invalid shapes.'}>
        {res && (
          <>
            {(
              [
                ['A', 34],
                ['B', 84],
                ['A op B', 160],
              ] as const
            ).map(([name, y]) => (
              <text key={name} className={`m02t-cap ${name === 'A' ? 't-sym-a' : name === 'B' ? 't-sym-b' : 't-sym-c'}`} x={8} y={y + 22} textAnchor="start">
                {name === 'A op B' ? 'out' : name === 'A' ? (names?.[0] ?? 'A') : name === 'B' ? (names?.[1] ?? 'B') : name}
              </text>
            ))}
            {res.rows.map((r, c) => {
              const resolved = n - c <= done
              const active = n - c === done
              const x = slot(c)
              const box = (y: number, v: number | null, c2: string) => (
                <g>
                  <rect className={`m02t-box ${c2}`} x={x} y={y} width={SLOT - 12} height={34} rx={5} />
                  <text className="m02t-val" x={x + (SLOT - 12) / 2} y={y + 22} textAnchor="middle">
                    {v === null ? '1' : v}
                  </text>
                </g>
              )
              return (
                <g key={c} className={active ? 'm02t-active' : undefined}>
                  <g opacity={r.a === null ? 0.45 : 1}>{box(34, r.a, resolved ? cls(r.status) : '')}</g>
                  <g opacity={r.b === null ? 0.45 : 1}>{box(84, r.b, resolved ? cls(r.status) : '')}</g>
                  <text className={`m02t-st ${resolved ? cls(r.status) : ''}`} x={x + (SLOT - 12) / 2} y={142} textAnchor="middle">
                    {resolved ? short(r.status) : '?'}
                  </text>
                  {box(160, r.out, resolved ? cls(r.status) : '')}
                  {active && <rect className="m02t-ring" x={x - 3} y={28} width={SLOT - 6} height={172} rx={7} />}
                </g>
              )
            })}
          </>
        )}
        {!res && (
          <text className="m02t-cap" x={W / 2} y={100} textAnchor="middle">
            Enter shapes like (8,) and (8, 1)
          </text>
        )}
      </svg>
      <Readout live>{follow ? `Following your cell: ${names?.[0] ?? 'A'} and ${names?.[1] ?? 'B'}.\n${readout}` : readout}</Readout>
    </Widget>
  )
}
