import { useCallback, useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { BEST, ends, fenced, missed, PEACHES, PUSH, START_DRAWERS, TURN, type Drawer, type Spot } from '../../logic/fence'
import { place } from '../grid'
import { PeachChart } from './PeachChart'

const COUNTS = [1, 2, 3]

function DrawerLine({ drawer, name, on }: { drawer: Drawer; name: string; on: boolean }) {
  const [[x1, y1], [x2, y2]] = ends(drawer).map((p) => place(p.soft, p.sweet))
  const r = (drawer.turn * Math.PI) / 180
  // the number sits on the line, nearest the middle of the chart
  const [x, y] = place(5 + drawer.push * Math.cos(r), 5 + drawer.push * Math.sin(r))
  return (
    <g className={on ? 'l06-line is-on' : 'l06-line'}>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} />
      <g transform={`translate(${x} ${y})`}>
        <circle r="10" />
        <text y="5" textAnchor="middle">
          {name}
        </text>
      </g>
    </g>
  )
}

function Slide({ label, value, range, onChange, less, more }: {
  label: string
  value: number
  range: { min: number; max: number; step: number }
  onChange: (v: number) => void
  less: string
  more: string
}) {
  const to = (v: number) => onChange(Number(Math.min(range.max, Math.max(range.min, v)).toFixed(1)))
  return (
    <div className="l06-slide">
      <span aria-hidden="true">{label}</span>
      <button type="button" className="btn" aria-label={less} onClick={() => to(value - range.step)}>
        −
      </button>
      <input type="range" {...range} value={value} aria-label={label} onChange={(e) => to(Number(e.target.value))} />
      <button type="button" className="btn" aria-label={more} onClick={() => to(value + range.step)}>
        +
      </button>
    </div>
  )
}

export function BuildFence() {
  const [count, setCount] = useState(1)
  const [drawers, setDrawers] = useState<Drawer[]>(START_DRAWERS)
  const [chosen, setChosen] = useState(0)
  const used = drawers.slice(0, count)
  const wrong = missed(used)
  const inside = useCallback((p: Spot) => fenced(drawers.slice(0, count), p), [drawers, count])
  const drawer = drawers[chosen]
  const set = (change: Partial<Drawer>) => setDrawers((all) => all.map((d, i) => (i === chosen ? { ...d, ...change } : d)))
  const pick = (n: number) => {
    setCount(n)
    setChosen(n - 1)
  }
  const good = PEACHES.filter((p) => p.good).length

  return (
    <Widget id="build-a-fence" title="Fence in the good peaches">
      <div className="btnrow l06-tabs" role="group" aria-label="How many lines">
        {COUNTS.map((n) => (
          <button key={n} type="button" className={count === n ? 'btn on' : 'btn'} aria-pressed={count === n} onClick={() => pick(n)}>
            {n === 1 ? '1 line' : `${n} lines`}
          </button>
        ))}
      </div>
      <p className="l06-task">
        {count === 1
          ? 'A line says yes to everything on one side of it. Turn and slide it to get as few peaches wrong as you can.'
          : 'A peach is called just right only if every line says yes. Set one line at a time.'}
      </p>
      <p className="l06-score" aria-live="polite">
        <b data-testid="peaches-wrong">{wrong.length}</b> of {PEACHES.length} peaches named wrong
        {wrong.length === 0 && <strong className="l06-done"> All {good} good ones fenced in, and nothing else.</strong>}
      </p>
      <PeachChart label={`Peach chart with ${count} line${count > 1 ? 's' : ''}. ${wrong.length} of ${PEACHES.length} peaches named wrong.`} inside={inside} wrong={wrong}>
        {used.map((d, i) => (
          <DrawerLine key={i} drawer={d} name={String(i + 1)} on={i === chosen} />
        ))}
      </PeachChart>
      {count > 1 && (
        <div className="btnrow l06-tabs" role="group" aria-label="Which line to move">
          {used.map((_, i) => (
            <button key={i} type="button" className={chosen === i ? 'btn on' : 'btn'} aria-pressed={chosen === i} onClick={() => setChosen(i)}>
              Move line {i + 1}
            </button>
          ))}
        </div>
      )}
      <Slide label="Turn" value={drawer.turn} range={TURN} onChange={(turn) => set({ turn })} less="Turn one way" more="Turn the other way" />
      <Slide label="Slide" value={drawer.push} range={PUSH} onChange={(push) => set({ push })} less="Slide the line in" more="Slide the line out" />
      <div className="btnrow l06-tabs">
        <button type="button" className="btn" onClick={() => setDrawers((all) => [...BEST[count - 1], ...all.slice(count)])}>
          Show me a best try
        </button>
        <button type="button" className="btn" onClick={() => setDrawers(START_DRAWERS)}>
          Start over
        </button>
      </div>
      <p className="lab-note">A red dashed ring marks a peach that is named wrong. The peaches and their numbers are invented.</p>
    </Widget>
  )
}
