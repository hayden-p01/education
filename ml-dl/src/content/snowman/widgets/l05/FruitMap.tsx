// The lesson 03 chart with the areas a "most similar fruit" model gives each name.
import { useMemo } from 'react'
import type { Fruit } from '../../logic/fruit'
import { regions } from '../../logic/memorize'
import { FruitIcon } from '../FruitIcon'
import { LEFT, SIZE, TOP, translateTo } from '../geometry'
import { MapPlot } from '../l02/MapPlot'

function Areas({ k, practice }: { k: number; practice: Fruit[] }) {
  const paths = useMemo(() => {
    const r = regions(k, practice)
    const cell = SIZE / 72
    const d = (runs: typeof r.apple) =>
      runs.map((c) => `M${LEFT + c.x * SIZE} ${TOP + SIZE - c.y * SIZE - cell}h${c.w * SIZE}v${cell}h${-c.w * SIZE}Z`).join('')
    return { apple: d(r.apple), banana: d(r.banana) }
  }, [k, practice])
  return (
    <g shapeRendering="crispEdges">
      <path className="side-apple" d={paths.apple} />
      <path className="side-banana" d={paths.banana} />
    </g>
  )
}

/** A fruit the model never practiced on sits in its own box, so it cannot be mistaken for a practice fruit. */
function Boxed({ fruit, missed }: { fruit: Fruit; missed: boolean }) {
  return (
    <g transform={translateTo(fruit)} data-hidden={missed ? 'missed' : 'right'}>
      <rect className={missed ? 'l05-box l05-box-missed' : 'l05-box'} x="-17" y="-17" width="34" height="34" rx="7" />
      <FruitIcon kind={fruit.kind} yellow={fruit.yellow} />
      {missed && (
        <g transform="translate(14 -14)">
          <circle className="l05-badge" r="9" />
          <path className="l05-cross" d="M-4 -4L4 4M4 -4L-4 4" />
        </g>
      )}
    </g>
  )
}

export function FruitMap({ label, areas, practice, wrong = [], faded, boxed = [], missed = [] }: {
  label: string
  /** draw the areas for a model that asks this many; leave out to draw none */
  areas?: number
  practice: Fruit[]
  /** practice fruit the model gets wrong */
  wrong?: Fruit[]
  faded?: boolean
  boxed?: Fruit[]
  missed?: Fruit[]
}) {
  return (
    <MapPlot pair={['length', 'yellow']} label={label}>
      {areas !== undefined && <Areas k={areas} practice={practice} />}
      <g className={faded ? 'l05-faded' : undefined}>
        {practice.map((f) => (
          <g key={`${f.length}-${f.yellow}`} transform={translateTo(f)}>
            {wrong.includes(f) && <circle className="wrong-ring" r="17" data-wrong="" />}
            <FruitIcon kind={f.kind} yellow={f.yellow} />
          </g>
        ))}
      </g>
      {boxed.map((f) => (
        <Boxed key={`${f.length}-${f.yellow}`} fruit={f} missed={missed.includes(f)} />
      ))}
    </MapPlot>
  )
}

export function AreaKey() {
  return (
    <p className="side-key">
      {(['apple', 'banana'] as const).map((kind) => (
        <span key={kind}>
          <span className={`swatch side-${kind}`} aria-hidden="true" />
          called {kind}
        </span>
      ))}
    </p>
  )
}
