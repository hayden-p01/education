import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { gaussianVectors, histogram, mean, pairCosines, std } from './m06Math'

const DIMS = [2, 3, 10, 30, 100, 300, 768] as const
const NV = 50
const NB = 50
const W = 440
const H = 200
const X0 = 20
const X1 = 420
const BASE = 160
const TOP = 20

/** Histogram of cosines between random vectors: spread 1/sqrt(d), shared offset (narrow cone), centering. */
export function CosineSpread() {
  const [idx, setIdx] = useState(2)
  const [kappa, setKappa] = useState(0)
  const [center, setCenter] = useState(false)
  const anim = useSweep({ from: 0, to: DIMS.length - 1, steps: DIMS.length - 1, value: idx, setValue: (v) => setIdx(Math.round(v)), intervalMs: 700 })

  const i = Math.round(idx)
  const d = DIMS[i]
  const G = useMemo(() => gaussianVectors(NV, d, 100 + d), [d])
  const cos = useMemo(() => pairCosines(G, kappa, center), [G, kappa, center])
  const hist = useMemo(() => histogram(cos, NB), [cos])
  const hmax = Math.max(...hist, 1)
  const bw = (X1 - X0) / NB
  const sx = (c: number) => X0 + ((c + 1) / 2) * (X1 - X0)
  const m = mean(cos)
  const s = std(cos)
  const ref = 1 / Math.sqrt(d)

  return (
    <Widget title="How wide are random cosines?" id="m06-cosine-spread" ref={anim.ref}>
      <Controls anim={anim} label="Step through dimensions">
        <Slider label="Dimension d" min={0} max={DIMS.length - 1} step={1} value={i} onChange={setIdx} format={(v) => String(DIMS[Math.round(v)])} />
        <Slider label="Shared offset κ" min={0} max={2} step={0.25} value={kappa} onChange={setKappa} />
        <Toggle label="Subtract the mean vector" checked={center} onChange={setCenter} />
      </Controls>
      <svg
        className="m06-svg m06-svg-wide"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Histogram of cosines between all pairs of ${NV} random vectors in ${d} dimensions. Mean ${fmt(m, 2)}, standard deviation ${fmt(s, 3)}, against 1 over root d equal to ${fmt(ref, 3)}.`}
      >
        <line className="m06-axis" x1={X0} y1={BASE} x2={X1} y2={BASE} />
        {hist.map((h, k) => {
          const bh = (h / hmax) * (BASE - TOP)
          return <rect key={k} className="m06-bar" x={X0 + k * bw + 0.5} y={BASE - bh} width={bw - 1} height={bh} />
        })}
        <line className="m06-refline" x1={sx(-ref)} y1={TOP} x2={sx(-ref)} y2={BASE} />
        <line className="m06-refline" x1={sx(ref)} y1={TOP} x2={sx(ref)} y2={BASE} />
        {[-1, 0, 1].map((c) => (
          <text key={c} className="m06-tick" x={sx(c)} y={BASE + 18} textAnchor="middle">
            {c}
          </text>
        ))}
        <text className="m06-tick" x={X0 + (X1 - X0) / 2} y={H - 6} textAnchor="middle">
          cosine of a pair
        </text>
      </svg>
      <Readout live>
        <div className="m06-pre">
          {`d = ${d},  ${cos.length} pairs of ${NV} vectors\n`}
          {`mean cosine = ${fmt(m, 3)}\n`}
          {`std of cosine = ${fmt(s, 3)}   (1/√d = ${fmt(ref, 3)}, dashed lines at ±1/√d)`}
        </div>
      </Readout>
    </Widget>
  )
}
