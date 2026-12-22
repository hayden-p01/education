export type LegendItem = { c: 'a' | 'b' | 'c' | 'd' | 'n'; text: string; dashed?: boolean }

/** A one-line colour key for a widget: a swatch and a label per role. `n` is the neutral (foreground) role. */
export function Legend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="m09-legend" aria-label="Colour key">
      {items.map((it) => (
        <li key={it.text}>
          <span className={`m09-sw m09-sw-${it.c}${it.dashed ? ' m09-sw-dash' : ''}`} aria-hidden="true" />
          {it.text}
        </li>
      ))}
    </ul>
  )
}
