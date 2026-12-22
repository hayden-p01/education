/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

type P = [number, number]
/** Polygon path through points given relative to a centre, after turning by `deg` (screen turn, clockwise when positive) and an optional horizontal flip. */
function poly(pts: P[], cx: number, cy: number, deg = 0, flip = false): string {
  const t = (deg * Math.PI) / 180
  const c = Math.cos(t)
  const s = Math.sin(t)
  return (
    pts
      .map(([x, y], i) => {
        const fx = flip ? -x : x
        return `${i ? 'L' : 'M'}${(cx + fx * c - y * s).toFixed(1)} ${(cy + fx * s + y * c).toFixed(1)}`
      })
      .join('') + 'Z'
  )
}

// Colour slots of lesson 08: the columns of Q (the ruler set) = a (teal); coordinates read by the rulers and the numbers of R = d (violet);
// the shadow being removed = c (green); the leftover before scaling = b (pink); everything else is neutral.

export function OrthogonalIsARigidMovePicture() {
  const sq: P[] = [[-14, -14], [14, -14], [14, 14], [-14, 14]]
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A unit square on the left and the same square turned on the right. Its side lengths and corner angles are unchanged, only its direction differs" className="idea-svg">
      <path className="pic-line" stroke="currentColor" fill="none" d={poly(sq, 36, 46)} />
      <path className="pic-line" stroke="currentColor" fill="none" d={poly(sq, 122, 46, 30)} />
      <circle fill="currentColor" cx="22" cy="32" r="2.5" />
      <path className="pic-dash" stroke="currentColor" d="M62 46L96 46" />
      <path fill="currentColor" d={head(96, 46, 34, 0)} />
      <text className="pic-cap" x="79" y="40" textAnchor="middle">turn</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">nothing stretches or shears</text>
    </svg>
  )
}

export function ColumnsAreAPerpendicularRulerSetPicture() {
  const t = (20 * Math.PI) / 180
  const u: P = [Math.cos(t), -Math.sin(t)]
  const v: P = [-Math.sin(t), -Math.cos(t)]
  const o: P = [36, 74]
  const at = (p: P, k: number): P => [o[0] + p[0] * k, o[1] + p[1] * k]
  const e1 = at(u, 38)
  const e2 = at(v, 38)
  const m = (a: P, b: P, k: number) => `${(o[0] + (a[0] + b[0]) * k).toFixed(1)} ${(o[1] + (a[1] + b[1]) * k).toFixed(1)}`
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two perpendicular unit arrows q1 and q2 with a right angle mark, next to a two by two table of dot products that reads 1, 0, 0, 1 like the identity" className="idea-svg">
      <path className="s-sym-a pic-line" d={`M${o[0]} ${o[1]}L${e1[0].toFixed(1)} ${e1[1].toFixed(1)}`} />
      <path className="f-sym-a" d={head(e1[0], e1[1], u[0], u[1])} />
      <path className="s-sym-a pic-line" d={`M${o[0]} ${o[1]}L${e2[0].toFixed(1)} ${e2[1].toFixed(1)}`} />
      <path className="f-sym-a" d={head(e2[0], e2[1], v[0], v[1])} />
      <path className="pic-rule" d={`M${at(u, 9)[0].toFixed(1)} ${at(u, 9)[1].toFixed(1)}L${m(u, v, 9)}L${at(v, 9)[0].toFixed(1)} ${at(v, 9)[1].toFixed(1)}`} />
      <text className="t-sym-a pic-sym" x={e1[0] + 4} y={e1[1] + 4}>q₁</text>
      <text className="t-sym-a pic-sym" x={e2[0] - 18} y={e2[1] + 4}>q₂</text>
      <rect className="pic-rule" x="102" y="26" width="46" height="40" />
      <path className="pic-rule" d="M125 26V66M102 46H148" />
      <text className="t-sym-a pic-sym" x="113" y="42" textAnchor="middle">1</text>
      <text className="pic-sym" x="137" y="42" textAnchor="middle" fill="currentColor">0</text>
      <text className="pic-sym" x="113" y="62" textAnchor="middle" fill="currentColor">0</text>
      <text className="t-sym-a pic-sym" x="137" y="62" textAnchor="middle">1</text>
      <text className="pic-cap" x="125" y="20" textAnchor="middle">QᵀQ</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">unit length, right angles: QᵀQ = I</text>
    </svg>
  )
}

