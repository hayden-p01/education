/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

// Colour slots of this lesson: input x = d, row space = a, null space = e, column space = c, left null space = b.

export function RowSpaceIsWhatTheMapSeesPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="An input arrow x and its shadow on the line of row directions. The map only sees the shadow" className="idea-svg">
      <path className="s-sym-a pic-line" d="M14 82L130 22" />
      <path className="pic-dash" d="M104 22L88 46" />
      <path className="s-sym-d pic-line" d="M30 78L104 22" />
      <path className="f-sym-d" d={head(104, 22, 74, -56)} />
      <circle className="f-sym-a" cx="88" cy="46" r="3.5" />
      <text className="t-sym-d pic-sym" x="108" y="20">x</text>
      <text className="t-sym-a pic-sym" x="20" y="72">row line</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">only the shadow on the rows counts</text>
    </svg>
  )
}

export function RankCountsFromBothSidesPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A grid with three rows and four columns. Two pivots each sit in one row and one column, so two rows and two columns are independent" className="idea-svg">
      <rect className="pic-rule" x="40" y="14" width="80" height="60" />
      <path className="f-sym-a" fillOpacity="0.22" d="M40 14H120V34H40Z" />
      <path className="f-sym-a" fillOpacity="0.22" d="M40 34H120V54H40Z" />
      <path className="f-sym-c" fillOpacity="0.22" d="M40 14H60V74H40Z" />
      <path className="f-sym-c" fillOpacity="0.22" d="M60 14H80V74H60Z" />
      <circle className="f-sym-a" cx="50" cy="24" r="4" />
      <circle className="f-sym-a" cx="70" cy="44" r="4" />
      <text className="t-sym-a pic-sym" x="36" y="38" textAnchor="end">2 rows</text>
      <text className="t-sym-c pic-sym" x="60" y="88" textAnchor="middle">2 columns</text>
      <text className="pic-cap" x="138" y="46" textAnchor="middle">pivots</text>
    </svg>
  )
}

export function LeftNullIsAConsistencyCheckPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Three equations added with weights 1, 1 and minus 1 cancel every unknown, leaving zero equals a number that must be zero" className="idea-svg">
      <text className="pic-sym" x="14" y="22" fill="currentColor">eq 1</text>
      <text className="pic-sym" x="14" y="40" fill="currentColor">eq 2</text>
      <text className="pic-sym" x="14" y="58" fill="currentColor">eq 3</text>
      <text className="t-sym-b pic-sym" x="62" y="22">× 1</text>
      <text className="t-sym-b pic-sym" x="62" y="40">× 1</text>
      <text className="t-sym-b pic-sym" x="62" y="58">× −1</text>
      <path className="pic-rule" d="M12 66H100" />
      <text className="t-sym-b pic-sym" x="14" y="82">0 = b1 + b2 − b3</text>
      <path className="s-sym-b pic-line" d="M104 24Q122 24 122 40Q122 56 104 56" />
      <text className="pic-cap" x="142" y="44" textAnchor="middle">x gone</text>
    </svg>
  )
}

export function ZeroMeansPerpendicularToRowsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The line of row directions and the line of vectors sent to zero cross at a right angle" className="idea-svg">
      <path className="s-sym-a pic-line" d="M22 72L120 28" />
      <path className="s-sym-e pic-line" d="M54 24L88 78" />
      <path className="pic-rule" d="M64 51L70 62L81 56" />
      <text className="t-sym-a pic-sym" x="124" y="30">rows</text>
      <text className="t-sym-e pic-sym" x="92" y="82">sent to 0</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">zero means perpendicular to rows</text>
    </svg>
  )
}

