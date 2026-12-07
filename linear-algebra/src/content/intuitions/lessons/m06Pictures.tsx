/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

// Colour slots of lesson 06: reference direction (a, u, a row w) = a, measured vector b neutral, projection and sheet = c,
// error = b (pink), coefficients and inputs = d, null space = e.

export function DotIsShadowTimesLengthPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="An arrow a along the horizontal and an arrow b above it. A dashed line drops from the tip of b onto a, and the shadow of b on a is marked in green" className="idea-svg">
      <path className="s-sym-a pic-line" d="M24 70L122 70" />
      <path className="f-sym-a" d={head(122, 70, 98, 0)} />
      <path className="pic-line" stroke="currentColor" d="M24 70L84 26" />
      <path fill="currentColor" d={head(84, 26, 60, -44)} />
      <path className="pic-dash" stroke="currentColor" d="M84 26L84 70" />
      <path className="s-sym-c pic-line" strokeWidth="4" d="M24 77L84 77" />
      <text className="t-sym-a pic-sym" x="128" y="68">a</text>
      <text fill="currentColor" className="pic-sym" x="90" y="26">b</text>
      <text className="t-sym-c pic-sym" x="38" y="92">shadow</text>
      <text className="pic-cap" x="80" y="13" textAnchor="middle">a·b = |a| × shadow</text>
    </svg>
  )
}

export function UnitVectorIsARulerPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A ruler laid along a unit vector u with ticks at 0, 1, 2 and 3. An arrow b drops straight down onto the ruler and reads 2" className="idea-svg">
      <path className="s-sym-a pic-line" d="M20 72L146 72" />
      {[20, 60, 100, 140].map((x) => (
        <path key={x} className="s-sym-a pic-line" strokeWidth="1.4" d={`M${x} 66L${x} 78`} />
      ))}
      <path className="s-sym-a pic-line" strokeWidth="4" d="M20 72L60 72" />
      <path className="pic-line" stroke="currentColor" d="M20 72L100 30" />
      <path fill="currentColor" d={head(100, 30, 80, -42)} />
      <path className="pic-dash" stroke="currentColor" d="M100 30L100 72" />
      <circle className="f-sym-c" cx="100" cy="72" r="3.5" />
      {['0', '1', '2', '3'].map((t, i) => (
        <text key={t} className="pic-cap" x={20 + 40 * i} y="90" textAnchor="middle">
          {t}
        </text>
      ))}
      <text className="t-sym-a pic-sym" x="32" y="62">u</text>
      <text fill="currentColor" className="pic-sym" x="106" y="30">b</text>
      <text className="t-sym-c pic-sym" x="106" y="62">reads 2</text>
    </svg>
  )
}

export function ProjectionIsTheClosestPointPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A point b above a line. The perpendicular foot p is the closest point on the line. Any other point on the line is farther away along a longer slanted segment" className="idea-svg">
      <path className="s-sym-a pic-line" d="M10 74L150 74" />
      <path className="pic-dash" stroke="currentColor" d="M80 24L128 74" />
      <path className="s-sym-b pic-line" d="M80 24L80 74" />
      <circle fill="currentColor" cx="80" cy="24" r="3.5" />
      <circle className="f-sym-c" cx="80" cy="74" r="4" />
      <circle fill="currentColor" cx="128" cy="74" r="2.5" />
      <text fill="currentColor" className="pic-sym" x="88" y="26">b</text>
      <text className="t-sym-c pic-sym" x="62" y="90">p</text>
      <text className="pic-cap" x="126" y="62" textAnchor="middle">longer</text>
      <text className="t-sym-b pic-sym" x="70" y="52" textAnchor="end">shortest</text>
    </svg>
  )
}

export function ProjectingTwiceChangesNothingPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A point b is dropped onto a line at p. Dropping p again lands on p itself, shown as a ring around p" className="idea-svg">
      <path className="s-sym-a pic-line" d="M10 74L150 74" />
      <path className="pic-dash" stroke="currentColor" d="M50 24L50 74" />
      <circle fill="currentColor" cx="50" cy="24" r="3.5" />
      <circle className="f-sym-c" cx="50" cy="74" r="4" />
      <circle className="s-sym-c" fill="none" strokeWidth="1.6" cx="50" cy="74" r="9" />
      <path className="s-sym-c pic-line" strokeWidth="1.6" d="M60 70Q104 52 112 70" />
      <path className="f-sym-c" d={head(112, 70, 6, 10)} />
      <text fill="currentColor" className="pic-sym" x="58" y="26">b</text>
      <text className="t-sym-c pic-sym" x="40" y="92">p</text>
      <text className="pic-cap" x="116" y="86" textAnchor="middle">again: stays put</text>
    </svg>
  )
}

export function BestMissIsPerpendicularPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A sheet drawn as a tilted plane. A point b above it is joined to its closest point on the sheet by a segment at a right angle to the whole sheet" className="idea-svg">
      <path className="f-sym-c" fillOpacity="0.2" d="M16 80L104 80L144 54L56 54Z" />
      <path className="s-sym-c" fill="none" strokeWidth="1.2" d="M16 80L104 80L144 54L56 54Z" />
      <path className="s-sym-b pic-line" d="M90 16L90 66" />
      <path className="f-sym-b" d={head(90, 66, 0, 50)} />
      <circle fill="currentColor" cx="90" cy="16" r="3.5" />
      <circle className="f-sym-c" cx="90" cy="68" r="3.5" />
      <path className="pic-rule" d="M82 62L90 59L98 62" />
      <text fill="currentColor" className="pic-sym" x="98" y="18">b</text>
      <text className="t-sym-b pic-sym" x="98" y="44">e</text>
      <text className="t-sym-c pic-sym" x="22" y="94">sheet</text>
    </svg>
  )
}

export function ProjectionComputesTheSplitPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="An arrow b splits into a green part along the column line, the projection, and a pink part at a right angle to it, the error that no input can fix" className="idea-svg">
      <path className="pic-dash" stroke="currentColor" d="M12 74L150 74" />
      <path className="s-sym-c pic-line" strokeWidth="3.4" d="M24 74L100 74" />
      <path className="f-sym-c" d={head(100, 74, 76, 0)} />
      <path className="s-sym-b pic-line" d="M100 74L100 30" />
      <path className="f-sym-b" d={head(100, 30, 0, -44)} />
      <path className="pic-line" stroke="currentColor" strokeWidth="1.6" d="M24 74L100 30" />
      <path fill="currentColor" d={head(100, 30, 76, -44)} />
      <path className="pic-rule" d="M92 74L92 66L100 66" />
      <text fill="currentColor" className="pic-sym" x="52" y="44">b</text>
      <text className="t-sym-c pic-sym" x="44" y="90">p = b_col</text>
      <text className="t-sym-b pic-sym" x="108" y="56">e = b_left</text>
    </svg>
  )
}

export function RowIsAStackOfLevelLinesPicture() {
  const d = [0.873, -0.489]
  const o = [36, 70]
  const lines = [0, 20, 40, 60].map((t) => {
    const cx = o[0] + t * d[0]
    const cy = o[1] + t * d[1]
    return `M${(cx - 11.7).toFixed(1)} ${(cy - 21).toFixed(1)}L${(cx + 11.7).toFixed(1)} ${(cy + 21).toFixed(1)}`
  })
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Parallel lines drawn across the plane, perpendicular to an arrow w, evenly spaced. The line through the origin, where the reading is zero, is amber" className="idea-svg">
      {lines.map((l, i) => (
        <path key={l} className={i === 0 ? 's-sym-e pic-line' : 'pic-line'} stroke={i === 0 ? undefined : 'currentColor'} strokeOpacity={i === 0 ? 1 : 0.5} strokeWidth={i === 0 ? 3 : 1.6} d={l} />
      ))}
      <path className="s-sym-a pic-line" d="M36 70L72 50" />
      <path className="f-sym-a" d={head(75.3, 48.2, 39.3, -22)} />
      <text className="t-sym-a pic-sym" x="80" y="58">w</text>
      <text className="t-sym-e pic-sym" x="12" y="46">0</text>
      <text className="pic-cap" x="156" y="94" textAnchor="end">value = sheets crossed</text>
    </svg>
  )
}

export function CosineKeepsOnlyDirectionPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A short arrow and a long arrow point the same way at the same angle from a teal reference arrow, so they have the same cosine however long they are" className="idea-svg">
      <path className="s-sym-a pic-line" d="M24 72L132 72" />
      <path className="f-sym-a" d={head(132, 72, 108, 0)} />
      <path className="pic-line" stroke="currentColor" d="M24 72L65 43.3" />
      <path fill="currentColor" d={head(65, 43.3, 41, -28.7)} />
      <path className="pic-line pic-dash" stroke="currentColor" d="M24 72L98 20.4" />
      <path className="s-sym-d pic-line" strokeWidth="1.4" d="M50 72A26 26 0 0 0 45.3 57.1" />
      <text className="t-sym-d pic-sym" x="54" y="66">θ</text>
      <text className="t-sym-a pic-sym" x="136" y="70">a</text>
      <text className="pic-cap" x="100" y="94" textAnchor="middle">same angle, same cosine</text>
    </svg>
  )
}

export function UnrelatedIsNearlyPerpendicularPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A reference arrow pointing up. Many unrelated teal vectors in high dimensions land almost exactly at a right angle to it, scattered in a narrow band around horizontal" className="idea-svg">
      <path className="pic-line" stroke="currentColor" d="M80 66L80 16" />
      <path fill="currentColor" d={head(80, 16, 0, -50)} />
      <path className="pic-rule" d="M80 66L28 66M80 66L132 66" />
      {[
        [30, 62], [36, 70], [26, 68], [132, 62], [126, 71], [136, 67], [44, 64], [118, 66],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} className="s-sym-a pic-line" strokeWidth="1.2" d={`M80 66L${x} ${y}`} />
      ))}
      <path className="pic-rule" d="M72 66L72 58L80 58" />
      <text className="pic-cap" x="80" y="90" textAnchor="middle">unrelated pairs sit near 90°</text>
    </svg>
  )
}