export function TurnOrMirrorPicture() {
  const tri: P[] = [[-10, 12], [10, 12], [-10, -14]]
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Left: a small triangle and a turned copy of it, with its marked corner still on the same side. Right: a triangle and its mirror image across a dashed line, with the marked corner on the other side" className="idea-svg">
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.8" d={poly(tri, 22, 46)} />
      <circle fill="currentColor" cx="12" cy="32" r="2.8" />
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.8" d={poly(tri, 66, 46, 50)} />
      <circle fill="currentColor" cx="70.3" cy="29.3" r="2.8" />
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.8" d={poly(tri, 100, 46)} />
      <circle fill="currentColor" cx="90" cy="32" r="2.8" />
      <path className="pic-dash" stroke="currentColor" d="M116 18L116 74" />
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.8" d={poly(tri, 132, 46, 0, true)} />
      <circle fill="currentColor" cx="142" cy="32" r="2.8" />
      <text className="pic-cap" x="44" y="86" textAnchor="middle">turn: det +1</text>
      <text className="pic-cap" x="116" y="86" textAnchor="middle">mirror: det −1</text>
    </svg>
  )
}

export function TransposeReadsTheCoordinatesPicture() {
  const t = (30 * Math.PI) / 180
  const u: P = [Math.cos(t), -Math.sin(t)]
  const v: P = [-Math.sin(t), -Math.cos(t)]
  const o: P = [64, 72]
  const at = (p: P, k: number): P => [o[0] + p[0] * k, o[1] + p[1] * k]
  const e1 = at(u, 46)
  const e2 = at(v, 46)
  const f1 = at(u, 1.2 * 40)
  const f2 = at(v, 0.6 * 40)
  const b: P = [o[0] + 40 * (1.2 * u[0] + 0.6 * v[0]), o[1] + 40 * (1.2 * u[1] + 0.6 * v[1])]
  const L = (p: P) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="An arrow b with dashed perpendicular drops onto two perpendicular rulers q1 and q2. The two drops read 1.2 and 0.6, the coordinates of b" className="idea-svg">
      <path className="s-sym-a pic-line" d={`M${L(o)}L${L(e1)}`} />
      <path className="s-sym-a pic-line" d={`M${L(o)}L${L(e2)}`} />
      <path className="pic-dash" stroke="currentColor" d={`M${L(b)}L${L(f1)}M${L(b)}L${L(f2)}`} />
      <path className="pic-line" stroke="currentColor" d={`M${L(o)}L${L(b)}`} />
      <path fill="currentColor" d={head(b[0], b[1], b[0] - o[0], b[1] - o[1])} />
      <text className="t-sym-a pic-sym" x={e1[0] + 3} y={e1[1] - 3}>q₁</text>
      <text className="t-sym-a pic-sym" x={e2[0] - 16} y={e2[1] + 3}>q₂</text>
      <text fill="currentColor" className="pic-sym" x={b[0] + 4} y={b[1] - 3}>b</text>
      <text className="t-sym-d pic-sym" x={f1[0] + 6} y={f1[1] + 15}>1.2</text>
      <text className="t-sym-d pic-sym" x={f2[0] - 22} y={f2[1] + 12}>0.6</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">coordinates = dot products</text>
    </svg>
  )
}

export function StraightenByRemovingShadowsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="An arrow a2 slanted above a first ruler q1. Its green shadow lies along q1, and the pink leftover stands at a right angle from the foot of the shadow up to the tip of a2. A teal second ruler q2 stands at a right angle to q1" className="idea-svg">
      <path className="s-sym-c pic-line" strokeWidth="5" d="M24 74L92 74" />
      <path className="s-sym-a pic-line" d="M24 74L58 74" />
      <path className="f-sym-a" d={head(58, 74, 34, 0)} />
      <path className="s-sym-a pic-line" d="M24 74L24 40" />
      <path className="f-sym-a" d={head(24, 40, 0, -34)} />
      <path className="pic-line" stroke="currentColor" d="M24 74L92 36" />
      <path fill="currentColor" d={head(92, 36, 68, -38)} />
      <path className="s-sym-b pic-line" d="M92 74L92 40" />
      <path className="f-sym-b" d={head(92, 40, 0, -34)} />
      <path className="pic-rule" d="M84 74L84 66L92 66" />
      <text className="t-sym-a pic-sym" x="40" y="68">q₁</text>
      <text className="t-sym-a pic-sym" x="12" y="38">q₂</text>
      <text fill="currentColor" className="pic-sym" x="64" y="40">a₂</text>
      <text className="t-sym-c pic-sym" x="48" y="90">shadow</text>
      <text className="t-sym-b pic-sym" x="100" y="60">leftover</text>
    </svg>
  )
}

export function QrIsTheBookkeepingPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The equation A equals Q times R drawn as three squares. A is plain, Q is teal, and R is violet with only its upper triangle filled, because the entries below the diagonal are zero" className="idea-svg">
      <rect className="pic-rule" x="8" y="24" width="34" height="34" />
      <text fill="currentColor" className="pic-sym" x="25" y="46" textAnchor="middle">A</text>
      <text fill="currentColor" className="pic-sym" x="52" y="46" textAnchor="middle">=</text>
      <rect className="s-sym-a f-sym-a" fillOpacity="0.18" strokeWidth="1.4" x="62" y="24" width="34" height="34" />
      <text className="t-sym-a pic-sym" x="79" y="46" textAnchor="middle">Q</text>
      <rect className="pic-rule" x="108" y="24" width="34" height="34" />
      <path className="s-sym-d f-sym-d" fillOpacity="0.25" strokeWidth="1.4" d="M108 24L142 24L142 58Z" />
      <text className="t-sym-d pic-sym" x="132" y="38" textAnchor="middle">R</text>
      <text className="t-sym-a pic-cap" x="79" y="72" textAnchor="middle">rulers</text>
      <text className="t-sym-d pic-cap" x="125" y="72" textAnchor="middle">receipt</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">columns of A, read in the rulers</text>
    </svg>
  )
}

export function QrMakesLeastSquaresABackSubstitutionPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The system R times x-hat equals Q-transpose b. R is a violet triangle, and an arrow beside it points upward from the last row to the first, meaning solve from the bottom row up" className="idea-svg">
      <rect className="pic-rule" x="14" y="16" width="42" height="42" />
      <path className="s-sym-d f-sym-d" fillOpacity="0.25" strokeWidth="1.4" d="M14 16L56 16L56 58Z" />
      <text className="t-sym-d pic-sym" x="44" y="30" textAnchor="middle">R</text>
      <rect className="s-sym-d" fill="none" strokeWidth="1.4" x="66" y="16" width="12" height="42" />
      <text className="t-sym-d pic-sym" x="72" y="12" textAnchor="middle">x̂</text>
      <text fill="currentColor" className="pic-sym" x="88" y="40" textAnchor="middle">=</text>
      <rect className="s-sym-d" fill="none" strokeWidth="1.4" x="98" y="16" width="12" height="42" />
      <text className="t-sym-d pic-sym" x="104" y="12" textAnchor="middle">Qᵀb</text>
      <path className="pic-line" stroke="currentColor" d="M134 60L134 20" />
      <path fill="currentColor" d={head(134, 20, 0, -40)} />
      <text className="pic-cap" x="80" y="82" textAnchor="middle">solve from the last row up</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">no AᵀA, so no squared trouble</text>
    </svg>
  )
}

export function TurnOrderMattersPicture() {
  const book: P[] = [[-7, -12], [7, -12], [7, 12], [-7, 12]]
  const flat: P[] = [[-12, -7], [12, -7], [12, 7], [-12, 7]]
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A book on the left is turned about x then z to reach the upper book, which stands upright, and turned about z then x to reach the lower book, which lies flat. The two ends differ" className="idea-svg">
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.8" d={poly(book, 20, 46)} />
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.8" d={poly(book, 130, 24)} />
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.8" d={poly(flat, 130, 74)} />
      <path className="pic-dash" stroke="currentColor" d="M36 40L100 26" />
      <path fill="currentColor" d={head(100, 26, 64, -14)} />
      <path className="pic-dash" stroke="currentColor" d="M36 52L98 70" />
      <path fill="currentColor" d={head(98, 70, 62, 18)} />
      <text className="pic-cap" x="68" y="26" textAnchor="middle">x then z</text>
      <text className="pic-cap" x="68" y="76" textAnchor="middle">z then x</text>
      <text className="pic-cap" x="80" y="97" textAnchor="middle">same two turns, different end</text>
    </svg>
  )
}

export function ThreeNumbersAreEnoughPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A sphere with an arrow from its centre to a point on its surface, the axis, and a small curved arrow around the axis, the angle. Two numbers choose the point on the sphere and one number is the angle" className="idea-svg">
      <circle className="pic-rule" cx="80" cy="46" r="34" strokeWidth="1.4" />
      <path className="pic-dash" stroke="currentColor" fill="none" d="M46 46C46 56 62 62 80 62C98 62 114 56 114 46" />
      <path className="pic-line" stroke="currentColor" d="M80 46L102 22" />
      <path fill="currentColor" d={head(102, 22, 22, -24)} />
      <circle fill="currentColor" cx="102" cy="22" r="2.5" />
      <path className="pic-line" stroke="currentColor" fill="none" strokeWidth="1.6" d="M88 30C98 28 112 34 112 40" />
      <path fill="currentColor" d={head(112, 40, 0, 6)} />
      <text className="pic-cap" x="116" y="20">axis</text>
      <text className="pic-cap" x="118" y="46">angle</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">axis: 2 numbers, angle: 1</text>
    </svg>
  )
}
