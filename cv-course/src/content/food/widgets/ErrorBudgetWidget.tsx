import { useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../components'
import { budget } from './errorBudget'

const CLS = ['s-acc', 's-ok', 's-heat', 's-mute']
const pc = (x: number) => (100 * x).toFixed(1) + '%'

export default function ErrorBudgetWidget() {
  const [area, setArea] = useState(10)
  const [height, setHeight] = useState(8)
  const [scale, setScale] = useState(3)
  const [density, setDensity] = useState(15)
  const anim = useSweep({ from: 0, to: 10, steps: 20, value: scale, setValue: setScale })
  const b = budget({ area: area / 100, height: height / 100, scale: scale / 100, density: density / 100 })
  const maxV = Math.max(0.3, ...b.terms.map((t) => t.value), b.total) * 1.08
  const rows = [...b.terms, { key: 'total' as const, label: 'combined', value: b.total }]
  const x0 = 110
  const wmax = 400
  return (
    <Widget title="Error budget calculator" id="error-budget">
      <Controls anim={anim} label="Scale error sweep">
        <Slider label="Area (scale-free)" min={0} max={30} step={0.5} value={area} onChange={setArea} unit="%" />
        <Slider label="Height (scale-free)" min={0} max={30} step={0.5} value={height} onChange={setHeight} unit="%" />
        <Slider label="Scale (linear)" min={0} max={10} step={0.25} value={scale} onChange={setScale} unit="%" />
        <Slider label="Density" min={0} max={40} step={0.5} value={density} onChange={setDensity} unit="%" />
      </Controls>
      <svg viewBox="0 0 560 230" role="img" aria-label={`Bar chart of relative mass error contributions: area ${pc(area / 100)}, height ${pc(height / 100)}, scale times three ${pc(3 * scale / 100)}, density ${pc(density / 100)}, combined ${pc(b.total)}.`}>
        {rows.map((r, i) => {
          const y = 14 + i * 40
          const w = (r.value / maxV) * wmax
          const total = r.key === 'total'
          return (
            <g key={r.key}>
              <text className="t" x={x0 - 8} y={y + 19} textAnchor="end">{r.label}</text>
              <rect className={total ? 's-accf' : CLS[i]} x={x0} y={y} width={Math.max(1, w)} height={26} rx={3} />
              <text className="t t-s" x={x0 + Math.max(1, w) + 6} y={y + 18}>{pc(r.value)}</text>
            </g>
          )
        })}
        <line className="s-grid" x1={x0} y1={8} x2={x0} y2={218} />
      </svg>
      <Readout live>
        <div>sigma_m/m = sqrt( {pc(area / 100)}^2 + {pc(height / 100)}^2 + (3 x {pc(scale / 100)})^2 + {pc(density / 100)}^2 ) = <b>{pc(b.total)}</b></div>
        <div>variance shares: area {pc(b.share[0])}, height {pc(b.share[1])}, scale {pc(b.share[2])}, density {pc(b.share[3])}</div>
        <div>halve one source: area {pc(b.halved.area)}, height {pc(b.halved.height)}, scale {pc(b.halved.scale)}, density {pc(b.halved.density)}</div>
        <div>exact cube for scale alone: (1+s)^3-1 = {pc(b.scaleExact)} (linearised 3s = {pc(3 * scale / 100)})</div>
        <div>folding scale into area (2s) and height (s), then treating them as independent, would give {pc(b.naive)}: it undercounts because both carry the same s.</div>
        <div>Assumes independent errors, small relative sizes, and that area and height sliders exclude scale. Scale is counted once, as 3s.</div>
      </Readout>
    </Widget>
  )
}
