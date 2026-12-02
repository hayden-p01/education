import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Widget, useAnimation } from '../../../../components'
import { eliminate, orderOf, presetAdj, type Ordering, type Preset } from './sparse'

export function FillIn() {
  const [preset, setPreset] = useState<Preset>('arrowhead')
  const [ord, setOrd] = useState<Ordering>('natural')
  const adj = useMemo(() => presetAdj(preset), [preset])
  const order = useMemo(() => orderOf(adj, ord), [adj, ord])
  const n = adj.length
  const anim = useAnimation({ steps: n, intervalMs: 700, autoplay: false, initial: 0, onFrame: () => undefined })
  const { refresh } = anim
  const t = anim.t
  const st = useMemo(() => eliminate(adj, order, t), [adj, order, t])
  const final = useMemo(() => eliminate(adj, order, n), [adj, order, n])

  const size = 270
  const x0 = 85
  const y0 = 8
  const k = size / n
  const cells = []
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) {
      const done = a < st.eliminated || b < st.eliminated
      let cls = ''
      if (st.fill[a][b]) cls = st.fresh.some(([p, q]) => (p === a && q === b) || (p === b && q === a)) ? 'a7-fresh' : 'a7-fill'
      else if (st.orig[a][b]) cls = done ? 'a7-done' : 'a7-c1'
      if (cls) cells.push(<rect key={a * n + b} className={cls} x={x0 + b * k} y={y0 + a * k} width={k - 0.6} height={k - 0.6} />)
    }
  const p = st.eliminated < n ? st.eliminated : -1
  const hub = preset === 'arrowhead' ? 'hub' : 'node'
  const label = (v: number) => (preset === 'arrowhead' ? (v === 0 ? 'hub' : `v${v}`) : `${v}`)
  const msg =
    t === 0
      ? 'Nothing eliminated yet. Press Step to eliminate the first variable in the list.'
      : `Eliminated ${t} of ${n}. Last pivot: variable ${label(order[t - 1])}. New fill-in at this step: ${st.fresh.length}.`
  return (
    <Widget title="Fill-in during elimination" id="a7-fill">
      <Controls anim={anim}>
        <Select
          label="Matrix"
          value={preset}
          options={[
            { value: 'arrowhead', label: 'Arrowhead (9 variables)' },
            { value: 'grid', label: 'Grid Laplacian (4 × 4)' },
          ]}
          onChange={(v) => {
            setPreset(v)
            refresh()
          }}
        />
        <Select
          label="Order"
          value={ord}
          options={[
            { value: 'natural', label: preset === 'arrowhead' ? 'As numbered (hub first)' : 'Row by row' },
            { value: 'reversed', label: preset === 'arrowhead' ? 'Reversed (hub last)' : 'Reversed' },
            { value: 'mindegree', label: 'Minimum degree' },
          ]}
          onChange={(v) => {
            setOrd(v)
            refresh()
          }}
        />
      </Controls>
      <svg className="a7-svg" viewBox="0 0 440 290" role="img" aria-label={`Matrix in elimination order after ${t} of ${n} steps. ${st.fillCount} fill-in pairs so far, ${st.origCount} original off-diagonal pairs.`}>
        <rect className="a7-frame" x={x0} y={y0} width={size} height={size} />
        {cells}
        {p >= 0 && <rect className="a7-pivot" x={x0} y={y0 + p * k} width={size} height={k} />}
        {p >= 0 && <rect className="a7-pivot" x={x0 + p * k} y={y0} width={k} height={size} />}
        <text className="t t-s a7-lab" x={x0 - 6} y={y0 + 12} textAnchor="end">
          {label(order[0])}
        </text>
        <text className="t t-s a7-lab" x={x0 - 6} y={y0 + size - 2} textAnchor="end">
          {label(order[n - 1])}
        </text>
      </svg>
      <Readout live>
        <div>{msg}</div>
        <div>
          original off-diagonal pairs: {st.origCount} · fill-in so far: {st.fillCount} · fill-in at the end of this order: {final.fillCount}
        </div>
        <div>cyan: original non-zero, magenta: new fill-in this step, amber: older fill-in, grey: already eliminated ({hub}s listed top to bottom in elimination order)</div>
      </Readout>
    </Widget>
  )
}
