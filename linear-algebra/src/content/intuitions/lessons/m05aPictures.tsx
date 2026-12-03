/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

export function ColumnSpaceIsTheReachPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two column arrows from the origin; every mix of them fills a flat sheet through the origin, which is the column space" className="idea-svg">
      <path className="f-sym-c" fillOpacity="0.2" d="M20 76L96 62L142 26L66 40Z" />
      <path className="pic-rule" d="M20 76L96 62L142 26L66 40Z" />
      <path className="s-sym-a pic-line" d="M20 76L84 64" />
      <path className="f-sym-a" d={head(84, 64, 64, -12)} />
      <path className="s-sym-b pic-line" d="M20 76L58 46" />
      <path className="f-sym-b" d={head(58, 46, 38, -30)} />
      <text className="t-sym-a pic-sym" x="76" y="78">a1</text>
      <text className="t-sym-b pic-sym" x="40" y="42">a2</text>
      <text className="t-sym-c pic-sym" x="110" y="34">C(A)</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">all mixes of the columns</text>
    </svg>
  )
}

export function SolvableMeansOnTheSheetPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A target on the sheet of reachable outputs has a solution; a target hanging above the sheet has none" className="idea-svg">
      <path className="f-sym-c" fillOpacity="0.2" d="M14 78L96 70L146 40L64 48Z" />
      <path className="pic-rule" d="M14 78L96 70L146 40L64 48Z" />
      <circle className="f-sym-c" cx="62" cy="64" r="4" />
      <path className="s-sym-c pic-dash" d="M112 56V22" />
      <circle cx="112" cy="22" r="4" fill="var(--surface)" strokeWidth="2" className="s-sym-c" />
      <circle cx="112" cy="56" r="2.5" className="f-sym-c" />
      <text className="t-sym-c pic-sym" x="70" y="68">b</text>
      <text className="t-sym-c pic-sym" x="122" y="26">b</text>
      <text className="pic-cap" x="40" y="92" textAnchor="middle">on the sheet</text>
      <text className="pic-cap" x="124" y="92" textAnchor="middle">off the sheet</text>
    </svg>
  )
}

export function FewArrowsCannotFillPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two arrows span only a flat sheet inside a box that stands for all of three-dimensional space, so most of the space is out of reach" className="idea-svg">
      <path className="pic-rule" d="M24 22H112V80H24Z M112 22L144 8V66L112 80 M24 22L56 8H144" strokeDasharray="3 3" />
      <path className="f-sym-c" fillOpacity="0.22" d="M30 62L100 62L128 40L58 40Z" />
      <path className="s-sym-a pic-line" d="M30 62L92 62" />
      <path className="f-sym-a" d={head(92, 62, 62, 0)} />
      <path className="s-sym-b pic-line" d="M30 62L52 44" />
      <path className="f-sym-b" d={head(52, 44, 22, -18)} />
      <text className="pic-cap" x="80" y="94" textAnchor="middle">2 arrows, 3 dimensions</text>
    </svg>
  )
}

export function EliminationKeepsColumnRelationsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Before and after elimination the three column arrows point in different directions, but the third is the sum of the first two in both pictures" className="idea-svg">
      <path className="pic-rule" d="M80 10V78" />
      <path className="s-sym-a pic-line" d="M12 66L44 54" />
      <path className="f-sym-a" d={head(44, 54, 32, -12)} />
      <path className="s-sym-b pic-line" d="M12 66L26 36" />
      <path className="f-sym-b" d={head(26, 36, 14, -30)} />
      <path className="pic-dash s-sym-c" d="M12 66L58 24" />
      <path className="s-sym-a pic-line" d="M96 66L136 66" />
      <path className="f-sym-a" d={head(136, 66, 40, 0)} />
      <path className="s-sym-b pic-line" d="M96 66V30" />
      <path className="f-sym-b" d={head(96, 30, 0, -36)} />
      <path className="pic-dash s-sym-c" d="M96 66L136 30" />
      <text className="pic-cap" x="40" y="88" textAnchor="middle">A</text>
      <text className="pic-cap" x="118" y="88" textAnchor="middle">after elimination</text>
      <text className="pic-cap" x="80" y="97" textAnchor="middle">same dependency, new arrows</text>
    </svg>
  )
}

export function NullSpaceIsWhatTheMapForgetsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Every point on a line of inputs through the origin lands on the same single output point, so the map forgets where along that line the input was" className="idea-svg">
      <path className="s-sym-e pic-dash" d="M8 82L70 22" />
      <circle className="f-sym-d" cx="26" cy="65" r="4" />
      <circle className="f-sym-d" cx="52" cy="40" r="4" />
      <path className="s-sym-c pic-dash" d="M32 62L122 50M56 38L122 50" />
      <circle className="f-sym-c" cx="126" cy="50" r="5" />
      <text className="t-sym-e pic-sym" x="8" y="28">null line</text>
      <text className="t-sym-d pic-sym" x="32" y="76">x</text>
      <text className="t-sym-c pic-sym" x="118" y="40">Ax</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">one output, many inputs</text>
    </svg>
  )
}

export function NullVectorsAreColumnDependenciesPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The second column is twice the first, so minus two of the first plus one of the second is zero: the weights minus two and one form a null vector" className="idea-svg">
      <path className="s-sym-a pic-line" d="M16 62L62 44" />
      <path className="f-sym-a" d={head(62, 44, 46, -18)} />
      <path className="s-sym-b pic-line" d="M16 78L108 42" />
      <path className="f-sym-b" d={head(108, 42, 92, -36)} />
      <text className="t-sym-a pic-sym" x="40" y="38">a1</text>
      <text className="t-sym-b pic-sym" x="82" y="62">a2</text>
      <text className="t-sym-e pic-sym" x="100" y="22" textAnchor="middle">-2 a1 + a2 = 0</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">weights (-2, 1) are null</text>
    </svg>
  )
}

export function AmbiguityIsANullDirectionPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="All the inputs on the null line explain the data equally well; one extra equation, drawn as a second line, crosses the null line at a single point and removes the ambiguity" className="idea-svg">
      <path className="s-sym-e pic-line" d="M12 78L132 22" />
      <circle className="f-sym-d" cx="34" cy="68" r="3.5" />
      <circle className="f-sym-d" cx="70" cy="51" r="3.5" />
      <circle className="f-sym-d" cx="108" cy="33" r="3.5" />
      <path className="pic-dash s-sym-c" d="M60 14L96 80" />
      <circle cx="82" cy="55" r="5" fill="none" strokeWidth="2" className="s-sym-d" />
      <text className="t-sym-e pic-sym" x="14" y="60">same fit</text>
      <text className="t-sym-c pic-sym" x="102" y="76">new row</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">add an equation that sees it</text>
    </svg>
  )
}

export function KeptPlusCrushedPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Four input directions: two are carried onto output directions and two are crushed to zero, so 2 plus 2 equals 4" className="idea-svg">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={14 + i * 24} y="16" width="20" height="16" className={i < 2 ? 'f-sym-c' : 'f-sym-e'} fillOpacity="0.45" stroke="currentColor" strokeWidth="0.6" />
      ))}
      <path className="s-sym-c pic-line" d="M24 34L36 66M48 34L68 66" strokeWidth="1.5" />
      <path className="s-sym-e pic-dash" d="M72 34L120 66M96 34L120 66" />
      <circle className="f-sym-e" cx="124" cy="68" r="3" />
      <rect x="22" y="66" width="20" height="14" className="f-sym-c" fillOpacity="0.45" stroke="currentColor" strokeWidth="0.6" />
      <rect x="58" y="66" width="20" height="14" className="f-sym-c" fillOpacity="0.45" stroke="currentColor" strokeWidth="0.6" />
      <text className="t-sym-e pic-sym" x="130" y="72">0</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">2 kept + 2 crushed = 4</text>
    </svg>
  )
}
