import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Readout, Widget, svg, useAnimation, useUid } from '../../../components'
import { el } from './util'

type Mode = 'smem' | 'shfl'
type St = { v: number[]; h: number }

function build(mode: Mode): St[] {
  let v: number[] = []
  for (let i = 0; i < 32; i++) v.push(i + 1)
  const states: St[] = [{ v: v.slice(), h: 0 }]
  let h = 16
  while (h >= 1) {
    const nv = v.slice()
    for (let i = 0; i < 32; i++) {
      if (mode === 'smem') {
        if (i < h) nv[i] = v[i] + v[i + h]
      } else nv[i] = v[i] + (i + h < 32 ? v[i + h] : v[i])
    }
    v = nv
    states.push({ v: v.slice(), h })
    h >>= 1
  }
  return states
}

export function ReductionTree() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<Mode>('smem')
  const states = useMemo(() => build(mode), [mode])

  const anim = useAnimation({
    steps: 5,
    intervalMs: 900,
    hold: 3,
    initial: 2,
    onFrame: (step) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const st = states[step]
      const p = 22.5
      const x0 = 10
      const y0 = 110
      svg.defs(sv, [[`${uid}rdA`, 'ah-acc']])
      const h = st.h
      sv.appendChild(el('text', { class: 't t-b', x: x0, y: 18 }, step === 0 ? 'start: thread i holds the value i + 1' : `after step ${step} of 5: ${mode === 'smem' ? 'stride s = ' : 'offset = '}${h}`))
      sv.appendChild(
        el('text', { class: 't t-s', x: x0, y: 36 }, mode === 'smem' ? 'if (tid < s) smem[tid] += smem[tid + s];   __syncthreads();' : 'v += __shfl_down_sync(0xffffffff, v, off);   (every lane runs it)'),
      )
      if (step > 0) {
        for (let i = 0; i < h; i++) {
          const xa = x0 + (i + h) * p + (p - 2) / 2
          const xb = x0 + i * p + (p - 2) / 2
          sv.appendChild(el('path', { class: 's-lineacc', d: `M${xa},${y0 - 2} C${xa},${y0 - 42} ${xb},${y0 - 42} ${xb},${y0 - 6}`, 'marker-end': `url(#${uid}rdA)`, fill: 'none' }))
        }
      }
      for (let i = 0; i < 32; i++) {
        let cls: string
        if (step === 0) cls = 's-heat'
        else if (mode === 'smem') cls = i < h ? 's-accf' : 'c-off'
        else cls = i < h ? 's-accf' : 's-heat'
        const txt = mode === 'shfl' && step > 0 && i >= h ? '·' : String(st.v[i])
        sv.appendChild(el('rect', { class: cls, x: x0 + i * p, y: y0, width: p - 2, height: 30, rx: 3 }))
        sv.appendChild(el('text', { class: 't t-s mid' + (cls === 's-accf' ? ' t-on2' : ''), x: x0 + i * p + (p - 2) / 2, y: y0 + 19, style: `font-size:${txt.length > 2 ? 9 : 10}px` }, txt))
        sv.appendChild(el('text', { class: 't t-s mid', x: x0 + i * p + (p - 2) / 2, y: y0 + 46, style: 'font-size:9px' }, String(i)))
      }
      sv.appendChild(el('text', { class: 't t-s', x: x0, y: y0 + 64 }, 'thread / lane id'))
      const hy = y0 + 84
      sv.appendChild(el('text', { class: 't t-b', x: x0, y: hy }, 'threads doing useful work per step:'))
      const hs = [16, 8, 4, 2, 1]
      for (let i = 0; i < 5; i++) {
        const bx = x0 + i * 120
        const on = step === i + 1
        sv.appendChild(el('rect', { class: on ? 's-accf' : i + 1 < step ? 's-acc' : 'c-in', x: bx, y: hy + 10, width: Math.max(4, hs[i] * 3.2), height: 14, rx: 2 }))
        sv.appendChild(el('text', { class: 't t-s', x: bx + Math.max(4, hs[i] * 3.2) + 6, y: hy + 22 }, hs[i] + ' of 32'))
      }
      if (step === 0) return '32 values, 1 through 32. Total to find: 32 × 33 / 2 = <b>528</b>. The tree needs log2(32) = <b>5</b> steps instead of 31 sequential adds.'
      const terms = 32 / h
      return (
        `Step <b>${step}</b>: ` +
        (mode === 'smem'
          ? `threads 0..${h - 1} (<b>${h} of 32</b>) each add the slot ${h} away; threads ${h}..31 idle, and a barrier follows.`
          : `<b>all 32</b> lanes execute the shuffle, but only lanes 0..${h - 1} hold meaningful partial sums; the others add values nobody will read.`) +
        ` Thread 0 now holds <b>${st.v[0]}</b>, the sum of ${terms} input${terms > 1 ? 's' : ''}.` +
        (h === 1 ? ' <b>Done:</b> thread 0 has 528.' : '')
      )
    },
  })
  const { redraw } = anim
  useEffect(() => redraw(), [mode, redraw])

  return (
    <Widget title="Animation: the reduction tree and its active threads" ref={anim.ref}>
        <Controls anim={anim} label="Reduction animation controls">
          <label>
            Method{' '}
            <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="smem">shared memory: if (tid &lt; s) s[tid] += s[tid + s]</option>
              <option value="shfl">warp shuffle: v += __shfl_down_sync(full, v, off)</option>
            </select>
          </label>
        </Controls>
        <div className="fig-scroll">
          <svg
            ref={svgRef}
            className="mnd-svg"
            viewBox="0 0 740 250"
            role="img"
            aria-label="Thirty-two threads holding the values 1 to 32. Arcs show which element each active thread adds from. After five steps thread 0 holds the sum, 528."
          />
        </div>
        <Readout ref={anim.readout} live />
    </Widget>
  )
}
