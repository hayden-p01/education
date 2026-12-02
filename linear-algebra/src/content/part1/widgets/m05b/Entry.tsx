import { useState } from 'react'

/** Number input that keeps its own text while typing and commits parseable values. */
export function Entry({ name, value, onCommit }: { name: string; value: number; onCommit: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <label>
      {name}
      <input
        type="number"
        step={0.1}
        aria-label={name}
        value={draft ?? String(Math.round(value * 1000) / 1000)}
        onChange={(e) => {
          setDraft(e.target.value)
          const v = parseFloat(e.target.value)
          if (Number.isFinite(v)) onCommit(v)
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  )
}
