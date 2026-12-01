import { memo, useMemo } from 'react'
import { CN, cannyImage, cannySteps } from './m02Canny'
import { cellPaths } from './m02Util'

/** Worked correlation: a 3x3 patch against the Sobel x kernel, then the same with the flipped kernel. */
export function ConvWorkedFig() {
  const patch = [[10, 10, 200], [10, 10, 200], [10, 10, 200]]
  const k = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
  const box = (x: number, y: number, rows: number[][], cls: string) =>
    rows.map((r, i) => r.map((v, j) => (
      <g key={`${i}${j}`}>
        <rect className={cls} x={x + j * 40} y={y + i * 34} width={38} height={32} rx={3} />
        <text className="t mid" x={x + j * 40 + 19} y={y + i * 34 + 21}>{v}</text>
      </g>
    )))
  const sums = patch.map((r, i) => r.reduce((s, v, j) => s + v * k[i][j], 0))
  return (
    <svg viewBox="0 0 640 214" role="img" aria-label="A 3 by 3 image patch with a dark left side and a bright right column multiplied element by element with the Sobel x kernel. The row sums are 190, 380 and 190, total 760. With the kernel flipped the same patch gives minus 760.">
      <text className="t t-s" x={10} y={14}>image patch</text>
      <text className="t t-s" x={168} y={14}>kernel (Sobel x)</text>
      <text className="t t-s" x={346} y={14}>row products, summed</text>
      {box(10, 24, patch, 's-box')}
      <text className="t t-b mid" x={146} y={92}>×</text>
      {box(168, 24, k, 's-acc')}
      <text className="t t-b mid" x={304} y={92}>=</text>
      {sums.map((s, i) => (
        <g key={i}>
          <text className="t" x={346} y={46 + i * 34}>{`(${k[i][0]})(${patch[i][0]}) + (${k[i][1]})(${patch[i][1]}) + (${k[i][2]})(${patch[i][2]}) = ${s}`}</text>
        </g>
      ))}
      <line className="s-line" x1={346} y1={116} x2={620} y2={116} />
      <text className="t t-b t-heat" x={346} y={136}>{`correlation (filter2D): ${sums.reduce((a, b) => a + b, 0)}`}</text>
      <text className="t" x={346} y={162}>flip the kernel for true convolution:</text>
      <text className="t t-b t-acc" x={346} y={182}>{`convolution: ${-sums.reduce((a, b) => a + b, 0)}`}</text>
      <text className="t t-s" x={10} y={206}>The patch brightens to the right, so the correlation with Sobel x is large and positive.</text>
    </svg>
  )
}

/** 1D profile of unsharp masking on a step edge. */
export function UnsharpFig() {
  const { orig, blur, sharp } = useMemo(() => {
    const n = 40
    const o = Array.from({ length: n }, (_, i) => (i >= 20 ? 180 : 60))
    const s = 2
    const ker = Array.from({ length: 13 }, (_, i) => Math.exp(-((i - 6) ** 2) / (2 * s * s)))
    const z = ker.reduce((a, b) => a + b, 0)
    const b = o.map((_, i) => ker.reduce((acc, w, j) => acc + (w / z) * o[Math.min(n - 1, Math.max(0, i + j - 6))], 0))
    return { orig: o, blur: b, sharp: o.map((v, i) => v + 0.8 * (v - b[i])) }
  }, [])
  const X = (i: number) => 24 + i * 14
  const Y = (v: number) => 200 - v * 0.62
  const pl = (a: number[]) => a.map((v, i) => `${X(i)},${Y(v).toFixed(1)}`).join(' ')
  return (
    <svg viewBox="0 0 600 230" role="img" aria-label="Brightness profile across a step edge. The original is a sharp step from 60 to 180. The Gaussian blur turns it into a ramp. The unsharp result adds 0.8 times the difference of the two, giving an undershoot on the dark side and an overshoot on the bright side.">
      <line className="s-grid" x1={24} y1={Y(0)} x2={576} y2={Y(0)} />
      <line className="s-grid" x1={24} y1={Y(255)} x2={576} y2={Y(255)} />
      <polyline className="s-line" fill="none" points={pl(orig)} />
      <polyline className="s-lineacc" points={pl(blur)} />
      <polyline className="s-lineheat" points={pl(sharp)} />
      <text className="t t-s" x={26} y={Y(255) - 4}>255</text>
      <text className="t t-s" x={26} y={Y(0) + 14}>0</text>
      <text className="t t-s" x={X(2)} y={Y(60) + 18}>original</text>
      <text className="t t-acc" x={X(23)} y={Y(105)}>blurred G(σ=2) * I</text>
      <text className="t t-heat" x={X(22)} y={Y(205) - 6}>sharpened = I + 0.8 (I − G * I)</text>
      <text className="t t-s" x={X(8)} y={Y(40) + 10}>undershoot</text>
    </svg>
  )
}

