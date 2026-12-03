/** Three panels: an arrow, a list of numbers, and "add + scale". Colours come from the .s-sym-* and .f-sym-* classes. */
export function ThreeFacesPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A vector drawn three ways: an arrow, the list (2, 1), and two arrows added tip to tail then scaled" className="idea-svg">
      <path className="pic-rule" d="M53 8V76M107 8V76" />
      {/* face 1: arrow */}
      <path className="s-sym-a pic-line" d="M10 62L40 36" />
      <path className="f-sym-a" d="M43 33.5L33 35.5L38.5 42Z" />
      <text className="t-sym-a pic-sym" x="14" y="38">u</text>
      <text className="pic-cap" x="26.5" y="92" textAnchor="middle">arrow</text>
      {/* face 2: list */}
      <text className="t-sym-a pic-mono" x="80" y="50" textAnchor="middle">(2, 1)</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">list</text>
      {/* face 3: add and scale */}
      <path className="s-sym-a pic-line" d="M112 64L128 52" />
      <path className="f-sym-a" d="M130.5 50L123 51.5L126.5 56.5Z" />
      <path className="s-sym-b pic-line" d="M128 52L134 38" />
      <path className="f-sym-b" d="M135 35L130 40L137 42Z" />
      <path className="s-sym-a pic-dash" d="M112 64L134 38" />
      <text className="pic-cap" x="133" y="92" textAnchor="middle">add + scale</text>
    </svg>
  )
}

type Slot = 'a' | 'b' | 'c' | 'd'

/** An arrow from (x1, y1) to (x2, y2) with a filled head, coloured by symbol slot. */
function Arr({ x1, y1, x2, y2, c, dash }: { x1: number; y1: number; x2: number; y2: number; c: Slot; dash?: boolean }) {
  const dx = x2 - x1
  const dy = y2 - y1
  const n = Math.hypot(dx, dy) || 1
  const ux = dx / n
  const uy = dy / n
  const h = 7
  const bx = x2 - ux * h
  const by = y2 - uy * h
  const head = `${x2},${y2} ${bx - uy * 3.2},${by + ux * 3.2} ${bx + uy * 3.2},${by - ux * 3.2}`
  return (
    <g>
      <path className={`s-sym-${c} ${dash ? 'pic-dash' : 'pic-line'}`} d={`M${x1} ${y1}L${bx} ${by}`} />
      <polygon className={`f-sym-${c}`} points={head} />
    </g>
  )
}

/** Walk u, then v, land on u + v; the other order lands on the same place. */
export function AddIsWalkingPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Arrow u followed by arrow v, tip to tail; the dashed diagonal is their sum" className="idea-svg">
      <Arr x1={22} y1={74} x2={80} y2={58} c="a" />
      <Arr x1={80} y1={58} x2={112} y2={24} c="b" />
      <Arr x1={22} y1={74} x2={112} y2={24} c="c" dash />
      <text className="t-sym-a pic-sym" x="46" y="74">u</text>
      <text className="t-sym-b pic-sym" x="102" y="52">v</text>
      <text className="t-sym-c pic-sym" x="52" y="40">u + v</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">walk one, then the other</text>
    </svg>
  )
}

/** Two arrows and the parallelogram of everything they reach. */
export function SpanIsReachPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two arrows from the origin and the shaded plane of every point you can reach with them" className="idea-svg">
      <polygon className="f-sym-c" style={{ opacity: 0.18 }} points="12,80 100,80 148,20 60,20" />
      {[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => <circle key={`${i}${j}`} className="f-sym-c" cx={32 + i * 28 + j * 24} cy={68 - j * 20} r={2} />))}
      <Arr x1={32} y1={68} x2={74} y2={68} c="a" />
      <Arr x1={32} y1={68} x2={54} y2={36} c="b" />
      <text className="t-sym-a pic-sym" x="56" y="80">a1</text>
      <text className="t-sym-b pic-sym" x="36" y="42">a2</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">everywhere you can reach</text>
    </svg>
  )
}

