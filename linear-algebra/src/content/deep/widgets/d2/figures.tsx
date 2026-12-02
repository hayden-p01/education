import { Fig, useUid } from '../../../../components'
import { SCAN, cis } from './d2Math'

/** The 8-sample scan line as a signal, a vector, and a pointer to the standard basis. */
export function ScanFig() {
  const BASE = 150
  const XS = (j: number) => 50 + 54 * j
  return (
    <Fig caption="One scan line of 8 brightness values. A signal is just this list of samples, so it is one point in R^8: the coordinate along axis j is the brightness of sample j. The standard basis reads the signal one sample at a time.">
      <svg className="d2-fig" viewBox="0 0 480 190" role="img" aria-label="Stem plot of the 8 samples 5, 3, 1, 4, 6, 7, 2, 0 against the sample index 0 to 7.">
        <line className="d2-axis" x1={24} y1={BASE} x2={462} y2={BASE} />
        {SCAN.map((v, j) => (
          <g key={j}>
            <line className="d2-stem" x1={XS(j)} y1={BASE} x2={XS(j)} y2={BASE - v * 16} />
            <circle className="d2-dot" cx={XS(j)} cy={BASE - v * 16} r={5} />
            <text className="d2-tick" x={XS(j)} y={BASE - v * 16 - 10} textAnchor="middle">{v}</text>
            <text className="d2-tick" x={XS(j)} y={BASE + 18} textAnchor="middle">{j}</text>
          </g>
        ))}
        <text className="d2-tick" x={12} y={BASE + 18} textAnchor="start">j</text>
      </svg>
    </Fig>
  )
}

/** The eight 8th roots of unity, and the same eight unit arrows chained head to tail closing into an octagon. */
export function RootsFig() {
  const uid = useUid()
  const R = 62
  const c1: [number, number] = [120, 110]
  const pts = Array.from({ length: 8 }, (_, j) => cis((-2 * Math.PI * j) / 8))
  const P = (c: [number, number], v: [number, number]): [number, number] => [c[0] + R * v[0], c[1] - R * v[1]]
  // chained arrows: a regular octagon of side 2 R sin(pi/8) built from the 8 roots as step vectors
  const side = 0.78
  const c2: [number, number] = [350, 110]
  let cur: [number, number] = [c2[0] - 20, 40]
  const chain = pts.map((_, j) => {
    const dir = cis((-2 * Math.PI * j) / 8)
    const from = cur
    const to: [number, number] = [cur[0] + R * side * dir[0], cur[1] - R * side * dir[1]]
    cur = to
    return { from, to, j }
  })
  return (
    <Fig caption="Left: the eight powers of omega are eight equally spaced points on the unit circle. Right: use the same eight numbers as steps, one after another. The path closes into a regular octagon, so the steps add up to zero. This is why two different Fourier vectors are perpendicular.">
      <svg className="d2-fig" viewBox="0 0 480 230" role="img" aria-label="Left: eight points on the unit circle labeled 0 to 7, going clockwise. Right: eight unit steps in those directions placed head to tail form a closed octagon.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="d2-ah" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <circle className="d2-unit" cx={c1[0]} cy={c1[1]} r={R} />
        <line className="d2-axis" x1={c1[0] - R - 10} y1={c1[1]} x2={c1[0] + R + 10} y2={c1[1]} />
        <line className="d2-axis" x1={c1[0]} y1={c1[1] - R - 10} x2={c1[0]} y2={c1[1] + R + 10} />
        {pts.map((v, j) => {
          const [px, py] = P(c1, v)
          const [lx, ly] = P(c1, [v[0] * 1.3, v[1] * 1.3])
          return (
            <g key={j}>
              <circle className={j === 0 ? 'd2-pt0' : 'd2-pt1'} cx={px} cy={py} r={4.5} />
              <text className="d2-tick" x={lx} y={ly + 4} textAnchor="middle">{j}</text>
            </g>
          )
        })}
        <text className="d2-lab" x={c1[0]} y={212} textAnchor="middle">powers of omega</text>
        {chain.map(({ from, to, j }) => (
          <line key={j} className="d2-arrow-thin" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} markerEnd={`url(#${uid}a)`} />
        ))}
        <text className="d2-lab" x={c2[0]} y={212} textAnchor="middle">added head to tail</text>
      </svg>
    </Fig>
  )
}

/** Aliasing: frequency 1 and frequency 7 pass through the same 8 samples. */
export function AliasFig() {
  const W0 = 42
  const W1 = 438
  const BASE = 90
  const A = 52
  const px = (t: number) => W0 + ((W1 - W0) * t) / 7
  const curve = (f: number, phase = 0) =>
    Array.from({ length: 281 }, (_, i) => {
      const t = (i / 280) * 7
      return `${px(t).toFixed(1)},${(BASE - A * Math.cos((2 * Math.PI * f * t) / 8 + phase)).toFixed(1)}`
    }).join(' ')
  return (
    <Fig caption="Eight samples cannot tell frequency 1 from frequency 7. The slow cosine (cyan) and the fast cosine (magenta) both pass through every dot. After sampling, frequency 7 is the same as frequency minus 1, which is why the Fourier basis has only 8 distinct vectors.">
      <svg className="d2-fig" viewBox="0 0 480 190" role="img" aria-label="A cosine with 1 cycle and a cosine with 7 cycles over 8 samples pass through the same 8 sample points.">
        <line className="d2-axis" x1={20} y1={BASE} x2={462} y2={BASE} />
        <polyline className="d2-curve-acc" points={curve(1)} />
        <polyline className="d2-curve-heat" points={curve(7)} />
        {Array.from({ length: 8 }, (_, j) => (
          <g key={j}>
            <circle className="d2-dot" cx={px(j)} cy={BASE - A * Math.cos((2 * Math.PI * j) / 8)} r={5} />
            <text className="d2-tick" x={px(j)} y={BASE + A + 22} textAnchor="middle">{j}</text>
          </g>
        ))}
        <text className="d2-lab d2-lab-acc" x={110} y={20} textAnchor="middle">frequency 1</text>
        <text className="d2-lab d2-lab-heat" x={260} y={20} textAnchor="middle">frequency 7</text>
      </svg>
    </Fig>
  )
}