const Grid = memo(function Grid({ vals, mode, ox, scale = 1 }: { vals: number[]; mode: 'ink' | 'mask' | 'weak' | 'strong'; ox: number; scale?: number }) {
  const c = 3.6
  const paths = useMemo(
    () =>
      cellPaths(
        vals.map((v, i) => (mode === 'ink' ? { i, color: 'var(--fg)', a: Math.min(1, Math.max(0, v / scale)) * 0.92 } : { i, color: mode === 'weak' ? 'var(--heat)' : 'var(--accent)', a: v ? (mode === 'weak' ? 0.55 : 1) : 0 })),
        CN,
        c,
      ),
    [vals, mode, scale],
  )
  return (
    <g transform={`translate(${ox},20)`}>
      <rect className="s-panel" x={0} y={0} width={CN * c} height={CN * c} />
      {paths.map((p, k) => (
        <path key={k} d={p.d} style={{ fill: p.color, fillOpacity: p.a }} />
      ))}
    </g>
  )
})

/** Canny in five panels, computed in TypeScript from a 36x36 synthetic image. */
export function CannyFig() {
  const s = useMemo(() => cannySteps(cannyImage()), [])
  const maxMag = Math.max(...s.mag)
  const stepX = (n: number) => 8 + n * 138
  const labels = ['1 smooth', '2 gradient', '3 thin (NMS)', '4 double threshold', '5 hysteresis']
  const both = s.strong.map((v, i) => v || s.weak[i])
  return (
    <svg viewBox="0 0 700 182" role="img" aria-label="Five panels of Canny edge detection on a synthetic rectangle and disk: the smoothed image, the gradient magnitude, the thinned magnitude after non-maximum suppression, the double threshold with strong pixels in cyan and weak pixels in magenta, and the final edges after hysteresis.">
      {labels.map((l, i) => <text key={l} className="t t-s" x={stepX(i)} y={12}>{l}</text>)}
      <Grid vals={s.smooth} mode="ink" ox={stepX(0)} scale={255} />
      <Grid vals={s.mag} mode="ink" ox={stepX(1)} scale={maxMag * 0.7} />
      <Grid vals={s.nms} mode="ink" ox={stepX(2)} scale={maxMag * 0.7} />
      <Grid vals={both} mode="weak" ox={stepX(3)} />
      <Grid vals={s.strong} mode="strong" ox={stepX(3)} />
      <Grid vals={s.edges} mode="strong" ox={stepX(4)} />
      <text className="t t-s" x={stepX(3)} y={158}>cyan strong, magenta weak</text>
      <text className="t t-s" x={stepX(4)} y={158}>weak kept if linked</text>
      <text className="t t-s" x={stepX(4)} y={172}>to a strong pixel</text>
    </svg>
  )
}