/** A third arrow lying on the plane of the first two is wasted. */
export function NoWastedArrowPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Three arrows in one plane: the third lies between the first two and adds no new direction" className="idea-svg">
      <Arr x1={30} y1={70} x2={90} y2={70} c="a" />
      <Arr x1={30} y1={70} x2={60} y2={22} c="b" />
      <Arr x1={30} y1={70} x2={92} y2={40} c="d" dash />
      <text className="t-sym-a pic-sym" x="94" y="74">a1</text>
      <text className="t-sym-b pic-sym" x="64" y="24">a2</text>
      <text className="t-sym-d pic-sym" x="98" y="40">a3</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">a3 is already in reach: wasted</text>
    </svg>
  )
}

/** A target built by walking two steps of b1 and one of b2. */
export function BasisIsRecipePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Two basis arrows and a target reached by two steps of the first and one step of the second" className="idea-svg">
      <Arr x1={20} y1={76} x2={50} y2={76} c="a" />
      <Arr x1={50} y1={76} x2={80} y2={76} c="a" />
      <Arr x1={80} y1={76} x2={106} y2={42} c="b" />
      <Arr x1={20} y1={76} x2={106} y2={42} c="c" dash />
      <text className="t-sym-a pic-sym" x="40" y="90">b1 b1</text>
      <text className="t-sym-b pic-sym" x="102" y="66">b2</text>
      <text className="t-sym-c pic-sym" x="40" y="48">v</text>
      <text className="pic-mono t-sym-c" x="128" y="26" textAnchor="middle">(2, 1)</text>
      <text className="pic-cap" x="128" y="38" textAnchor="middle">the amounts</text>
    </svg>
  )
}

/** One arrow, two grids: the same arrow reads (3, 2) in one and (1, 2) in the other. */
export function CoordinatesAreAChoicePicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="One arrow drawn over a square grid and a skewed grid, so it has different coordinates in each" className="idea-svg">
      {[0, 1, 2, 3].map((i) => (
        <path key={`h${i}`} className="pic-rule" d={`M24 ${80 - i * 18}H130`} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={`v${i}`} className="pic-rule" d={`M${24 + i * 26} 80V26`} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={`s${i}`} className="s-sym-a pic-dash" d={`M${24 + i * 26} 80L${42 + i * 26} 26`} />
      ))}
      <Arr x1={24} y1={80} x2={102} y2={44} c="c" />
      <text className="pic-cap" x="80" y="94" textAnchor="middle">same arrow, two sets of numbers</text>
    </svg>
  )
}

/** A line inside a big space still has dimension 1. */
export function DimensionCountsDirectionsPicture() {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A line of points inside a large box: many numbers, but only one direction" className="idea-svg">
      <rect className="pic-rule" x="20" y="12" width="120" height="64" rx="4" />
      <Arr x1={34} y1={66} x2={124} y2={24} c="a" />
      <text className="pic-mono t-sym-a" x="128" y="38" textAnchor="middle">1</text>
      <text className="pic-cap" x="80" y="94" textAnchor="middle">100 numbers, 1 direction</text>
    </svg>
  )
}

/** A pixel grid becomes one dot in a cloud of possible images. */
export function DataIsAPointPicture() {
  const shade = [0.9, 0.2, 0.6, 0.35, 0.8, 0.1, 0.5, 0.95, 0.3]
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="A small image of nine pixels becomes one highlighted dot among many dots" className="idea-svg">
      {shade.map((o, i) => (
        <rect key={i} className="f-sym-a" style={{ opacity: o }} x={14 + (i % 3) * 14} y={20 + Math.floor(i / 3) * 14} width="13" height="13" />
      ))}
      <path className="pic-rule" d="M62 46H84" />
      <polygon className="f-sym-a" points="90,46 83,42.5 83,49.5" />
      {[[104, 24], [120, 36], [140, 28], [112, 58], [132, 66], [148, 52], [100, 70]].map(([x, y]) => (
        <circle key={`${x}${y}`} className="f-sym-b" style={{ opacity: 0.35 }} cx={x} cy={y} r={3} />
      ))}
      <circle className="f-sym-c" cx={126} cy={48} r={5} />
      <text className="pic-cap" x="80" y="94" textAnchor="middle">an image is one point</text>
    </svg>
  )
}
