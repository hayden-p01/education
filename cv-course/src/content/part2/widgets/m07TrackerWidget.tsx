import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Fig, Readout, Toggle, svg, useAnimation } from '../../../components'
import { makeScenario, N_FRAMES, runTracker, WORLD_H, WORLD_W, type Pass } from './m07Logic'
import './m67.css'

const S2 = 2
const tk = (id: number) => (id - 1) % 6

function drawMatrix(sv: SVGSVGElement, x0: number, y0: number, title: string, pass: Pass | null, scores: number[], note: string) {
  svg.T(sv, 't-b', x0, y0 + 12, title)
  if (!pass || pass.rows.length === 0 || pass.cols.length === 0) {
    svg.T(sv, 't-s', x0, y0 + 34, pass ? 'nothing to match here' : note)
    return
  }
  const lab = 40
  const cw = Math.min(54, (300 - lab) / pass.cols.length)
  const ch = 22
  pass.cols.forEach((di, c) => {
    svg.T(sv, 'mid t-s', x0 + lab + c * cw + cw / 2, y0 + 30, `D${di}`)
    svg.T(sv, 'mid t-s', x0 + lab + c * cw + cw / 2, y0 + 42, scores[di].toFixed(2))
  })
  pass.rows.forEach((id, r) => {
    const y = y0 + 48 + r * ch
    svg.T(sv, `tkt${tk(id)} t-b`, x0, y + 15, `#${id}`)
    pass.cols.forEach((_, c) => {
      const v = pass.iou[r][c]
      const x = x0 + lab + c * cw
      svg.S(sv, 'rect', 's-panel', { x, y, width: cw - 2, height: ch - 2, rx: 2 })
      svg.S(sv, 'rect', 'cell-hit', { x, y, width: cw - 2, height: ch - 2, rx: 2, 'fill-opacity': Math.min(0.85, v).toFixed(2) })
      svg.T(sv, 'mid', x + (cw - 2) / 2, y + 15, v.toFixed(2))
    })
  })
  for (const [r, c] of pass.match) svg.S(sv, 'rect', 'cell-pick', { x: x0 + lab + c * cw, y: y0 + 48 + r * ch, width: cw - 2, height: ch - 2, rx: 2 })
}