/** Eigenvalue plane of the structure tensor with the Harris and Shi-Tomasi corner regions. */
export function HarrisFig() {
  const k = 0.04
  const r1 = ((1 - 2 * k) + Math.sqrt(1 - 4 * k)) / (2 * k) // slope of the upper R = 0 ray
  const r0 = ((1 - 2 * k) - Math.sqrt(1 - 4 * k)) / (2 * k)
  const O = [60, 250]
  const L = 200
  const p = (x: number, y: number) => `${O[0] + x},${O[1] - y}`
  const xm = L
  const ye = Math.min(L, xm * r1)
  const xe = ye / r1
  return (
    <svg viewBox="0 0 600 280" role="img" aria-label="The plane of the two eigenvalues of the structure tensor. Both small is a flat region near the origin. One large and one small is an edge along an axis. Both large is a corner. The Harris response is positive in a cone between two rays, and Shi-Tomasi keeps points whose smaller eigenvalue exceeds a threshold.">
      <polygon className="s-acc" points={`${p(0, 0)} ${p(xm, xm * r0)} ${p(xm, ye)} ${p(xe, ye)}`} style={{ opacity: 0.8 }} />
      <line className="s-line" x1={O[0]} y1={O[1]} x2={O[0] + L + 20} y2={O[1]} />
      <line className="s-line" x1={O[0]} y1={O[1]} x2={O[0]} y2={O[1] - L - 20} />
      <text className="t" x={O[0] + L + 22} y={O[1] + 4}>λ1</text>
      <text className="t" x={O[0] - 6} y={O[1] - L - 26}>λ2</text>
      <polyline className="s-lineheat s-dash" points={`${p(70, L)} ${p(70, 70)} ${p(L, 70)}`} />
      <text className="t t-heat" x={O[0] + 78} y={O[1] - 74}>Shi-Tomasi: min(λ1, λ2) &gt; τ</text>
      <text className="t t-s" x={O[0] + 4} y={O[1] - 14}>flat</text>
      <text className="t t-s" x={O[0] + 130} y={O[1] - 10}>edge (R &lt; 0)</text>
      <text className="t t-s" x={O[0] + 4} y={O[1] - 150}>edge</text>
      <text className="t t-b t-acc" x={O[0] + 110} y={O[1] - 130}>corner (R &gt; 0)</text>
      <text className="t t-s" x={O[0] + 250} y={O[1] - 200}>R = det(M) − k·trace(M)²</text>
      <text className="t t-s" x={O[0] + 250} y={O[1] - 182}>R = 0 on the rays</text>
      <text className="t t-s" x={O[0] + 250} y={O[1] - 166}>λ2 = 23 λ1 and λ2 = λ1 / 23</text>
      <text className="t t-s" x={O[0] + 250} y={O[1] - 150}>(for k = 0.04)</text>
    </svg>
  )
}

