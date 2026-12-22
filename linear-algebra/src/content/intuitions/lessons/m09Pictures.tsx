/** Arrowhead triangle at (x, y) pointing along (dx, dy). */
function head(x: number, y: number, dx: number, dy: number, size = 5): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const f = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`
  return `M${f(0, 0)}L${f(-size * ux + 0.5 * size * uy, -size * uy - 0.5 * size * ux)}L${f(-size * ux - 0.5 * size * uy, -size * uy + 0.5 * size * ux)}Z`
}

// Colour slots of lesson 09: the first basis B (columns, grid) = a (teal); coordinates (the numbers) = d (violet);
// the second basis C, a camera frame and its center, and the image of a map = c (green); the arrow itself and standard data neutral;
// the wrong answer of a trap = b (pink).

export function CoordinatesDescribeOneArrowPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="One arrow drawn once, with two different lists of numbers beside it: (3, 2) on the standard grid and (0.5, 2) on a skew grid" className="idea-svg">
      <path className="pic-line" stroke="currentColor" d="M22 74L88 28" />
      <path fill="currentColor" d={head(88, 28, 66, -46, 7)} />
      <path className="s-sym-a pic-dash" d="M22 74L48 74L88 28" />
      <text className="pic-sym" x="100" y="38" fill="currentColor">standard</text>
      <text className="t-sym-d pic-sym" x="100" y="52">(3, 2)</text>
      <text className="pic-sym" x="100" y="68" fill="currentColor">grid B</text>
      <text className="t-sym-d pic-sym" x="100" y="82">(0.5, 2)</text>
      <text className="pic-cap" x="40" y="92" textAnchor="middle">one arrow</text>
    </svg>
  )
}

export function BTurnsBCoordinatesIntoStandardPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A box labelled B. A list of B-coordinates enters on the left and the standard coordinates of the arrow leave on the right" className="idea-svg">
      <text className="t-sym-d pic-sym" x="8" y="52">c</text>
      <path className="s-sym-d pic-line" d="M22 48L56 48" />
      <path className="f-sym-d" d={head(56, 48, 34, 0)} />
      <rect className="s-sym-a" fill="none" strokeWidth="2.2" x="58" y="30" width="44" height="36" rx="4" />
      <text className="t-sym-a pic-sym" x="80" y="53" textAnchor="middle">B</text>
      <path className="pic-line" stroke="currentColor" d="M104 48L136 48" />
      <path fill="currentColor" d={head(136, 48, 32, 0)} />
      <text className="pic-sym" x="141" y="52" fill="currentColor">x</text>
      <text className="pic-cap" x="80" y="88" textAnchor="middle">columns of B are in the old grid</text>
    </svg>
  )
}

export function ChangeMatricesChainPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Three places to stand in a row: coordinates in B, standard coordinates, coordinates in C, joined by an arrow labelled B and an arrow labelled C inverse" className="idea-svg">
      <circle className="f-sym-d" cx="26" cy="46" r="4" />
      <circle cx="80" cy="46" r="4" fill="currentColor" />
      <circle className="f-sym-d" cx="134" cy="46" r="4" />
      <path className="s-sym-a pic-line" d="M33 46L68 46" />
      <path className="f-sym-a" d={head(72, 46, 36, 0)} />
      <path className="s-sym-c pic-line" d="M87 46L122 46" />
      <path className="f-sym-c" d={head(126, 46, 36, 0)} />
      <text className="t-sym-a pic-sym" x="52" y="37" textAnchor="middle">B</text>
      <text className="t-sym-c pic-sym" x="106" y="37" textAnchor="middle">C⁻¹</text>
      <text className="pic-cap" x="26" y="64" textAnchor="middle">in B</text>
      <text className="pic-cap" x="80" y="64" textAnchor="middle">standard</text>
      <text className="pic-cap" x="134" y="64" textAnchor="middle">in C</text>
      <text className="pic-cap" x="80" y="88" textAnchor="middle">C⁻¹B, applied right to left</text>
    </svg>
  )
}

export function OneMapManyMatricesPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="One tilted ellipse, the image of a circle under a map, with two different matrices written below it: a full matrix on the standard grid and a diagonal matrix on a new grid" className="idea-svg">
      <ellipse className="f-sym-c s-sym-c" fillOpacity="0.2" strokeWidth="2" cx="80" cy="30" rx="32" ry="13" transform="rotate(-30 80 30)" />
      <path className="pic-dash" stroke="currentColor" d="M66 42L40 62M94 42L120 62" />
      <text className="pic-sym" x="40" y="74" textAnchor="middle" fill="currentColor">[2 1; 1 2]</text>
      <text className="t-sym-a pic-sym" x="120" y="74" textAnchor="middle">[3 0; 0 1]</text>
      <text className="pic-cap" x="40" y="90" textAnchor="middle">standard grid</text>
      <text className="pic-cap" x="120" y="90" textAnchor="middle">grid B</text>
    </svg>
  )
}

export function AGoodBasisMakesAMapSimplePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A tilted ellipse, the image of a circle, with two teal grid arrows lying along its axes, so the map is a pure stretch along the grid. Dashed horizontal and vertical axes do not line up with it" className="idea-svg">
      <path className="pic-dash" stroke="currentColor" d="M20 42H140M80 8V76" />
      <ellipse className="f-sym-c s-sym-c" fillOpacity="0.2" strokeWidth="2" cx="80" cy="42" rx="44" ry="16" transform="rotate(-30 80 42)" />
      <path className="s-sym-a pic-line" d="M80 42L118 20M80 42L88 56" />
      <path className="f-sym-a" d={head(118, 20, 38, -22, 6)} />
      <path className="f-sym-a" d={head(88, 56, 8, 14, 6)} />
      <text className="pic-cap" x="80" y="92" textAnchor="middle">grid along the axes</text>
    </svg>
  )
}

export function AFrameIsABasisPlusAnOriginPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A frame drawn as two tilted teal arrows leaving a marked origin point, with a point in the plane reached by walking along them" className="idea-svg">
      <path className="s-sym-a pic-line" d="M36 70L92 56M36 70L26 30" />
      <path className="f-sym-a" d={head(92, 56, 56, -14, 6)} />
      <path className="f-sym-a" d={head(26, 30, -10, -40, 6)} />
      <circle cx="36" cy="70" r="4" fill="currentColor" />
      <circle cx="84" cy="30" r="3.5" fill="currentColor" />
      <path className="pic-dash" stroke="currentColor" d="M36 70L84 30" />
      <text className="t-sym-a pic-sym" x="96" y="58">b₁</text>
      <text className="t-sym-a pic-sym" x="34" y="24">b₂</text>
      <text className="pic-cap" x="52" y="88" textAnchor="middle">origin</text>
      <text className="pic-cap" x="92" y="26">point</text>
      <text className="pic-cap" x="118" y="90" textAnchor="middle">basis + origin</text>
    </svg>
  )
}

export function LabelsCancelPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two transforms side by side, camera from world and world from object, whose touching word world cancels, leaving camera from object" className="idea-svg">
      <rect className="pic-rule" x="10" y="16" width="70" height="26" rx="3" />
      <rect className="pic-rule" x="80" y="16" width="70" height="26" rx="3" />
      <text className="pic-sym" x="45" y="33" textAnchor="middle" fill="currentColor">cam←<tspan textDecoration="underline">world</tspan></text>
      <text className="pic-sym" x="115" y="33" textAnchor="middle" fill="currentColor"><tspan textDecoration="underline">world</tspan>←obj</text>
      <path className="s-sym-c pic-line" d="M80 46L80 62" />
      <path className="f-sym-c" d={head(80, 66, 0, 20, 6)} />
      <rect className="s-sym-c" fill="none" strokeWidth="2" x="45" y="68" width="70" height="22" rx="3" />
      <text className="t-sym-c pic-sym" x="80" y="83" textAnchor="middle">cam←obj</text>
    </svg>
  )
}

export function CameraCenterIsNotTPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A world origin and a camera at a different place. The vector t from the camera frame to the world origin is drawn in pink as the wrong guess for where the camera is, while the true camera center C is marked in green" className="idea-svg">
      <circle cx="36" cy="66" r="4" fill="currentColor" />
      <text className="pic-cap" x="36" y="84" textAnchor="middle">world origin</text>
      <circle className="f-sym-c" cx="112" cy="30" r="5" />
      <path className="s-sym-c pic-line" d="M112 30L124 18M112 30L98 20" />
      <text className="t-sym-c pic-sym" x="122" y="42">C</text>
      <path className="s-sym-b pic-dash" d="M36 66L72 66" />
      <circle className="s-sym-b" fill="none" strokeWidth="2" cx="72" cy="66" r="4" />
      <text className="t-sym-b pic-sym" x="84" y="70">t ≠ C</text>
    </svg>
  )
}