export function EveryInputSplitsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="An input x is the sum of a part along the row line and a part along the null line, at a right angle" className="idea-svg">
      <path className="pic-dash" d="M14 82L140 19" />
      <path className="s-sym-a pic-line" d="M14 82L92.7 42.6" />
      <path className="f-sym-a" d={head(92.7, 42.6, 2, -1)} />
      <path className="s-sym-e pic-line" d="M92.7 42.6L106.1 69.4" />
      <path className="f-sym-e" d={head(106.1, 69.4, 1, 2)} />
      <path className="pic-rule" d="M87.3 45.3L90 50.7L95.4 48" />
      <path className="s-sym-d pic-line" d="M14 82L106.1 69.4" />
      <path className="f-sym-d" d={head(106.1, 69.4, 92.1, -12.6)} />
      <text className="t-sym-d pic-sym" x="110" y="82">x</text>
      <text className="t-sym-a pic-sym" x="30" y="56">x_row</text>
      <text className="t-sym-e pic-sym" x="104" y="54">x_null</text>
      <text className="pic-cap" x="60" y="97" textAnchor="middle">seen + unseen</text>
    </svg>
  )
}

export function RowSpaceToColumnSpacePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The input space holds the row line and the null line at a right angle. The output space holds the column line and the left null line at a right angle. The map carries the row line onto the column line and crushes the null line to a point" className="idea-svg">
      <rect className="pic-rule" x="6" y="8" width="62" height="70" rx="5" />
      <rect className="pic-rule" x="92" y="8" width="62" height="70" rx="5" />
      <path className="s-sym-a pic-line" d="M14 66L58 20" />
      <path className="s-sym-e pic-line" d="M18 24L54 62" />
      <path className="s-sym-c pic-line" d="M100 66L144 20" />
      <path className="s-sym-b pic-line" d="M104 24L140 62" />
      <path className="s-sym-a pic-line" d="M68 40L90 40" />
      <path className="f-sym-a" d={head(90, 40, 22, 0)} />
      <circle className="f-sym-e" cx="124" cy="44" r="2.5" />
      <text className="pic-cap" x="37" y="90" textAnchor="middle">input</text>
      <text className="pic-cap" x="123" y="90" textAnchor="middle">output</text>
    </svg>
  )
}

export function LeftoverIsUnfixableErrorPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A target b above the line of reachable outputs. The best reachable output is directly below it and the gap between them is the error no input can remove" className="idea-svg">
      <path className="s-sym-c pic-line" d="M10 72L150 72" />
      <path className="s-sym-b pic-line" d="M104 72L104 26" />
      <path className="f-sym-b" d={head(104, 26, 0, -46)} />
      <path className="s-sym-c pic-line" d="M30 72L104 72" />
      <circle className="f-sym-c" cx="104" cy="72" r="3.5" />
      <circle className="f-sym-d" cx="104" cy="26" r="3.5" />
      <text className="t-sym-c pic-sym" x="14" y="88">reachable</text>
      <text className="t-sym-b pic-sym" x="112" y="52">left over</text>
      <text className="pic-cap" x="120" y="20" textAnchor="middle">b</text>
    </svg>
  )
}

export function ShortestSolutionHasNoNullPartPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="All solutions lie on a line parallel to the null direction. The shortest one is where that line crosses the row line" className="idea-svg">
      <path className="s-sym-a pic-line" d="M16 82L110 20" />
      <path className="s-sym-d pic-dash" d="M52 14L100 88" />
      <circle className="f-sym-d" cx="76" cy="51" r="4" />
      <circle className="f-sym-a" cx="76" cy="51" r="1.8" />
      <path className="s-sym-e pic-line" d="M120 76L142 40" />
      <path className="f-sym-e" d={head(142, 40, 22, -36)} />
      <text className="t-sym-a pic-sym" x="14" y="72">row line</text>
      <text className="t-sym-d pic-sym" x="84" y="64">shortest</text>
      <text className="t-sym-e pic-sym" x="126" y="86">null</text>
      <text className="pic-cap" x="46" y="94" textAnchor="middle">all solutions</text>
    </svg>
  )
}