const CELL = 26
function MatrixGrid({ cells, label, w }: { cells: { r: number; c: number; text: string; hot?: boolean }[]; label: string; w: number }) {
  const X0 = (w - 8 * CELL) / 2
  return (
    <svg className="d2-fig" viewBox={`0 0 ${w} 232`} role="img" aria-label={label}>
      {Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => <rect key={`${r}${c}`} className="d2-grid" x={X0 + c * CELL} y={8 + r * CELL} width={CELL} height={CELL} />))}
      {cells.map((e) => (
        <g key={`${e.r}-${e.c}`}>
          <rect className={e.hot ? 'd2-cell-hot' : 'd2-cell-on'} x={X0 + e.c * CELL + 1} y={8 + e.r * CELL + 1} width={CELL - 2} height={CELL - 2} />
          <text className="d2-tick" x={X0 + e.c * CELL + CELL / 2} y={8 + e.r * CELL + CELL / 2 + 4} textAnchor="middle">{e.text}</text>
        </g>
      ))}
    </svg>
  )
}

/** The cyclic shift matrix for n = 8. */
export function ShiftMatrixFig() {
  const cells = Array.from({ length: 8 }, (_, c) => ({ r: (c + 1) % 8, c, text: '1', hot: c === 7 }))
  return (
    <Fig caption="The cyclic shift S for n = 8. Column c has a single 1 in row c + 1, so S sends the sample at place c to place c + 1. The magenta 1 in the top right is the wrap-around: the last sample goes to the front. S is a permutation matrix, so it is orthogonal.">
      <MatrixGrid cells={cells} label="8 by 8 matrix with ones just below the diagonal and one in the top right corner." w={240} />
    </Fig>
  )
}

/** The circulant matrix 4C of the 1-2-1 blur, n = 8. */
export function CirculantFig() {
  const h = [2, 1, 0, 0, 0, 0, 0, 1]
  const cells: { r: number; c: number; text: string; hot?: boolean }[] = []
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const v = h[(((r - c) % 8) + 8) % 8]
      if (v) cells.push({ r, c, text: String(v), hot: Math.abs(r - c) > 1 })
    }
  return (
    <Fig caption="Four times the circulant matrix of the 1-2-1 blur, h = (2, 1, 0, 0, 0, 0, 0, 1) over 4. Each column is the one before, moved down a place. The two magenta corner entries are the wrap-around: the first sample is a neighbor of the last.">
      <MatrixGrid cells={cells} label="8 by 8 matrix with 2 on the diagonal, 1 on the two neighboring diagonals, and 1 in the top right and bottom left corners." w={240} />
    </Fig>
  )
}

/** The even-odd split for n = 8 drawn as boxes. */
export function FftSplitFig() {
  return (
    <Fig caption="One level of the FFT for n = 8. The even samples and the odd samples each get a half-size DFT. Then every output pair is E plus a twiddled O, and E minus the same twiddled O, so one multiplication serves two outputs. Repeat inside each box.">
      <svg className="d2-fig" viewBox="0 0 480 230" role="img" aria-label="Diagram: x splits into even and odd samples, each goes into a 4-point DFT, and the results combine as E plus twiddle times O and E minus twiddle times O.">
        <rect className="d2-box" x={12} y={86} width={70} height={42} rx={6} />
        <text className="d2-lab" x={47} y={112} textAnchor="middle">x (8)</text>
        <rect className="d2-box" x={130} y={28} width={120} height={42} rx={6} />
        <text className="d2-lab" x={190} y={54} textAnchor="middle">even x0 x2 x4 x6</text>
        <rect className="d2-box" x={130} y={140} width={120} height={42} rx={6} />
        <text className="d2-lab" x={190} y={166} textAnchor="middle">odd x1 x3 x5 x7</text>
        <rect className="d2-box d2-box-acc" x={290} y={28} width={70} height={42} rx={6} />
        <text className="d2-lab" x={325} y={54} textAnchor="middle">DFT 4: E</text>
        <rect className="d2-box d2-box-heat" x={290} y={140} width={70} height={42} rx={6} />
        <text className="d2-lab" x={325} y={166} textAnchor="middle">DFT 4: O</text>
        <rect className="d2-box" x={390} y={78} width={78} height={58} rx={6} />
        <text className="d2-lab" x={429} y={102} textAnchor="middle">E + wO</text>
        <text className="d2-lab" x={429} y={124} textAnchor="middle">E - wO</text>
        <path className="d2-link" d="M82,100 L130,52 M82,114 L130,160 M250,49 L290,49 M250,161 L290,161 M360,49 L390,95 M360,161 L390,120" />
        <text className="d2-tick" x={240} y={214} textAnchor="middle">w = twiddle factor for output k</text>
      </svg>
    </Fig>
  )
}
