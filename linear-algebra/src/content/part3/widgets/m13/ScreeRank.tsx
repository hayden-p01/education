import { useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { IMG, centerColumns, keptShare, lowRank, makeImage, relError, smallSvd, type ImageKind, type SmallSvd } from './m13Math'

const cache = new Map<string, { img: number[][]; svd: SmallSvd }>()
const get = (kind: ImageKind, centered: boolean) => {
  const key = `${kind}-${centered}`
  let v = cache.get(key)
  if (!v) {
    const raw = makeImage(kind)
    const img = centered ? centerColumns(raw) : raw
    v = { img, svd: smallSvd(img) }
    cache.set(key, v)
  }
  return v
}

const KINDS: { value: ImageKind; label: string }[] = [
  { value: 'scene', label: 'Smooth scene' },
  { value: 'noisy', label: 'Scene plus noise' },
  { value: 'noise', label: 'Pure noise' },
]

const W = 400
const PX = 4 // pixel size in the image panels

/** Scree plot with a cumulative-variance line, and the image rebuilt from the first k components. */
export function ScreeRank() {
  const [kind, setKind] = useState<ImageKind>('scene')
  const [centered, setCentered] = useState(true)
  const [k, setK] = useState(1)
  const anim = useSweep({ from: 1, to: 32, steps: 31, value: k, setValue: setK, intervalMs: 160 })

  const { img, svd } = get(kind, centered)
  const kk = Math.round(k)
  const rec = lowRank(svd, kk)
  const share = keptShare(svd.s, kk)
  const err = relError(img, rec)
  let need95 = 1
  while (need95 < svd.s.length && keptShare(svd.s, need95) < 0.95) need95++
  const params = kk * (IMG + IMG + 1)
  const E = svd.s.map((x) => x * x)
  const tot = E.reduce((a, x) => a + x, 0) || 1

  // scree panel
  const SH = 150
  const x0 = 28
  const bw = (W - x0 - 8) / IMG
  const bx = (i: number) => x0 + i * bw
  const yy = (f: number) => SH - 24 - f * (SH - 40)
  const cumPts = E.map((_, i) => {
    const c = E.slice(0, i + 1).reduce((acc, e) => acc + e, 0) / tot
    return `${i ? 'L' : 'M'}${(bx(i) + bw / 2).toFixed(1)},${yy(c).toFixed(1)}`
  }).join('')

  // image panels: opacity encodes the pixel value
  const lo = Math.min(...img.flat())
  const hi = Math.max(...img.flat())
  const shade = (v: number) => (hi > lo ? (v - lo) / (hi - lo) : 0)
  const LEVELS = 10
  const panel = (m: number[][], diff: boolean) => {
    const paths: string[] = new Array(LEVELS).fill('')
    m.forEach((row, y) =>
      row.forEach((v, x) => {
        const o = diff ? Math.min(1, Math.abs(v) / ((hi - lo) * 0.35 + 1e-9)) : Math.min(1, Math.max(0, shade(v)))
        const lvl = Math.min(LEVELS - 1, Math.round(o * (LEVELS - 1)))
        if (lvl > 0) paths[lvl] += `M${x * PX},${y * PX}h${PX}v${PX}h-${PX}z`
      }),
    )
    return paths.map((d, i) => (d ? <path key={i} className={diff ? 'm13-px-err' : 'm13-px'} d={d} fillOpacity={i / (LEVELS - 1)} /> : null))
  }
  const diffM = img.map((row, y) => row.map((v, x) => v - rec[y][x]))
  const gap = (W - 3 * IMG * PX) / 4

  return (
    <Widget title="How many components to keep" id="m13-scree" ref={anim.ref}>
      <Controls anim={anim} label="Add components one at a time">
        <Select<ImageKind> label="Data" value={kind} options={KINDS} onChange={setKind} />
        <Slider label="Components k" min={1} max={32} step={1} value={k} onChange={setK} />
        <Toggle label="Center the columns first (PCA)" checked={centered} onChange={setCentered} />
      </Controls>
      <svg className="m13-svg m13-scree" viewBox={`0 0 ${W} ${SH}`} role="img" aria-label={`Scree plot of the 32 squared singular values as bars and their running total as a line. With k = ${kk} components the kept share is ${fmt(share * 100, 1)} percent.`}>
        <line className="m13-axis" x1={x0} y1={yy(0)} x2={W - 8} y2={yy(0)} />
        <line className="m13-axis" x1={x0} y1={yy(1)} x2={W - 8} y2={yy(1)} />
        {E.map((e, i) => (
          <rect key={i} className={i < kk ? 'm13-bar on' : 'm13-bar'} x={bx(i) + 1} y={yy(e / tot)} width={Math.max(1, bw - 2)} height={Math.max(0, yy(0) - yy(e / tot))} />
        ))}
        <path className="m13-cum" d={cumPts} />
        <line className="m13-marker" x1={bx(kk - 1) + bw / 2} y1={yy(1) - 4} x2={bx(kk - 1) + bw / 2} y2={yy(0)} />
        <text className="m13-tick" x={x0 - 4} y={yy(1) + 4} textAnchor="end">
          1
        </text>
        <text className="m13-tick" x={x0 - 4} y={yy(0) + 4} textAnchor="end">
          0
        </text>
        <text className="m13-tick" x={x0} y={SH - 6}>
          component 1
        </text>
        <text className="m13-tick" x={W - 8} y={SH - 6} textAnchor="end">
          32
        </text>
      </svg>
      <svg className="m13-svg m13-imgs" viewBox={`0 0 ${W} ${IMG * PX + 22}`} role="img" aria-label={`Three images: the original, the rebuild from ${kk} components and the leftover error.`}>
        <g transform={`translate(${gap},0)`}>{panel(img, false)}</g>
        <g transform={`translate(${gap * 2 + IMG * PX},0)`}>{panel(rec, false)}</g>
        <g transform={`translate(${gap * 3 + IMG * PX * 2},0)`}>{panel(diffM, true)}</g>
        <text className="m13-tick" x={gap + (IMG * PX) / 2} y={IMG * PX + 17} textAnchor="middle">
          original
        </text>
        <text className="m13-tick" x={gap * 2 + IMG * PX * 1.5} y={IMG * PX + 17} textAnchor="middle">
          {`rank ${kk}`}
        </text>
        <text className="m13-tick" x={gap * 3 + IMG * PX * 2.5} y={IMG * PX + 17} textAnchor="middle">
          error
        </text>
      </svg>
      <Readout live>
        <div className="m13-pre">
          {`k = ${kk}: kept ${fmt(share * 100, 1)}% of the variance, error ${fmt(err * 100, 1)}%  (1 - kept = ${fmt((1 - share) * 100, 1)}%)\n`}
          {`95% needs k = ${need95} of 32.  Storage: ${params} numbers instead of ${IMG * IMG}\n`}
          {`σ1 = ${fmt(svd.s[0])}, σ${kk} = ${fmt(svd.s[kk - 1])}`}
        </div>
      </Readout>
    </Widget>
  )
}
