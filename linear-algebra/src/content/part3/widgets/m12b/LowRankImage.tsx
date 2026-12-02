import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { IMAGE_SIZE, lowRank, lowRankStats, makeImage, svdJacobi, type ImageKind } from './m12bMath'

const N = IMAGE_SIZE
const CELL = 6
const KINDS: { value: ImageKind; label: string }[] = [
  { value: 'scene', label: 'Scene: smooth with a few edges' },
  { value: 'stripes', label: 'Stripes: very regular' },
  { value: 'noise', label: 'Noise: no structure' },
]

const Pixels = ({ img, x0, y0 }: { img: number[][]; x0: number; y0: number }) => (
  <g>
    {img.map((row, i) =>
      row.map((v, j) => <rect key={`${i}-${j}`} className="m12b-px" x={x0 + j * CELL} y={y0 + i * CELL} width={CELL} height={CELL} fillOpacity={Math.min(1, Math.max(0, v))} />),
    )}
    <rect className="m12b-frame" x={x0} y={y0} width={N * CELL} height={N * CELL} />
  </g>
)

/** A 40 x 40 grayscale image, its rank-k copy, and the singular value spectrum with the cut marked. */
export function LowRankImage() {
  const [kind, setKind] = useState<ImageKind>('scene')
  const [k, setK] = useState(3)
  const anim = useSweep({ from: 1, to: 20, steps: 19, value: k, setValue: (v) => setK(Math.round(v)) })
  const { img, svd } = useMemo(() => {
    const im = makeImage(kind)
    return { img: im, svd: svdJacobi(im) }
  }, [kind])
  const approx = useMemo(() => lowRank(svd, k), [svd, k])
  const st = lowRankStats(svd.S, N, N, k)

  // spectrum: log scale, 4 decades below sigma_1
  const SW = 480
  const SH = 150
  const left = 36
  const plotW = SW - left - 10
  const barW = plotW / N
  const top = 14
  const plotH = 100
  const logTop = Math.log10(svd.S[0])
  const hOf = (s: number) => Math.max(0, Math.min(1, (Math.log10(Math.max(s, 1e-12)) - (logTop - 4)) / 4)) * plotH

  return (
    <Widget title="Keep k rank-1 pieces of an image" id="m12b-low-rank-image" ref={anim.ref}>
      <Controls anim={anim} label="Add pieces one at a time">
        <Select label="Image" value={kind} options={KINDS} onChange={setKind} />
        <Slider label="Rank k" min={1} max={20} step={1} value={k} onChange={setK} />
      </Controls>
      <svg className="m12b-svg" viewBox="0 0 480 240" role="img" aria-label={`A ${N} by ${N} grayscale image on the left and its rank ${k} copy on the right. The rank ${k} copy keeps ${fmt(100 * st.energyKept, 1)} percent of the squared size.`}>
        <Pixels img={img} x0={20} y0={26} />
        <Pixels img={approx} x0={268} y0={26} />
        <text className="m12b-cap" x={116} y={18} textAnchor="middle">
          original
        </text>
        <text className="m12b-cap" x={364} y={18} textAnchor="middle">
          {`rank ${k}`}
        </text>
        <text className="m12b-tick" x={240} y={236} textAnchor="middle">
          {`${st.stored} numbers instead of ${st.full}`}
        </text>
      </svg>
      <svg className="m12b-svg" viewBox={`0 0 ${SW} ${SH}`} role="img" aria-label={`Singular values of the image on a log scale. The first ${k} are kept.`}>
        <line className="m12b-axis" x1={left} y1={top + plotH} x2={SW - 10} y2={top + plotH} />
        {[0, 1, 2, 3, 4].map((d) => (
          <g key={d}>
            <line className="m12b-grid" x1={left} y1={top + plotH - (d / 4) * plotH} x2={SW - 10} y2={top + plotH - (d / 4) * plotH} />
            <text className="m12b-tick" x={left - 4} y={top + plotH - (d / 4) * plotH + 4} textAnchor="end">
              {d === 4 ? '1' : `1e-${4 - d}`}
            </text>
          </g>
        ))}
        {svd.S.map((s, i) => (
          <rect key={i} className={i < k ? 'm12b-bar-keep' : 'm12b-bar-drop'} x={left + i * barW + 1} y={top + plotH - hOf(s)} width={barW - 2} height={hOf(s)} />
        ))}
        <line className="m12b-cut" x1={left + k * barW} y1={top - 4} x2={left + k * barW} y2={top + plotH} />
        <text className="m12b-tick" x={SW / 2} y={SH - 8} textAnchor="middle">
          {`index i of σ (relative to σ1 = ${fmt(svd.S[0], 1)})`}
        </text>
      </svg>
      <Readout live>
        <div className="m12b-pre">
          {`kept: σ1 … σ${k}   dropped: σ${k + 1} … σ${N}\n`}
          {`spectral error ‖A − A_k‖₂ = σ${k + 1} = ${fmt(st.spectral, 3)}\n`}
          {`Frobenius error = ${fmt(st.frobenius, 3)} (${fmt(100 * st.relFrobenius, 1)}% of ‖A‖F)\n`}
          {`storage k(m + n + 1) = ${st.stored} of ${st.full} (${fmt((100 * st.stored) / st.full, 0)}%)`}
        </div>
      </Readout>
    </Widget>
  )
}
