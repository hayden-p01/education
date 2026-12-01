import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Readout, Widget, svg, useAnimation } from '../../../components'
import { el } from './util'

type StepInfo = { lab: string; txt: string; mask: boolean[]; useful: number }
type Mode = 'parity' | 'quarter' | 'allA' | 'allB'

function build(mode: Mode) {
  const pred: boolean[] = []
  let nA = 0
  for (let lane = 0; lane < 32; lane++) {
    const p = mode === 'parity' ? lane % 2 === 0 : mode === 'quarter' ? lane < 8 : mode === 'allA'
    pred.push(p)
    if (p) nA++
  }
  const all = pred.map(() => true)
  const steps: StepInfo[] = [{ lab: 'cmp', txt: 'evaluate the predicate', mask: all, useful: 32 }]
  if (nA > 0) for (let k = 1; k <= 3; k++) steps.push({ lab: 'A' + k, txt: `path A, instruction ${k} of 3`, mask: pred, useful: nA })
  if (nA < 32) for (let k = 1; k <= 2; k++) steps.push({ lab: 'B' + k, txt: `path B, instruction ${k} of 2`, mask: pred.map((x) => !x), useful: 32 - nA })
  steps.push({ lab: 'join', txt: 'reconverge', mask: all, useful: 32 })
  return { steps, pred, nA }
}

export function DivergenceAnim() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<Mode>('parity')
  const { steps, pred, nA } = useMemo(() => build(mode), [mode])

  const anim = useAnimation({
    steps: steps.length,
    intervalMs: 650,
    onFrame: (idx) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const cur = idx > 0 ? steps[idx - 1] : null
      const mask = cur ? cur.mask : null
      const x0 = 50
      const p = 20
      sv.appendChild(el('text', { class: 't t-b', x: 8, y: 20 }, 'warp lanes (solid = active this cycle)'))
      for (let lane = 0; lane < 32; lane++) {
        const on = mask ? mask[lane] : false
        sv.appendChild(el('rect', { class: on ? 's-accf' : 'c-off', x: x0 + lane * p, y: 30, width: p - 2, height: 26, rx: 3 }))
        sv.appendChild(el('text', { class: 't t-s mid' + (on ? ' t-on2' : ''), x: x0 + lane * p + (p - 2) / 2, y: 47, style: 'font-size:9px' }, String(lane)))
        sv.appendChild(el('text', { class: 't t-s mid', x: x0 + lane * p + (p - 2) / 2, y: 70, style: 'font-size:10px' }, pred[lane] ? 'A' : 'B'))
      }
      sv.appendChild(el('text', { class: 't t-s', x: 8, y: 70 }, 'takes'))
      sv.appendChild(el('text', { class: 't t-s', x: 8, y: 100 }, 'if (cond) { A1; A2; A3; } else { B1; B2; }'))
      sv.appendChild(el('text', { class: 't t-b', x: 8, y: 126 }, 'issue slots, one column per instruction (bar = active lanes / 32)'))
      const cw = 36
      const bx0 = 50
      const by0 = 140
      const bh = 120
      let used = 0
      let useful = 0
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i]
        const x = bx0 + i * (cw + 8)
        const done = i < idx
        const now = i === idx - 1
        sv.appendChild(el('rect', { class: 's-box' + (done ? '' : ' s-dash'), x, y: by0, width: cw, height: bh, rx: 3, style: done ? '' : 'stroke-dasharray:4 3' }))
        if (done) {
          const h = (bh * s.useful) / 32
          sv.appendChild(el('rect', { class: now ? 's-accf' : 's-acc', x, y: by0 + bh - h, width: cw, height: h, rx: 3 }))
          sv.appendChild(el('text', { class: 't t-s mid', x: x + cw / 2, y: by0 + bh - h - 4, style: 'font-size:10px' }, String(s.useful)))
          used++
          useful += s.useful
        }
        sv.appendChild(el('text', { class: 't t-b mid', x: x + cw / 2, y: by0 + bh + 16 }, s.lab))
      }
      const eff = used ? useful / (32 * used) : 0
      const tx = bx0 + 7 * (cw + 8) + 14
      sv.appendChild(el('text', { class: 't t-b', x: tx, y: by0 + 20 }, 'slots used: ' + used))
      sv.appendChild(el('text', { class: 't t-b', x: tx, y: by0 + 42 }, 'lane utilization:'))
      sv.appendChild(el('text', { class: 't t-h ' + (eff < 0.8 && used === steps.length ? 't-heat' : 't-acc'), x: tx, y: by0 + 70 }, used ? Math.round(eff * 100) + '%' : '-'))
      let txt: string
      if (!cur) txt = 'Press Step or Play. Before the branch, nothing has issued.'
      else {
        txt = `Slot <b>${idx} of ${steps.length}</b>: ${cur.txt}. <b>${cur.useful} of 32</b> lanes active.`
        if (idx === steps.length) {
          const total = steps.length
          if (nA === 32) txt += ` Every lane took A, so path B was <b>skipped entirely</b>: ${total} slots, 100% of lanes busy on the A path.`
          else if (nA === 0) txt += ` Every lane took B, so path A was <b>skipped entirely</b>: ${total} slots.`
          else txt += ` Both paths ran: <span class="hot">${total} slots</span> to do what a warp-uniform branch does in ${nA ? 5 : 4} (or 4 on the B side). Useful lane-slots: ${useful} of ${32 * total}.`
        }
      }
      return txt
    },
  })
  const { refresh } = anim
  useEffect(() => refresh(), [mode, refresh])

  return (
    <Widget title="Animation: one warp executing an if / else" ref={anim.ref}>
        <Controls anim={anim} label="Divergence animation controls">
          <label>
            Condition{' '}
            <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="parity">lane % 2 == 0 (divergent)</option>
              <option value="quarter">lane &lt; 8 (divergent)</option>
              <option value="allA">same for every lane, true (warp-uniform)</option>
              <option value="allB">same for every lane, false (warp-uniform)</option>
            </select>
          </label>
        </Controls>
        <div className="fig-scroll">
          <svg
            ref={svgRef}
            className="mnd-svg"
            viewBox="0 0 740 330"
            role="img"
            aria-label="A row of 32 warp lanes colored by whether they are active, above a list of issued instructions with the number of active lanes each, and a bar of issue-slot utilization."
          />
        </div>
        <Readout ref={anim.readout} live />
    </Widget>
  )
}
