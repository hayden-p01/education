// Decorative motif. Left panel: a square grid with the basis arrows e1 and e2 eases into a
// sheared, rotated grid; the arrows land on the columns of the matrix. Right panel: the unit
// circle becomes an ellipse under the same matrix. Pure SVG and CSS. Both panels are drawn in math
// coordinates (y up) and the matrix is applied as a CSS transform, so the animation never needs JS.
const U = 34
const R = 2
const range = [-2, -1, 0, 1, 2]
const GRID = range.flatMap((k) => [`M${-R} ${k}L${R} ${k}`, `M${k} ${-R}L${k} ${R}`]).join('')
const HEAD = 0.14
const arrow = (x: number, y: number) =>
  `M0 0L${x} ${y}M${x - HEAD} ${y - HEAD * 0.75}L${x} ${y}L${x - HEAD} ${y + HEAD * 0.75}`
const CIRCLE = 'M1 0A1 1 0 1 1 -1 0A1 1 0 1 1 1 0Z'

/** Decorative: a square grid and two basis arrows ease into a sheared, rotated grid, then a unit circle becomes an ellipse. */
export function HeroMotif() {
  return (
    <svg
      className="hero-motif"
      viewBox="0 0 640 215"
      role="img"
      aria-label="Decorative motif: a square grid with two basis arrows e1 and e2 eases into a sheared and rotated grid, with the arrows landing on the columns of the matrix. Then a unit circle becomes an ellipse under the same matrix."
    >
      <g transform={`translate(170 104) scale(${U} ${-U})`}>
        <path className="hm-ghost" d="M0 0L1 0L1 1L0 1Z" />
        <g className="hm-map hm-map-a">
          <path className="hm-grid" d={GRID} />
          <path className="hm-e1" d={arrow(1, 0)} />
          <path className="hm-e2" d={arrow(0, 1)} />
        </g>
      </g>
      <g transform={`translate(470 104) scale(${U} ${-U})`}>
        <path className="hm-ghost" d={CIRCLE} />
        <g className="hm-map hm-map-b">
          <path className="hm-grid faint" d={GRID} />
          <path className="hm-ellipse" d={CIRCLE} />
        </g>
      </g>
      <text className="hm-lbl" x="170" y="208" textAnchor="middle">e1, e2 land on the columns of A</text>
      <text className="hm-lbl" x="470" y="208" textAnchor="middle">the unit circle becomes an ellipse</text>
    </svg>
  )
}
