import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Readout, Widget, svg, useAnimation } from '../../../components'
import { el } from './util'

type BankCell = { bank: number; rank: number; lanes: number[] }

function build(stride: number) {
  const bankList: number[][] = Array.from({ length: 32 }, () => [])
  const cells: Record<string, BankCell> = {}
  let P = 1
  for (let lane = 0; lane < 32; lane++) {
    const a = lane * stride
    const b = a % 32
    let rank = bankList[b].indexOf(a)
    if (rank < 0) {
      bankList[b].push(a)
      rank = bankList[b].length - 1
    }
    const key = b + ':' + rank
    if (!cells[key]) cells[key] = { bank: b, rank, lanes: [] }
    cells[key].lanes.push(lane)
    if (rank + 1 > P) P = rank + 1
  }
  return { cells, P }
}

export function BankConflictAnim() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [stride, setStride] = useState(32)
  const { cells, P } = useMemo(() => build(stride), [stride])

  const anim = useAnimation({
    steps: P,
    intervalMs: P > 8 ? 220 : 650,
    hold: 2,
    initial: 0,
    onFrame: (pass) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const x0 = 30
      const p = 21
      const y0 = 52
      const rh = P > 14 ? 10 : 20
      sv.appendChild(el('text', { class: 't t-b', x: 8, y: 16 }, '32 banks (bank = word address % 32). Token = lane(s) reading that word. Row = one pass.'))
      for (let b = 0; b < 32; b++) {
        sv.appendChild(el('rect', { class: 'c-in', x: x0 + b * p, y: y0 - 8, width: p - 2, height: 6 + rh * P + 2, rx: 2, style: 'fill:none' }))
        sv.appendChild(el('text', { class: 't t-s mid', x: x0 + b * p + (p - 2) / 2, y: 34, style: 'font-size:9px' }, String(b)))
      }
      for (const key in cells) {
        const c = cells[key]
        const state = pass === 0 ? 0 : c.rank === pass - 1 ? 1 : c.rank < pass - 1 ? 2 : 0
        const cls = state === 1 ? 's-accf' : state === 2 ? 's-box' : 's-heat'
        const x = x0 + c.bank * p
        const y = y0 + c.rank * rh
        sv.appendChild(el('rect', { class: cls, x, y, width: p - 2, height: rh - 1, rx: 2, style: state === 2 ? 'opacity:0.45' : '' }))
        if (rh >= 14)
          sv.appendChild(el('text', { class: 't t-s mid' + (state === 1 ? ' t-on2' : ''), x: x + (p - 2) / 2, y: y + 14, style: 'font-size:9px' }, c.lanes.length > 1 ? '×' + c.lanes.length : String(c.lanes[0])))
      }
      let nowCells = 0
      let lanesNow = 0
      for (const key in cells) {
        const cc = cells[key]
        if (pass > 0 && cc.rank === pass - 1) {
          nowCells++
          lanesNow += cc.lanes.length
        }
      }
      let txt =
        `Address of lane i = i × ${stride}. Worst bank holds <b>${P}</b> different word${P > 1 ? 's' : ''}, so the warp access needs <b>${P} pass${P > 1 ? 'es' : ''}</b>` +
        (P === 1 ? ` (conflict-free${stride === 0 ? ', broadcast' : ''}).` : ` (<span class="hot">${P}-way bank conflict</span>, ${P}× slower than ideal).`)
      if (pass > 0) txt += `<br>Pass <b>${pass} of ${P}</b>: ${nowCells} bank${nowCells > 1 ? 's' : ''} serve ${lanesNow} lane${lanesNow > 1 ? 's' : ''} this cycle.`
      return txt
    },
  })
  const { refresh } = anim
  useEffect(() => refresh(), [stride, refresh])

  return (
    <Widget title="Animation: serving a warp's shared-memory access, one pass at a time" ref={anim.ref}>
        <Controls anim={anim} label="Bank conflict animation controls">
          <label>
            Access pattern{' '}
            <select value={stride} onChange={(e) => setStride(Number(e.target.value))}>
              <option value={1}>row: tile[0][lane] (stride 1)</option>
              <option value={2}>stride 2 words</option>
              <option value={32}>column: tile[lane][0], float tile[32][32]</option>
              <option value={33}>column, padded: tile[lane][0], float tile[32][33]</option>
              <option value={0}>broadcast: all lanes read one word</option>
            </select>
          </label>
        </Controls>
        <div className="fig-scroll">
          <svg
            ref={svgRef}
            className="mnd-svg"
            viewBox="0 0 720 400"
            role="img"
            aria-label="Thirty-two shared memory banks drawn as columns. Each lane of the warp appears as a numbered token in the bank its address maps to, stacked by the order in which the bank serves them. Passes light up one row of tokens at a time."
          />
        </div>
        <Readout ref={anim.readout} live />
    </Widget>
  )
}
