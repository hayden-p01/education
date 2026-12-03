/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

export function SolvingFindsTheRecipePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The target b is reached from the origin by walking along the first column and then along the second column: the weights are the recipe" className="idea-svg">
      <path className="s-sym-a pic-line" d="M20 80L80 62" />
      <path className="f-sym-a" d={head(80, 62, 60, -18)} />
      <path className="s-sym-b pic-line" d="M80 62L125 24" />
      <path className="f-sym-b" d={head(125, 24, 45, -38)} />
      <path className="s-sym-c pic-dash" d="M20 80L125 24" />
      <circle className="f-sym-c" cx="125" cy="24" r="3.5" />
      <text className="t-sym-a pic-sym" x="36" y="70">x1 a1</text>
      <text className="t-sym-b pic-sym" x="108" y="56">x2 a2</text>
      <text className="t-sym-c pic-sym" x="108" y="18">b</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">which weights build b?</text>
    </svg>
  )
}

export function LinesCrossColumnsCombinePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Left: two lines cross at the solution. Right: two column arrows combine to reach the target. Both pictures give the same weights" className="idea-svg">
      <path className="pic-rule" d="M80 8V80" />
      <path className="s-sym-a pic-line" d="M10 80L70 20" />
      <path className="s-sym-b pic-line" d="M10 30L70 80" />
      <circle className="f-sym-d" cx="37" cy="53" r="3.5" />
      <path className="s-sym-a pic-line" d="M100 80L130 70" />
      <path className="f-sym-a" d={head(130, 70, 30, -10)} />
      <path className="s-sym-b pic-line" d="M100 80L118 40" />
      <path className="f-sym-b" d={head(118, 40, 18, -40)} />
      <path className="s-sym-c pic-dash" d="M100 80L148 30" />
      <circle className="f-sym-c" cx="148" cy="30" r="3.5" />
      <text className="pic-cap" x="40" y="94" textAnchor="middle">rows cross</text>
      <text className="pic-cap" x="122" y="94" textAnchor="middle">columns combine</text>
    </svg>
  )
}

export function OneNoneOrInfinitePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two lines in a plane either cross once, run parallel and never meet, or lie on top of each other" className="idea-svg">
      <path className="pic-rule" d="M54 12V76M107 12V76" />
      <path className="s-sym-a pic-line" d="M8 70L46 18" />
      <path className="s-sym-b pic-line" d="M8 24L46 66" />
      <circle className="f-sym-d" cx="26" cy="46" r="3" />
      <path className="s-sym-a pic-line" d="M62 66L98 22" />
      <path className="s-sym-b pic-line" d="M62 78L98 34" />
      <path className="s-sym-a pic-line" d="M116 70L152 20" />
      <path className="s-sym-b pic-dash" d="M116 70L152 20" />
      <text className="pic-cap" x="27" y="92" textAnchor="middle">one</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">none</text>
      <text className="pic-cap" x="134" y="92" textAnchor="middle">infinitely many</text>
    </svg>
  )
}

export function InverseUndoesTheMapPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The matrix carries the input x to the output b along the top arrow, and the inverse carries b back to x along the bottom arrow" className="idea-svg">
      <circle className="f-sym-d" cx="28" cy="50" r="4" />
      <circle className="f-sym-c" cx="132" cy="50" r="4" />
      <path className="s-sym-a pic-line" d="M40 38H112" />
      <path className="f-sym-a" d={head(114, 38, 1, 0, 6)} />
      <path className="s-sym-b pic-line" d="M120 62H48" />
      <path className="f-sym-b" d={head(46, 62, -1, 0, 6)} />
      <text className="t-sym-a pic-sym" x="76" y="32">A</text>
      <text className="t-sym-b pic-sym" x="68" y="78">A⁻¹</text>
      <text className="t-sym-d pic-sym" x="22" y="72">x</text>
      <text className="t-sym-c pic-sym" x="126" y="72">b</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">play the map backwards</text>
    </svg>
  )
}

export function EliminationKeepsTheCrossingPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="One line pivots about the crossing point into a horizontal line, and the crossing point does not move" className="idea-svg">
      <path className="s-sym-b pic-dash" d="M30 30L130 70" />
      <path className="s-sym-a pic-line" d="M30 78L130 22" />
      <path className="s-sym-b pic-line" d="M30 50H130" />
      <circle className="f-sym-d" cx="80" cy="50" r="4" />
      <text className="t-sym-d pic-sym" x="86" y="44">x</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">the line pivots, the crossing stays</text>
    </svg>
  )
}

export function PivotsCountNewDirectionsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two independent column arrows span a flat sheet, and a third column that lies in the sheet adds no new direction" className="idea-svg">
      <path className="pic-rule" d="M28 72L88 56L128 24L68 40Z" />
      <path className="s-sym-a pic-line" d="M28 72L88 56" />
      <path className="f-sym-a" d={head(88, 56, 60, -16)} />
      <path className="s-sym-b pic-line" d="M28 72L68 40" />
      <path className="f-sym-b" d={head(68, 40, 40, -32)} />
      <path className="pic-rule" strokeWidth="1.8" strokeDasharray="4 3" d="M28 72L128 24" />
      <text className="t-sym-a pic-sym" x="92" y="68">a1</text>
      <text className="t-sym-b pic-sym" x="52" y="34">a2</text>
      <text className="pic-cap" x="152" y="14" textAnchor="end">a3 adds nothing</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">2 pivots, 1 free column</text>
    </svg>
  )
}

export function SolutionsAreAShiftedNullSpacePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The solutions form a line through one particular solution xp, parallel to the line of inputs that the map sends to zero" className="idea-svg">
      <path className="s-sym-e pic-dash" d="M14 74L136 36" />
      <path className="s-sym-d pic-line" d="M24 92L146 54" />
      <circle className="f-sym-e" cx="30" cy="69" r="3" />
      <circle className="f-sym-d" cx="64" cy="76" r="4" />
      <path className="s-sym-e pic-line" d="M64 76L96 66" />
      <path className="f-sym-e" d={head(96, 66, 32, -10)} />
      <text className="t-sym-e pic-sym" x="26" y="60">0</text>
      <text className="t-sym-d pic-sym" x="56" y="70">xp</text>
      <text className="t-sym-e pic-sym" x="98" y="60">v</text>
      <text className="pic-cap" x="116" y="90" textAnchor="middle">all solutions</text>
    </svg>
  )
}

export function LuIsSavedEliminationPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A matrix A equals a lower triangular L holding the multipliers times an upper triangular U holding the pivots" className="idea-svg">
      <rect className="pic-rule" x="10" y="26" width="32" height="32" />
      <text className="pic-mono" x="52" y="46" fill="currentColor">=</text>
      <rect className="pic-rule" x="64" y="26" width="32" height="32" />
      <path className="f-sym-a" fillOpacity="0.45" d="M64 26V58H96Z" />
      <rect className="pic-rule" x="112" y="26" width="32" height="32" />
      <path className="f-sym-b" fillOpacity="0.45" d="M112 26H144V58Z" />
      <text className="pic-sym" x="26" y="74" textAnchor="middle" fill="currentColor">A</text>
      <text className="t-sym-a pic-sym" x="80" y="74" textAnchor="middle">L</text>
      <text className="t-sym-b pic-sym" x="128" y="74" textAnchor="middle">U</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">multipliers times pivots</text>
    </svg>
  )
}
