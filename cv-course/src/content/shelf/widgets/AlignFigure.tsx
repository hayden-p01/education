import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Fig, Readout, Select, svg, useAnimation } from '../../../components'
import { SCENARIOS, alignTable, traceback } from './align'
import type { Op } from './align'

const CELL = 36
const TX = 96
const TY = 214
const BW = 62
const BX = (k: number) => 16 + k * 76
const LABEL: Record<Op, string> = { match: 'match', swap: 'swap', sub: 'wrong', extra: 'extra', missing: 'missing' }

export default function AlignFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [sc, setSc] = useState(0)
  const { obs, plan } = SCENARIOS[sc]
  const D = useMemo(() => alignTable(obs, plan), [obs, plan])
  const path = useMemo(() => traceback(D, obs, plan), [D, obs, plan])
  const n = obs.length
  const m = plan.length

  const anim = useAnimation({
    steps: n + path.length,
    intervalMs: 700,
    onFrame: (t) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const rowsFilled = Math.min(t, n)
      const revealed = path.slice(Math.max(0, path.length - Math.max(0, t - n)))
      const onPath = new Set<string>()
      let ci = n
      let cj = m
      onPath.add(`${n},${m}`)
      for (let k = path.length - 1; k >= path.length - revealed.length; k--) {
        const s = path[k]
        const di = s.op === 'swap' ? 2 : s.op === 'missing' ? 0 : 1
        const dj = s.op === 'swap' ? 2 : s.op === 'extra' ? 0 : 1
        ci -= di
        cj -= dj
        onPath.add(`${ci},${cj}`)
      }
      // lanes
      svg.T(sv, 't-s', 16, 18, 'planned')
      svg.T(sv, 't-s', 16, 118, 'observed')
      const covered = { obs: new Set<number>(), plan: new Set<number>() }
      for (const s of revealed) {
        const oi = s.op === 'swap' ? [s.i - 2, s.i - 1] : s.op === 'missing' ? [] : [s.i - 1]
        const pj = s.op === 'swap' ? [s.j - 2, s.j - 1] : s.op === 'extra' ? [] : [s.j - 1]
        oi.forEach((x) => covered.obs.add(x))
        pj.forEach((x) => covered.plan.add(x))
      }
      plan.forEach((p, j) => {
        const cls = covered.plan.has(j) ? 's-box' : 's-box'
        svg.R(sv, cls, BX(j), 26, BW, 30, 4)
        svg.T(sv, 'mid t-s', BX(j) + BW / 2, 45, p)
      })
      obs.forEach((o, i) => {
        svg.R(sv, 's-box', BX(i), 126, BW, 30, 4)
        svg.T(sv, 'mid t-s', BX(i) + BW / 2, 145, o)
      })
      for (const s of revealed) {
        const link = (i0: number, j0: number, cls: string) => svg.L(sv, cls, BX(i0) + BW / 2, 126, BX(j0) + BW / 2, 56)
        if (s.op === 'match') {
          link(s.i - 1, s.j - 1, 's-lineacc')
          svg.R(sv, 's-ok', BX(s.i - 1), 126, BW, 30, 4)
          svg.R(sv, 's-ok', BX(s.j - 1), 26, BW, 30, 4)
          svg.T(sv, 'mid t-s', BX(s.i - 1) + BW / 2, 145, obs[s.i - 1])
          svg.T(sv, 'mid t-s', BX(s.j - 1) + BW / 2, 45, plan[s.j - 1])
        } else if (s.op === 'swap') {
          for (const [a, b] of [[s.i - 2, s.j - 1], [s.i - 1, s.j - 2]]) {
            link(a, b, 's-lineacc')
          }
          for (const k of [0, 1]) {
            svg.R(sv, 's-acc', BX(s.i - 2 + k), 126, BW, 30, 4)
            svg.R(sv, 's-acc', BX(s.j - 2 + k), 26, BW, 30, 4)
            svg.T(sv, 'mid t-s', BX(s.i - 2 + k) + BW / 2, 145, obs[s.i - 2 + k])
            svg.T(sv, 'mid t-s', BX(s.j - 2 + k) + BW / 2, 45, plan[s.j - 2 + k])
          }
          svg.T(sv, 'mid t-acc t-b', (BX(s.i - 2) + BX(s.i - 1) + BW) / 2, 90, 'swap')
        } else if (s.op === 'sub') {
          link(s.i - 1, s.j - 1, 's-lineheat')
          svg.R(sv, 's-heat', BX(s.i - 1), 126, BW, 30, 4)
          svg.R(sv, 's-heat', BX(s.j - 1), 26, BW, 30, 4)
          svg.T(sv, 'mid t-s', BX(s.i - 1) + BW / 2, 145, obs[s.i - 1])
          svg.T(sv, 'mid t-s', BX(s.j - 1) + BW / 2, 45, plan[s.j - 1])
        } else if (s.op === 'extra') {
          svg.R(sv, 's-heat', BX(s.i - 1), 126, BW, 30, 4)
          svg.T(sv, 'mid t-s', BX(s.i - 1) + BW / 2, 145, obs[s.i - 1])
          svg.T(sv, 'mid t-heat t-b', BX(s.i - 1) + BW / 2, 174, 'extra')
        } else {
          svg.R(sv, 's-pend', BX(s.j - 1), 26, BW, 30, 4)
          svg.T(sv, 'mid t-heat t-b', BX(s.j - 1) + BW / 2, 74, 'missing')
        }
      }
      // DP table
      svg.T(sv, 't-s', 16, TY - 28, 'D[i][j]: rows = observed prefix, columns = planned prefix')
      for (let j = 0; j <= m; j++) svg.T(sv, 'mid t-s', TX + j * CELL + CELL / 2, TY - 6, j === 0 ? '' : plan[j - 1].slice(0, 4))
      for (let i = 0; i <= n; i++) {
        svg.T(sv, 't-s', 16, TY + i * CELL + CELL / 2 + 4, i === 0 ? '' : obs[i - 1].slice(0, 4))
        for (let j = 0; j <= m; j++) {
          const filled = i === 0 || j === 0 || i <= rowsFilled
          if (!filled) {
            svg.R(sv, 's-pend', TX + j * CELL + 1, TY + i * CELL + 1, CELL - 2, CELL - 2, 3)
            continue
          }
          const end = i === n && j === m && t > n
          const cls = end ? 's-ok' : onPath.has(`${i},${j}`) ? 's-acc' : 's-box'
          svg.R(sv, cls, TX + j * CELL + 1, TY + i * CELL + 1, CELL - 2, CELL - 2, 3)
          svg.T(sv, 'mid t-b', TX + j * CELL + CELL / 2, TY + i * CELL + CELL / 2 + 4, String(D[i][j]))
        }
      }
      const last = D[n][m]
      const ops = path.map((p) => p.op)
      const cnt = (o: Op) => ops.filter((x) => x === o).length
      if (t <= n) return `<b>Filling row ${t} of ${n}.</b> Each cell is the cheapest of: diagonal (match free, wrong product +1), above (extra item +1), left (missing item +1), or a swap from two cells back (+1).`
      const shown = revealed.map((s) => LABEL[s.op]).join(', ')
      if (revealed.length < path.length) return `<b>Tracing back from D[${n}][${m}] = ${last}.</b> Steps so far (from the end): ${shown}`
      return `<b>Edit distance ${last}:</b> ${cnt('swap')} swap, ${cnt('extra')} extra, ${cnt('missing')} missing, ${cnt('sub')} wrong, ${cnt('match')} match. Every item after the first gap still lines up.`
    },
  })
  const { refresh } = anim
  useEffect(() => refresh(), [sc, refresh])

  return (
    <Fig
      ref={anim.ref}
      wide
      controls={
        <Controls anim={anim} label="Sequence alignment controls">
          <Select label="Row" value={sc} options={SCENARIOS.map((s, i) => ({ value: i, label: s.name }))} onChange={setSc} />
        </Controls>
      }
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>Aligning one observed row to its planned row.</strong> The table is filled row by row, then the cheapest path is traced back from the bottom right corner. Green lanes are matches, cyan is a swap of
          neighbours, magenta is an extra item or a wrong product, and a dashed box is a planned item that was not seen.
        </>
      }
    >
      <svg ref={svgRef} viewBox="0 0 640 560" role="img" aria-label="Observed and planned SKU sequences for one shelf row, aligned by edit distance, with the dynamic programming table below." />
    </Fig>
  )
}
