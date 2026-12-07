/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

// Colour slots of this lesson: sheet, fitted values and fitted curve = c; residual = b; coefficients = d; data = foreground.

export function OffTheSheetTakeTheClosestPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A sheet drawn as a slanted band, a point b above it, and the closest point on the sheet straight below b" className="idea-svg">
      <path className="f-sym-c" fillOpacity="0.2" d="M10 78L110 78L150 56L50 56Z" />
      <path className="s-sym-c pic-line" d="M10 78L110 78L150 56L50 56Z" />
      <path className="s-sym-b pic-line" d="M92 64L92 24" />
      <path className="f-sym-b" d={head(92, 24, 0, -40)} />
      <circle className="f-sym-c" cx="92" cy="66" r="3.5" />
      <circle cx="92" cy="22" r="3.5" fill="currentColor" />
      <text className="pic-sym" x="100" y="22" fill="currentColor">b</text>
      <text className="t-sym-c pic-sym" x="14" y="92">closest point</text>
      <text className="t-sym-b pic-sym" x="98" y="48">miss</text>
    </svg>
  )
}

export function NormalEquationsAreDotProductsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A two by two table of dot products of the columns with each other, next to a column of dot products of b with each column" className="idea-svg">
      <rect className="pic-rule" x="12" y="18" width="70" height="52" />
      <path className="pic-rule" d="M47 18V70M12 44H82" />
      <text className="t-sym-c pic-sym" x="29" y="36" textAnchor="middle">a1·a1</text>
      <text className="t-sym-c pic-sym" x="65" y="36" textAnchor="middle">a1·a2</text>
      <text className="t-sym-c pic-sym" x="29" y="62" textAnchor="middle">a2·a1</text>
      <text className="t-sym-c pic-sym" x="65" y="62" textAnchor="middle">a2·a2</text>
      <text className="pic-sym" x="92" y="48" fill="currentColor">x̂ =</text>
      <rect className="pic-rule" x="108" y="18" width="42" height="52" />
      <path className="pic-rule" d="M108 44H150" />
      <text className="pic-sym" x="129" y="36" textAnchor="middle" fill="currentColor">b·a1</text>
      <text className="pic-sym" x="129" y="62" textAnchor="middle" fill="currentColor">b·a2</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">overlaps of columns, and how b reads them</text>
    </svg>
  )
}

export function MissesBalanceWithAnInterceptPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Pink bars above and below a baseline whose lengths cancel: one long bar below balances two short bars above" className="idea-svg">
      <path className="pic-rule" d="M10 50H150" />
      <path className="s-sym-b pic-line" d="M40 50V34M70 50V30M110 50V86" />
      <circle cx="40" cy="34" r="3" fill="currentColor" />
      <circle cx="70" cy="30" r="3" fill="currentColor" />
      <circle cx="110" cy="86" r="3" fill="currentColor" />
      <text className="t-sym-b pic-sym" x="48" y="30">+</text>
      <text className="t-sym-b pic-sym" x="78" y="26">+</text>
      <text className="t-sym-b pic-sym" x="118" y="82">−</text>
      <text className="pic-cap" x="130" y="40" textAnchor="middle">sum = 0</text>
    </svg>
  )
}

export function AnyOtherFitPaysExtraPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A bowl with one lowest point, the minimum miss, and another point higher up on the bowl, which pays the minimum plus an extra bill" className="idea-svg">
      <path className="s-sym-d pic-line" d="M18 20Q80 140 142 20" />
      <circle className="f-sym-c" cx="80" cy="80" r="3.5" />
      <path className="pic-dash" d="M24 80H136" />
      <circle className="f-sym-d" cx="116" cy="50" r="3.5" />
      <path className="s-sym-b pic-line" d="M116 80V54" />
      <text className="t-sym-c pic-sym" x="80" y="94" textAnchor="middle">minimum</text>
      <text className="t-sym-b pic-sym" x="122" y="70">extra</text>
    </svg>
  )
}

export function SquaresAreTheGaussianGuessPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A bell curve of noise. Taking minus the logarithm of the bell curve gives a parabola, a squared miss" className="idea-svg">
      <path className="pic-rule" d="M10 80H150" />
      <path className="pic-line" stroke="currentColor" d="M14 80C40 80 56 78 66 56C74 36 78 28 80 28C82 28 86 36 94 56C104 78 120 80 146 80" />
      <text className="pic-cap" x="80" y="16" textAnchor="middle">noise is bell shaped</text>
      <text className="pic-sym" x="80" y="94" textAnchor="middle" fill="currentColor">−log of bell ∝ miss²</text>
    </svg>
  )
}

export function SquaresLetOnePointShoutPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A number line with four points close together and one far to the right. The median stays inside the group while the mean is dragged far toward the lone point" className="idea-svg">
      <path className="pic-rule" d="M10 60H150" />
      {[24, 30, 30, 36].map((x, i) => <circle key={i} cx={x} cy={52 - (x === 30 && i === 2 ? 8 : 0)} r="3.5" fill="currentColor" />)}
      <circle cx="140" cy="52" r="3.5" fill="currentColor" />
      <path className="pic-line" stroke="currentColor" d="M30 62V76" />
      <path className="s-sym-c pic-line" d="M84 62V76" />
      <text className="pic-sym" x="30" y="90" textAnchor="middle" fill="currentColor">median</text>
      <text className="t-sym-c pic-sym" x="84" y="90" textAnchor="middle">mean</text>
      <text className="pic-cap" x="140" y="40" textAnchor="middle">one shout</text>
    </svg>
  )
}

export function LinearInTheCoefficientsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Data points with a smooth curve through them, labelled with the columns one, t and t squared" className="idea-svg">
      <path className="pic-rule" d="M14 80H150M14 80V12" />
      <path className="s-sym-c pic-line" d="M18 70C50 20 90 20 146 62" />
      {[[30, 52], [60, 34], [92, 34], [124, 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="currentColor" />)}
      <text className="t-sym-c pic-sym" x="80" y="94" textAnchor="middle">columns 1, t, t²</text>
    </svg>
  )
}

export function ParallelColumnsSwingCoefficientsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two nearly parallel column arrows. Reaching a point just off their direction needs a long walk forward along one and back along the other" className="idea-svg">
      <path className="s-sym-c pic-line" d="M14 72L118 38" />
      <path className="f-sym-c" d={head(118, 38, 104, -34)} />
      <path className="s-sym-c pic-line" d="M14 72L112 56" />
      <path className="f-sym-c" d={head(112, 56, 98, -16)} />
      <path className="s-sym-d pic-line" d="M14 72L112 56L134 42" />
      <circle cx="134" cy="42" r="3.5" fill="currentColor" />
      <text className="t-sym-c pic-sym" x="40" y="42">a1</text>
      <text className="t-sym-c pic-sym" x="64" y="82">a2</text>
      <text className="pic-cap" x="120" y="86" textAnchor="middle">long walk, small move</text>
    </svg>
  )
}
