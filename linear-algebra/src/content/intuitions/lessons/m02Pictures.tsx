type M = readonly [number, number, number, number]

/** Path of the grid lines x = 0..n and y = 0..n after the matrix, drawn from origin (ox, oy), `s` px per unit (y flips). */
function grid(ox: number, oy: number, s: number, m: M, n = 3): string {
  const p = (x: number, y: number) => `${(ox + s * (m[0] * x + m[1] * y)).toFixed(1)} ${(oy - s * (m[2] * x + m[3] * y)).toFixed(1)}`
  let d = ''
  for (let k = 0; k <= n; k++) d += `M${p(k, 0)}L${p(k, n)}M${p(0, k)}L${p(n, k)}`
  return d
}

const I: M = [1, 0, 0, 1]
const W: M = [1, -0.5, 0.5, 1]

/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

export function MatrixIsFunctionPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A square grid on the left and the same grid carried to a tilted grid on the right by one matrix" className="idea-svg">
      <path className="pic-rule" d={grid(14, 70, 16, I)} />
      <path className="s-sym-c pic-line" d="M68 48H92" />
      <path className="f-sym-c" d={head(93, 48, 1, 0, 6)} />
      <path className="s-sym-a pic-dash" d={grid(104, 70, 14, W)} />
      <text className="pic-cap" x="38" y="92" textAnchor="middle">every point</text>
      <text className="pic-cap" x="128" y="92" textAnchor="middle">moves</text>
    </svg>
  )
}

export function LinearKeepsGridStraightPicture() {
  const bent = (ox: number, oy: number) => {
    let d = ''
    for (let k = 0; k <= 3; k++) {
      d += `M${ox + 16 * k} ${oy}Q${ox + 16 * k + 9} ${oy - 24} ${ox + 16 * k} ${oy - 48}`
      d += `M${ox} ${oy - 16 * k}Q${ox + 24} ${oy - 16 * k - 9} ${ox + 48} ${oy - 16 * k}`
    }
    return d
  }
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Left: a grid whose lines stay straight, parallel and evenly spaced. Right: a grid whose lines bend, which no matrix can do" className="idea-svg">
      <path className="pic-rule" d="M80 6V78" />
      <path className="s-sym-a pic-dash" d={grid(10, 70, 14, W)} />
      <path className="s-sym-b pic-dash" d={bent(98, 70)} />
      <text className="pic-cap" x="40" y="92" textAnchor="middle">straight: linear</text>
      <text className="pic-cap" x="122" y="92" textAnchor="middle">bent: not linear</text>
    </svg>
  )
}

export function ColumnsAreLandingSpotsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="The two basis arrows e1 and e2 on a square grid land on the two columns a1 and a2 of a tilted grid" className="idea-svg">
      <path className="pic-rule" d={grid(12, 72, 16, I)} />
      <path className="s-sym-a pic-line" d="M12 72H44" />
      <path className="f-sym-a" d={head(44, 72, 1, 0)} />
      <path className="s-sym-b pic-line" d="M12 72V40" />
      <path className="f-sym-b" d={head(12, 40, 0, -1)} />
      <path className="pic-rule" d={grid(98, 72, 14, W)} />
      <path className="s-sym-a pic-line" d="M98 72L126 58" />
      <path className="f-sym-a" d={head(126, 58, 28, -14)} />
      <path className="s-sym-b pic-line" d="M98 72L112 44" />
      <path className="f-sym-b" d={head(112, 44, 14, -28)} />
      <text className="t-sym-a pic-sym" x="132" y="62">a1</text>
      <text className="t-sym-b pic-sym" x="116" y="42">a2</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">e1, e2 land on the columns</text>
    </svg>
  )
}

