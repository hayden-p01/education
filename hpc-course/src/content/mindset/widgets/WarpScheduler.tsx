import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Readout, Widget, svg, useAnimation } from '../../../components'
import { el } from './util'

const B = 4
const TMAX = 600
const WIN = 56
const CW = 12
const X0 = 74
const Y0 = 30
const RH = 24
const MS = [0, 320, 200, 120, 70, 35]

type Sim = { st: number[][]; issue: number[]; util: number; W: number; L: number }

function run(W: number, L: number): Sim {
  const left: number[] = []
  const wait: number[] = []
  const st: number[][] = []
  const issue: number[] = []
  let ptr = 0
  let issued = 0
  for (let i = 0; i < W; i++) {
    left.push(B)
    wait.push(0)
    st.push(new Array<number>(TMAX))
  }
  for (let tt = 0; tt < TMAX; tt++) {
    const was = wait.slice()
    let pick = -1
    if (was[ptr] === 0) pick = ptr
    else
      for (let k = 0; k < W; k++) {
        if (was[k] === 0) {
          pick = k
          break
        }
      }
    for (let i = 0; i < W; i++) st[i][tt] = was[i] > 0 ? 0 : i === pick ? 2 : 1
    issue.push(pick)
    for (let i = 0; i < W; i++) if (was[i] > 0) wait[i]--
    if (pick >= 0) {
      issued++
      ptr = pick
      left[pick]--
      if (left[pick] === 0) {
        wait[pick] = L
        left[pick] = B
      }
    }
  }
  return { st, issue, util: issued / TMAX, W, L }
}

