import { useMemo, useState } from 'react'
import { Controls, Fig, Readout, Slider, useSweep } from '../../../components'
import { DET_COUNT, GT_COUNT, atThreshold, cocoAP, envelope, makeDetections, prCurve } from './m05pr'
import './m45.css'

const BX = 20
const BY = 262
const BW = 280
const BH = 210
const PX = 366
const PW = 250
const PH = 210

export function PrCurveBuilder() {
  const dets = useMemo(() => makeDetections(), [])
  const curve = useMemo(() => prCurve(dets, GT_COUNT), [dets])
  const env = useMemo(() => envelope(curve.precision), [curve])
  const ap = useMemo(() => cocoAP(dets, GT_COUNT), [dets])
  const [thr, setThr] = useState(0.5)
  const anim = useSweep({ from: 0.95, to: 0.05, steps: 18, value: thr, setValue: setThr, intervalMs: 450 })
  const at = atThreshold(dets, GT_COUNT, thr)
  const bw = BW / DET_COUNT
  const px = (r: number) => PX + r * PW
  const py = (p: number) => BY - p * PH

  // envelope as a step path (recall on x), and the raw curve as a polyline
  let envPath = `M ${px(0)} ${py(env[0])}`
  let prev = 0
  curve.recall.forEach((r, i) => {
    envPath += ` L ${px(r)} ${py(env[i])}`
    if (i + 1 < env.length && env[i + 1] !== env[i]) envPath += ` L ${px(r)} ${py(env[i + 1])}`
    prev = r
  })
  const area = `${envPath} L ${px(prev)} ${py(0)} L ${px(0)} ${py(0)} Z`
  const rawAll = curve.recall.map((r, i) => `${px(r)},${py(curve.precision[i])}`)
  const rawSolid = rawAll.slice(0, at.kept)
  const curP = at.kept ? curve.precision[at.kept - 1] : 1
  const curR = at.kept ? curve.recall[at.kept - 1] : 0
  const pct = (v: number) => v.toFixed(2)

  return (
    <Fig
      wide
      ref={anim.ref}
      controls={
        <Controls anim={anim} label="Confidence threshold sweep">
          <Slider label="score threshold" min={0.05} max={0.95} step={0.01} value={thr} onChange={setThr} />
        </Controls>
      }
      readout={
        <Readout live>
          threshold <b>{pct(thr)}</b>: {at.kept} of {DET_COUNT} detections kept, against {GT_COUNT} ground-truth objects. TP = <b>{at.tp}</b>, FP = <b>{at.fp}</b>, FN = <b>{at.fn}</b>.{' '}
          precision = {at.tp}/{at.kept || 0} = <b>{pct(at.precision)}</b>, recall = {at.tp}/{GT_COUNT} = <b>{pct(at.recall)}</b>.
          <br />
          AP (COCO style, 101 recall points, monotone envelope) = <b>{pct(ap)}</b>. It does not depend on the threshold: it summarizes the whole curve.
        </Readout>
      }
      caption={
        <>
          <strong>Left:</strong> the 40 detections sorted by score. Green bars matched a ground-truth box at IoU 0.5 (TP), magenta bars did not (FP). The horizontal line is the
          confidence threshold and bars below it are dropped. <strong>Right:</strong> each prefix of the sorted list is one point of the precision-recall curve.
          The solid part is what your threshold keeps, the shaded area under the dashed envelope is AP. A lower threshold moves right: recall rises, precision falls.
        </>
      }
    >
      <svg viewBox="0 0 640 310" role="img" aria-label={`Left, forty detections sorted by score as bars colored by true or false positive with a threshold line at ${pct(thr)}. Right, the precision recall curve with the current operating point at precision ${pct(at.precision)} and recall ${pct(at.recall)}. AP is ${pct(ap)}.`}>
        {/* bars */}
        {dets.map((d, i) => (
          <rect
            key={i}
            className={d.tp ? 's-okf' : 's-heatf'}
            style={{ filter: 'none', opacity: d.score >= thr ? 1 : 0.22 }}
            x={BX + i * bw + 0.6}
            y={BY - d.score * BH}
            width={bw - 1.2}
            height={d.score * BH}
          />
        ))}
        <line className="s-grid" x1={BX} x2={BX + BW} y1={BY} y2={BY} />
        <line className="s-lineacc" x1={BX - 4} x2={BX + BW} y1={BY - thr * BH} y2={BY - thr * BH} />
        <text className="t t-s t-acc end" x={BX + BW} y={BY - thr * BH - 5}>
          threshold {pct(thr)}
        </text>
        <text className="t t-s" x={BX} y={BY + 18}>
          detections by score, high to low
        </text>
        <text className="t t-s" x={BX} y={22}>
          score
        </text>
        {/* PR plot */}
        {[0, 0.25, 0.5, 0.75, 1].map((g) => (
          <g key={g}>
            <line className="s-grid" x1={px(0)} x2={px(1)} y1={py(g)} y2={py(g)} />
            <line className="s-grid" x1={px(g)} x2={px(g)} y1={py(0)} y2={py(1)} />
            <text className="t t-s end" x={px(0) - 5} y={py(g) + 4}>
              {g}
            </text>
            <text className="t t-s mid" x={px(g)} y={py(0) + 14}>
              {g}
            </text>
          </g>
        ))}
        <path className="s-acc" style={{ fillOpacity: 0.5, stroke: 'none' }} d={area} />
        <path className="s-lineheat s-dash s-none" style={{ filter: 'none' }} d={envPath} />
        <polyline className="s-line" style={{ opacity: 0.3 }} points={rawAll.join(' ')} fill="none" />
        {rawSolid.length > 1 && <polyline className="s-lineacc" style={{ filter: 'none' }} points={rawSolid.join(' ')} fill="none" />}
        <circle className="s-heatf" cx={px(curR)} cy={py(curP)} r={6} />
        <text className="t t-s mid" x={px(0.5)} y={py(0) + 30}>
          recall
        </text>
        <text className="t t-s" x={px(0) - 6} y={22}>
          precision
        </text>
        <text className="t t-s t-heat" x={px(0.5)} y={py(0.1)}>
          AP = {pct(ap)}
        </text>
      </svg>
    </Fig>
  )
}