export function TrackerStepper() {
  const frames = useMemo(() => makeScenario(), [])
  const sort = useMemo(() => runTracker(frames, false), [frames])
  const byte = useMemo(() => runTracker(frames, true), [frames])
  const [useByte, setUseByte] = useState(false)
  const [showGt, setShowGt] = useState(true)
  const svgRef = useRef<SVGSVGElement>(null)
  const recs = useByte ? byte : sort
  const other = useByte ? sort : byte

  const anim = useAnimation({
    steps: N_FRAMES - 1,
    intervalMs: 1100,
    initial: 0,
    onFrame: (t) => {
      const sv = svgRef.current
      if (!sv) return
      const fr = frames[t]
      const rec = recs[t]
      const scores = fr.dets.map((d) => d.score)
      svg.wipe(sv)
      svg.S(sv, 'rect', 's-panel', { x: 0, y: 0, width: WORLD_W * S2, height: WORLD_H * S2, rx: 6 })
      // trails
      for (let k = 0; k <= t; k++)
        for (const o of recs[k].out) {
          if (o.coast) continue
          svg.S(sv, 'circle', `tkt${tk(o.id)}`, { cx: ((o.box[0] + o.box[2]) / 2) * S2, cy: ((o.box[1] + o.box[3]) / 2) * S2, r: 1.8, opacity: 0.45 })
        }
      if (showGt)
        for (const g of fr.gt) svg.S(sv, 'rect', 'gt', { x: g.box[0] * S2, y: g.box[1] * S2, width: (g.box[2] - g.box[0]) * S2, height: (g.box[3] - g.box[1]) * S2 })
      // detections
      fr.dets.forEach((d, i) => {
        const hi = d.score >= 0.5
        svg.S(sv, 'rect', hi ? 'det-hi' : 'det-lo', { x: d.box[0] * S2, y: d.box[1] * S2, width: (d.box[2] - d.box[0]) * S2, height: (d.box[3] - d.box[1]) * S2 })
        svg.T(sv, hi ? 't-s' : 't-s t-heat', d.box[0] * S2, d.box[3] * S2 + 11, `D${i} ${d.score.toFixed(2)}`)
      })
      // predictions
      for (const p of rec.preds) svg.S(sv, 'rect', 'pred', { x: p.box[0] * S2 - 2, y: p.box[1] * S2 - 2, width: (p.box[2] - p.box[0]) * S2 + 4, height: (p.box[3] - p.box[1]) * S2 + 4 })
      // tracks after update
      for (const o of rec.out) {
        svg.S(sv, 'rect', `trk tk${tk(o.id)}${o.coast ? ' s-dash' : ''}`, { x: o.box[0] * S2, y: o.box[1] * S2, width: (o.box[2] - o.box[0]) * S2, height: (o.box[3] - o.box[1]) * S2, rx: 2 })
        svg.T(sv, `tkt${tk(o.id)} t-b`, o.box[0] * S2 + 2, o.box[1] * S2 - 4, `#${o.id}${o.coast ? ' lost' : ''}`)
      }
      for (const b of rec.born) {
        const d = fr.dets[b.det].box
        svg.T(sv, 't-b t-acc', d[2] * S2 + 3, d[1] * S2 + 10, 'new')
      }
      // legend line
      svg.T(sv, 't-s', 6, WORLD_H * S2 - 6, 'dotted: truth · solid: detection · dashed gray: low score · dashed cyan: Kalman prediction')
      // matrices
      const y0 = WORLD_H * S2 + 12
      drawMatrix(sv, 4, y0, 'Pass 1: tracks × high-score dets (IoU)', rec.pass1, scores, '')
      drawMatrix(sv, 336, y0, useByte ? 'Pass 2: leftover tracks × low-score dets' : 'Pass 2 (ByteTrack) is off', rec.pass2, scores, 'low-score detections are thrown away')

      const s = rec.stats
      const o = other[t].stats
      const nameOf = (id: number) => `#${id}`
      const lines = [
        `<b>Frame ${t} of ${N_FRAMES - 1}</b> · ${useByte ? 'ByteTrack (two passes)' : 'SORT-style (high-score only)'} · ${fr.dets.length} detections (${fr.dets.filter((d) => d.score >= 0.5).length} high, ${fr.dets.filter((d) => d.score < 0.5).length} low)`,
        `matched: ${rec.matched.map((m) => `${nameOf(m.id)}↔D${m.det}${m.low ? ' (low)' : ''}`).join(', ') || 'none'} · unmatched tracks: ${rec.unmatched.map(nameOf).join(', ') || 'none'} · new: ${rec.born.map((b) => nameOf(b.id)).join(', ') || 'none'}${rec.deleted.length ? ` · <span class="bad">deleted: ${rec.deleted.map(nameOf).join(', ')}</span>` : ''}`,
        `so far: ID switches <b class="${s.idsw ? 'bad' : 'good'}">${s.idsw}</b> · lost (deleted) tracks <b>${s.deleted}</b> · IDs issued ${s.created} for 3 objects · misses ${s.fn} · false positives ${s.fp} · MOTA = 1 − (${s.fn} + ${s.fp} + ${s.idsw}) / ${s.gt} = <b>${s.mota.toFixed(3)}</b>`,
        `${useByte ? 'SORT-style' : 'ByteTrack'} at the same frame: ID switches ${o.idsw}, lost tracks ${o.deleted}, MOTA ${o.mota.toFixed(3)}`,
      ]
      return lines.join('<br>')
    },
  })
  const { redraw } = anim
  useEffect(() => redraw(), [useByte, showGt, redraw])

  return (
    <Fig
      ref={anim.ref}
      id="tracker-stepper"
      controls={
        <Controls anim={anim} label="Tracker controls" showBack speeds={[1, 2, 4]}>
          <Toggle label="ByteTrack second pass (use low-score detections)" checked={useByte} onChange={setUseByte} />
          <Toggle label="Show ground truth" checked={showGt} onChange={setShowGt} />
        </Controls>
      }
      readout={<Readout ref={anim.readout} live />}
      caption={
        <>
          <strong>Tracker stepper.</strong> Three objects over 20 frames with seeded detector noise: the cyan and magenta objects cross near frame 9, the lime object is partly occluded on frames 11 to 13 (its detections drop to a score near 0.3), and a few low-score clutter boxes appear on empty background. Each step runs predict (constant-velocity Kalman on the box center), builds the IoU matrix, solves it with the Hungarian algorithm, and applies the gate (IoU at least 0.2). Switch the second pass on and compare: with it off, the occluded track starves for three frames, is deleted, and the object returns under a new ID.
        </>
      }
    >
      <svg
        ref={svgRef}
        className="fluid"
        viewBox={`0 0 ${WORLD_W * S2} ${WORLD_H * S2 + 12 + 48 + 4 * 22 + 6}`}
        role="img"
        aria-label="Top: boxes of three moving objects with detections, Kalman predictions and track boxes. Bottom: IoU cost matrices for the first and second association pass."
      />
    </Fig>
  )
}