export function AxMixesColumnsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Starting at the origin, walk two steps along the first column, then one step along the second column, and you arrive at the output" className="idea-svg">
      <path className="s-sym-a pic-line" d="M16 78L72 56" />
      <path className="f-sym-a" d={head(72, 56, 56, -22)} />
      <path className="s-sym-b pic-line" d="M72 56L88 22" />
      <path className="f-sym-b" d={head(88, 22, 16, -34)} />
      <path className="s-sym-c pic-dash" d="M16 78L88 22" />
      <circle className="f-sym-c" cx="88" cy="22" r="3.5" />
      <text className="t-sym-a pic-sym" x="26" y="62">2 a1</text>
      <text className="t-sym-b pic-sym" x="94" y="46">1 a2</text>
      <text className="t-sym-c pic-sym" x="98" y="24">Ax</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">walk along each column</text>
    </svg>
  )
}

export function RowsAreMeasurementsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Each row of the matrix paired with the input x gives one output number" className="idea-svg">
      <path className="pic-rule" d="M20 18V70M20 18H26M20 70H26M72 18V70M72 18H66M72 70H66" />
      <path className="s-sym-a pic-line" d="M30 30H62" />
      <path className="s-sym-b pic-line" d="M30 58H62" />
      <text className="pic-cap" x="46" y="26" textAnchor="middle">row 1</text>
      <text className="pic-cap" x="46" y="54" textAnchor="middle">row 2</text>
      <text className="t-sym-d pic-mono" x="88" y="48">x</text>
      <text className="pic-cap" x="102" y="48">=</text>
      <text className="t-sym-c pic-mono" x="126" y="34" textAnchor="middle">y1</text>
      <text className="t-sym-c pic-mono" x="126" y="64" textAnchor="middle">y2</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">one measurement per row</text>
    </svg>
  )
}

export function ProductIsCompositionPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A grid goes through matrix B, then through matrix A, so the product AB is one function after another" className="idea-svg">
      <path className="pic-rule" d={grid(8, 66, 11, I)} />
      <path className="s-sym-b pic-dash" d={grid(60, 66, 10, [1, 0.6, 0, 1])} />
      <path className="s-sym-a pic-dash" d={grid(108, 66, 9, [1.1, 0.5, 0.2, 0.9])} />
      <path className="s-sym-c pic-line" d="M43 50H53M95 50H103" />
      <text className="t-sym-b pic-sym" x="48" y="44" textAnchor="middle">B</text>
      <text className="t-sym-a pic-sym" x="99" y="44" textAnchor="middle">A</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">AB: B first, then A</text>
    </svg>
  )
}

export function OrderMattersPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Rotating then shearing a square gives a different shape from shearing then rotating" className="idea-svg">
      <path className="pic-rule" d="M80 6V78" />
      <path className="s-sym-a pic-dash" d={grid(14, 60, 12, [1, -1, 1, 0], 2)} />
      <path className="s-sym-b pic-dash" d={grid(98, 60, 12, [0, -1, 1, 1], 2)} />
      <text className="pic-cap" x="40" y="92" textAnchor="middle">rotate, then shear</text>
      <text className="pic-cap" x="122" y="92" textAnchor="middle">shear, then rotate</text>
    </svg>
  )
}

export function TallLiftsWideFlattensPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A tall matrix lifts a flat square into a tilted sheet in a bigger space; a wide matrix squashes a square onto a line" className="idea-svg">
      <path className="pic-rule" d="M80 6V78" />
      <path className="s-sym-a pic-dash" d={grid(10, 66, 11, [1, 0.4, 0.2, 0.55], 3)} />
      <path className="pic-rule" d="M10 66H52M10 66V20" />
      <path className="s-sym-b pic-dash" d={grid(96, 66, 11, [1, 0.5, 0, 0], 3)} />
      <path className="s-sym-b pic-line" d="M96 66H146" />
      <text className="pic-cap" x="40" y="92" textAnchor="middle">tall: lifts a sheet</text>
      <text className="pic-cap" x="122" y="92" textAnchor="middle">wide: squashes</text>
    </svg>
  )
}
