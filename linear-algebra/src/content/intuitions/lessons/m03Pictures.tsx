type M = readonly [number, number, number, number]

/** Path of the grid lines x = 0..n and y = 0..n after the matrix, drawn from origin (ox, oy), `s` px per unit (y flips). */
function grid(ox: number, oy: number, s: number, m: M, n = 3): string {
  const p = (x: number, y: number) => `${(ox + s * (m[0] * x + m[1] * y)).toFixed(1)} ${(oy - s * (m[2] * x + m[3] * y)).toFixed(1)}`
  let d = ''
  for (let k = 0; k <= n; k++) d += `M${p(k, 0)}L${p(k, n)}M${p(0, k)}L${p(n, k)}`
  return d
}

/** Corners of the grid cell with lower-left corner (i, j) after the matrix, as a closed path. */
function cell(ox: number, oy: number, s: number, m: M, i: number, j: number): string {
  const p = (x: number, y: number) => `${(ox + s * (m[0] * x + m[1] * y)).toFixed(1)} ${(oy - s * (m[2] * x + m[3] * y)).toFixed(1)}`
  return `M${p(i, j)}L${p(i + 1, j)}L${p(i + 1, j + 1)}L${p(i, j + 1)}Z`
}

const I: M = [1, 0, 0, 1]

/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

export function DetIsAreaScalePicture() {
  const W: M = [1.2, 0.5, 0, 1.3]
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A square grid with one cell shaded, and the same grid after a matrix, where every cell is the same larger parallelogram and the shaded cell grew by the same factor" className="idea-svg">
      <path className="pic-rule" d={grid(12, 72, 14, I)} />
      <path className="f-sym-d" d={cell(12, 72, 14, I, 1, 1)} opacity="0.55" />
      <path className="s-sym-c pic-line" d="M62 46H84" />
      <path className="f-sym-c" d={head(85, 46, 1, 0, 6)} />
      <path className="pic-rule" d={grid(94, 76, 14, W)} />
      <path className="f-sym-c" d={cell(94, 76, 14, W, 1, 1)} opacity="0.55" />
      <text className="pic-cap" x="80" y="94" textAnchor="middle">same factor everywhere</text>
    </svg>
  )
}

export function SignIsOrientationPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Left: the arrow a1 pointing right and a2 pointing up, a counter-clockwise turn from a1 to a2, so the page is kept. Right: a1 pointing right and a2 pointing down, a clockwise turn, so the page is mirrored" className="idea-svg">
      <path className="pic-rule" d="M80 6V78" />
      <path className="s-sym-a pic-line" d="M16 56H54" />
      <path className="f-sym-a" d={head(54, 56, 1, 0)} />
      <path className="s-sym-b pic-line" d="M16 56V18" />
      <path className="f-sym-b" d={head(16, 18, 0, -1)} />
      <path className="s-sym-c pic-dash" d="M34 56A18 18 0 0 0 16 38" />
      <text className="t-sym-a pic-sym" x="58" y="60">a1</text>
      <text className="t-sym-b pic-sym" x="22" y="22">a2</text>
      <path className="s-sym-a pic-line" d="M98 40H136" />
      <path className="f-sym-a" d={head(136, 40, 1, 0)} />
      <path className="s-sym-b pic-line" d="M98 40V78" />
      <path className="f-sym-b" d={head(98, 78, 0, 1)} />
      <path className="s-sym-c pic-dash" d="M116 40A18 18 0 0 1 98 58" />
      <text className="t-sym-a pic-sym" x="140" y="44">a1</text>
      <text className="t-sym-b pic-sym" x="104" y="82">a2</text>
      <text className="pic-cap" x="38" y="94" textAnchor="middle">kept</text>
      <text className="pic-cap" x="120" y="94" textAnchor="middle">mirrored</text>
    </svg>
  )
}

export function ZeroMeansSquashedPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A square whose diagonal line of inputs, drawn in amber, is crushed to a single point on a green line that is all the matrix can reach" className="idea-svg">
      <path className="pic-rule" d="M14 30H62V78H14Z" />
      <path className="s-sym-e pic-line" d="M22 70L54 38" />
      <path className="s-sym-c pic-line" d="M84 76L148 36" />
      <circle className="f-sym-e" cx="118" cy="55" r="4" />
      <path className="s-sym-c pic-line" d="M64 54H80" />
      <path className="f-sym-c" d={head(81, 54, 1, 0, 5)} />
      <text className="pic-cap" x="80" y="94" textAnchor="middle">a line becomes a point</text>
    </svg>
  )
}

export function ScaleFactorsMultiplyPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A unit square, then a rectangle of area 2 after the first map, then a rectangle of area 6 after the second map, so the factors 2 and 3 multiply" className="idea-svg">
      <path className="s-sym-d pic-line" d="M12 66H26V52H12Z" />
      <path className="s-sym-c pic-line" d="M60 66H88V52H60Z" />
      <path className="s-sym-c pic-line" d="M122 66H150V24H122Z" />
      <path className="s-sym-b pic-line" d="M30 58H50" />
      <path className="f-sym-b" d={head(51, 58, 1, 0, 5)} />
      <path className="s-sym-a pic-line" d="M92 58H112" />
      <path className="f-sym-a" d={head(113, 58, 1, 0, 5)} />
      <text className="t-sym-b pic-sym" x="40" y="48" textAnchor="middle">x2</text>
      <text className="t-sym-a pic-sym" x="102" y="48" textAnchor="middle">x3</text>
      <text className="pic-cap" x="19" y="78" textAnchor="middle">1</text>
      <text className="pic-cap" x="74" y="78" textAnchor="middle">2</text>
      <text className="pic-cap" x="136" y="78" textAnchor="middle">6</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">factors multiply</text>
    </svg>
  )
}

export function ShearsKeepAreaPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A rectangle and the same rectangle sheared into a parallelogram with the same base and the same height, so the area is the same" className="idea-svg">
      <path className="pic-rule" d="M80 6V78" />
      <path className="s-sym-d pic-line" d="M14 70H62V34H14Z" />
      <path className="s-sym-c pic-line" d="M92 70H134L146 34H104Z" />
      <path className="s-sym-e pic-dash" d="M104 34V70" />
      <text className="pic-cap" x="80" y="94" textAnchor="middle">same base, same height</text>
    </svg>
  )
}

export function AreaHidesShapePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A round disc and a long thin needle that cover the same area but have very different shapes" className="idea-svg">
      <circle className="s-sym-c pic-line" cx="34" cy="48" r="17" />
      <path className="s-sym-c pic-line" d="M72 46H150V50H72Z" />
      <text className="pic-cap" x="34" y="78" textAnchor="middle">round</text>
      <text className="pic-cap" x="111" y="68" textAnchor="middle">needle</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">same area, other shape</text>
    </svg>
  )
}
