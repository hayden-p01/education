import { useState } from 'react'
import { Select, type Mat2 } from '../../../../components'
import { PRESETS, clampEntry } from './eigenMath'

function Entry({ name, value, onCommit }: { name: string; value: number; onCommit: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <label>
      {name}
      <input
        type="number"
        step={0.5}
        aria-label={name}
        value={draft ?? String(Math.round(value * 1000) / 1000)}
        onChange={(e) => {
          setDraft(e.target.value)
          const v = parseFloat(e.target.value)
          if (Number.isFinite(v)) onCommit(clampEntry(v))
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  )
}

/** A preset menu plus a 2 by 2 grid of entries, shared by the three widgets. */
export function MatrixPicker({ idPrefix, m, onChange, presets = PRESETS }: { idPrefix: string; m: Mat2; onChange: (m: Mat2) => void; presets?: typeof PRESETS }) {
  const hit = presets.find((p) => p.m.every((x, i) => Math.abs(x - m[i]) < 1e-9))?.value ?? 'custom'
  const opts = [...(hit === 'custom' ? [{ value: 'custom', label: 'Custom entries' }] : []), ...presets.map((p) => ({ value: p.value, label: p.label }))]
  return (
    <div className="m10a-mbox">
      <Select label="Matrix A" value={hit} options={opts} onChange={(v) => { const p = presets.find((x) => x.value === v); if (p) onChange(p.m) }} />
      <div className="m10a-entries" role="group" aria-label="Entries of A">
        {['11', '12', '21', '22'].map((n, i) => (
          <Entry key={n} name={`${idPrefix}${n}`} value={m[i]} onCommit={(v) => onChange(m.map((x, k) => (k === i ? v : x)) as unknown as Mat2)} />
        ))}
      </div>
    </div>
  )
}