export function WarpScheduler() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [W, setW] = useState(6)
  const [L, setL] = useState(20)
  const [sp, setSp] = useState(3)
  const sim = useMemo(() => run(W, L), [W, L])
  const utils = useMemo(() => Array.from({ length: 8 }, (_, i) => run(i + 1, L).util), [L])

  const anim = useAnimation({
    steps: TMAX - WIN,
    intervalMs: 320,
    initial: 0,
    initialSpeed: 320 / MS[3],
    hold: 0,
    onFrame: (f) => {
      const sv = svgRef.current
      if (!sv) return
      const t = f + WIN - 1
      svg.wipe(sv)
      const t0 = Math.max(0, t - WIN + 1)
      sv.appendChild(el('text', { class: 't t-s', x: X0, y: 16 }, 'cycle ' + t0))
      sv.appendChild(el('text', { class: 't t-s end', x: X0 + WIN * CW, y: 16 }, 'cycle ' + t + ' (now)'))
      for (let i = 0; i < 8; i++) {
        const y = Y0 + i * RH
        sv.appendChild(el('text', { class: 't t-s', x: 8, y: y + 15 }, 'warp ' + i))
        for (let c = t0; c <= t; c++) {
          const x = X0 + (c - t0) * CW
          let cls = 'c-off'
          if (i < W) {
            const s = sim.st[i][c]
            cls = s === 2 ? 's-accf' : s === 1 ? 's-acc' : 's-heat'
          }
          sv.appendChild(el('rect', { class: cls, x, y, width: CW - 1, height: RH - 4, rx: 2, style: i >= W ? 'stroke-dasharray:3 2' : '' }))
        }
      }
      const yi = Y0 + 8 * RH + 4
      let idle = 0
      sv.appendChild(el('text', { class: 't t-b', x: 8, y: yi + 15 }, 'issue'))
      for (let c = t0; c <= t; c++) {
        const x = X0 + (c - t0) * CW
        const p = sim.issue[c]
        if (p < 0) idle++
        sv.appendChild(el('rect', { class: p >= 0 ? 's-okf' : 's-box', x, y: yi, width: CW - 1, height: 18, rx: 2 }))
        if (p >= 0) sv.appendChild(el('text', { class: 't t-s mid t-on2', x: x + (CW - 1) / 2, y: yi + 13, style: 'font-size:9px' }, String(p)))
      }
      const by = 268
      const bh = 38
      sv.appendChild(el('text', { class: 't t-s', x: 8, y: by - 4 }, 'issue-slot utilization by resident warps (at this latency):'))
      for (let w = 1; w <= 8; w++) {
        const u = utils[w - 1]
        const bx = X0 + (w - 1) * 78
        sv.appendChild(el('rect', { class: w === W ? 's-accf' : 's-acc', x: bx, y: by + bh - u * bh, width: 60, height: Math.max(1, u * bh), rx: 2 }))
        sv.appendChild(el('text', { class: 't t-s mid', x: bx + 30, y: by + bh + 14 }, w + (w === 1 ? ' warp' : ' warps')))
        sv.appendChild(el('text', { class: 't t-s mid' + (w === W ? ' t-b' : ''), x: bx + 30, y: by + bh - u * bh - 3 }, Math.round(u * 100) + '%'))
      }
      let ready = 0
      let stalled = 0
      const issuing = sim.issue[t]
      for (let i = 0; i < W; i++) {
        const s2 = sim.st[i][t]
        if (s2 === 1) ready++
        else if (s2 === 0) stalled++
      }
      const win = t - t0 + 1
      return (
        `Cycle <b>${t}</b>: ` +
        (issuing >= 0 ? `scheduler issues from <b>warp ${issuing}</b>` : '<span class="hot">no warp is ready, the issue slot is wasted</span>') +
        `. Of ${W} resident warps, ${stalled} wait on a load and ${ready} are ready and queued.` +
        `<br>Idle issue slots in this window: <b>${idle} of ${win}</b>. Steady-state utilization with ${W} warp${W > 1 ? 's' : ''} and latency ${sim.L}: <b>${Math.round(sim.util * 100)}%</b>` +
        ` (formula: min(1, ${W} × ${B} / ${B + sim.L}) = ${Math.round(Math.min(1, (W * B) / (B + sim.L)) * 100)}%).`
      )
    },
  })

  const { redraw, setSpeed } = anim
  useEffect(() => redraw(), [W, L, redraw])
  useEffect(() => setSpeed(320 / MS[sp]), [sp, setSpeed])

  return (
    <Widget title="Animation: a scheduler switching between warps" ref={anim.ref}>
        <Controls anim={anim} label="Scheduler animation controls">
          <label>
            Resident warps{' '}
            <input type="range" min={1} max={8} value={W} aria-label="Resident warps" onChange={(e) => setW(Number(e.target.value))} />
            <span className="val">{W}</span>
          </label>
          <label>
            Load latency{' '}
            <input type="range" min={8} max={40} value={L} aria-label="Load latency in cycles" onChange={(e) => setL(Number(e.target.value))} />
            <span className="val">{L} cyc</span>
          </label>
          <label>
            Speed{' '}
            <input type="range" min={1} max={5} value={sp} aria-label="Animation speed" onChange={(e) => setSp(Number(e.target.value))} />
          </label>
        </Controls>
        <div className="fig-scroll">
          <svg
            ref={svgRef}
            className="mnd-svg"
            viewBox="0 0 760 330"
            role="img"
            aria-label="Timeline of up to eight warps over a sliding window of cycles. Solid cyan cells are cycles where that warp issued an instruction. Pale cyan cells are cycles where the warp was ready but another warp issued. Magenta cells are cycles stalled on a memory load. The bottom row shows whether the scheduler issued anything that cycle. A bar chart at the bottom shows issue-slot utilization for one to eight resident warps."
          />
        </div>
        <p className="mnd-legend">
          <span><i className="mnd-sp a" />issuing</span>
          <span><i className="mnd-sp b" />ready, waiting for a slot</span>
          <span><i className="mnd-sp h" />stalled on load</span>
          <span><i className="mnd-sp s" />not resident</span>
        </p>
        <Readout ref={anim.readout} live />
    </Widget>
  )
}