/** SIFT 4x4x8 grid versus ORB binary tests. */
export function DescriptorFig() {
  const bins = [3, 6, 2, 1, 5, 9, 4, 2]
  const pairs: [number, number, number, number][] = [[12, 20, 80, 30], [30, 80, 90, 98], [60, 14, 24, 66], [86, 70, 20, 94], [48, 50, 100, 20]]
  return (
    <svg viewBox="0 0 660 262" role="img" aria-label="Left: a SIFT patch divided into a 4 by 4 grid, each cell holding an 8 bin histogram of gradient orientations, giving 128 numbers. Right: an ORB patch with pairs of points; each pair compares two intensities and produces one bit, 256 bits in total.">
      <text className="t t-b" x={10} y={16}>SIFT: 16 × 8 bins = 128 floats</text>
      <rect className="s-panel" x={10} y={28} width={160} height={160} />
      {[1, 2, 3].map((i) => <line key={i} className="s-grid" x1={10 + i * 40} y1={28} x2={10 + i * 40} y2={188} />)}
      {[1, 2, 3].map((i) => <line key={`h${i}`} className="s-grid" y1={28 + i * 40} x1={10} y2={28 + i * 40} x2={170} />)}
      <rect className="s-acc" x={90} y={68} width={40} height={40} style={{ opacity: 0.6 }} />
      <line className="s-lineheat" x1={50} y1={150} x2={110} y2={60} />
      <text className="t t-s" x={10} y={206}>arrow: dominant orientation</text>
      <text className="t t-s" x={10} y={224}>compare with L2 distance</text>
      <text className="t t-s" x={10} y={242}>512 bytes per keypoint</text>
      <g transform="translate(196,48)">
        <text className="t t-s" x={0} y={-6}>one cell: 8 bins</text>
        {bins.map((b, i) => <rect key={i} className="s-acc" x={i * 16} y={90 - b * 9} width={13} height={b * 9} />)}
        <line className="s-line" x1={0} y1={90} x2={126} y2={90} />
        <text className="t t-s" x={0} y={106}>0°</text>
        <text className="t t-s end" x={126} y={106}>315°</text>
      </g>
      <text className="t t-b" x={370} y={16}>ORB: 256 tests = 32 bytes</text>
      <rect className="s-panel" x={370} y={28} width={120} height={120} />
      {pairs.map(([a, b, c, d], i) => (
        <g key={i}>
          <line className="s-lineheat" x1={370 + a} y1={28 + b} x2={370 + c} y2={28 + d} />
          <circle className="s-heatf" cx={370 + a} cy={28 + b} r={3} />
          <circle className="s-accf" cx={370 + c} cy={28 + d} r={3} />
        </g>
      ))}
      <text className="t" x={506} y={64}>bit = 1 if</text>
      <text className="t" x={506} y={82}>I(p) &lt; I(q)</text>
      <text className="t t-s" x={506} y={104}>pairs rotated by</text>
      <text className="t t-s" x={506} y={120}>the keypoint angle</text>
      <text className="t t-b t-acc" x={370} y={176}>1 0 1 1 0 0 1 0 1 1 0 …</text>
      <text className="t t-s" x={370} y={224}>compare with Hamming distance:</text>
      <text className="t t-s" x={370} y={242}>XOR 32 bytes, count the 1 bits</text>
    </svg>
  )
}

const erode = (m: number[][]) => m.map((r, i) => r.map((_, j) => (([-1, 0, 1].every((a) => [-1, 0, 1].every((b) => (m[i + a]?.[j + b] ?? 0) === 1))) ? 1 : 0)))
const dilate = (m: number[][]) => m.map((r, i) => r.map((_, j) => (([-1, 0, 1].some((a) => [-1, 0, 1].some((b) => (m[i + a]?.[j + b] ?? 0) === 1))) ? 1 : 0)))

/** Opening and closing on a small mask with a speck and a hole. */
export function MorphFig() {
  const W = 16
  const H = 11
  const base = Array.from({ length: H }, (_, i) => Array.from({ length: W }, (_, j) => (i >= 1 && i <= 9 && j >= 1 && j <= 8 ? 1 : 0)))
  base[5][5] = 0 // a hole
  base[1][13] = 1 // a speck
  base[8][13] = 1
  base[8][14] = 1
  const open = dilate(erode(base))
  const close = erode(dilate(base))
  const panels = [['input mask', base], ['opening (erode, then dilate)', open], ['closing (dilate, then erode)', close]] as const
  const c = 11
  return (
    <svg viewBox="0 0 640 160" role="img" aria-label="A small binary mask with a one-pixel hole inside a block, a one-pixel speck and a two-pixel speck. Opening removes the specks and keeps the hole. Closing fills the hole and keeps the specks.">
      {panels.map(([label, m], p) => (
        <g key={label} transform={`translate(${10 + p * 212},24)`}>
          <text className="t t-s" x={0} y={-8}>{label}</text>
          <rect className="s-panel" x={0} y={0} width={W * c} height={H * c} />
          {m.map((r, i) => r.map((v, j) => (v ? <rect key={`${i}-${j}`} className="s-acc" x={j * c} y={i * c} width={c} height={c} rx={0} /> : null)))}
          {[[5, 5], [1, 13], [8, 13], [8, 14]].map(([i, j]) => (m[i][j] !== (i === 5 && j === 5 ? 1 : 0) ? <circle key={`m${i}-${j}`} className="s-none s-lineheat" cx={j * c + c / 2} cy={i * c + c / 2} r={c * 0.9} /> : null))}
        </g>
      ))}
    </svg>
  )
}
