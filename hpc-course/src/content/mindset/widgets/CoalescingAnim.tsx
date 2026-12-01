import { useEffect, useRef, useState } from 'react'
import { Controls, Readout, Widget, svg, useAnimation } from '../../../components'
import { el } from './util'

export function CoalescingAnim() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [stride, setStride] = useState(1)
  const [off, setOff] = useState(0)

  const anim = useAnimation({
    steps: 32,
    intervalMs: 170,
    hold: 6,
    onFrame: (k) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const p = 22
      const x0 = 8
      const addr: number[] = []
      const sec: number[] = []
      for (let lane = 0; lane < 32; lane++) {
        addr.push(off + lane * stride)
        sec.push(Math.floor((off + lane * stride) / 8))
      }
      const total = Math.floor(addr[31] / 8) + 1
      const hits: Record<number, number> = {}
      let touched = 0
      for (let lane = 0; lane < k; lane++) {
        if (!hits[sec[lane]]) {
          hits[sec[lane]] = 0
          touched++
        }
        hits[sec[lane]]++
      }
      sv.appendChild(el('text', { class: 't t-b', x: x0, y: 16 }, `warp lanes (lane i reads float at element ${off} + i × ${stride})`))
      for (let lane = 0; lane < 32; lane++) {
        const done = lane < k
        const cur = lane === k - 1
        sv.appendChild(el('rect', { class: cur ? 's-accf' : done ? 's-acc' : 'c-off', x: x0 + lane * p, y: 26, width: p - 2, height: 24, rx: 3 }))
        sv.appendChild(el('text', { class: 't t-s mid' + (cur ? ' t-on2' : ''), x: x0 + lane * p + (p - 2) / 2, y: 42, style: 'font-size:9px' }, String(lane)))
      }
      const gy = 112
      sv.appendChild(el('text', { class: 't t-b', x: x0, y: gy - 12 }, 'global memory: one box = one 32-byte sector (8 floats). Number = lanes that hit it.'))
      for (let i = 0; i < total; i++) {
        const r = Math.floor(i / 32)
        const c = i % 32
        const h = hits[i] || 0
        sv.appendChild(el('rect', { class: h ? 's-heat' : 'c-in', x: x0 + c * p, y: gy + r * 24, width: p - 2, height: 20, rx: 2 }))
        if (h) sv.appendChild(el('text', { class: 't t-b mid', x: x0 + c * p + (p - 2) / 2, y: gy + r * 24 + 14, style: 'font-size:10px' }, String(h)))
      }
      if (k > 0) {
        const l = k - 1
        const s = sec[l]
        const sx = x0 + (s % 32) * p + (p - 2) / 2
        const sy = gy + Math.floor(s / 32) * 24
        sv.appendChild(el('line', { class: 's-lineacc', x1: x0 + l * p + (p - 2) / 2, y1: 50, x2: sx, y2: sy }))
      }
      const fetched = touched * 32
      let txt: string
      if (k === 0) txt = 'Press Step or Play: lanes issue one by one so you can see sectors being claimed.'
      else if (k < 32)
        txt = `Lane <b>${k - 1}</b> reads element ${addr[k - 1]} (byte ${addr[k - 1] * 4}), sector <b>${sec[k - 1]}</b>. So far <b>${k}</b> lanes have claimed <b>${touched}</b> sector${touched > 1 ? 's' : ''}.`
      else {
        const eff = Math.round((128 / fetched) * 100)
        txt =
          `Whole warp: <b>128</b> useful bytes, <b>${touched}</b> sectors × 32 B = <b>${fetched}</b> bytes moved. Efficiency <b>` +
          (eff < 100 ? `<span class="${eff < 60 ? 'hot' : ''}">${eff}%</span>` : eff + '%') +
          '</b>' +
          (touched === 4
            ? ' (the ideal: 4 sectors).'
            : touched === 5
              ? ' (a misaligned start straddles a fifth sector).'
              : touched >= 32
                ? '. <span class="hot">Every lane needs its own sector</span>, so the load takes about 8× the memory work of the coalesced case.'
                : '.')
      }
      return txt
    },
  })
  const { redraw, goto } = anim
  useEffect(() => {
    goto(32)
    redraw()
  }, [stride, off, goto, redraw])

  return (
    <Widget title="Animation: a warp's 32 addresses landing in sectors" ref={anim.ref}>
        <Controls anim={anim} label="Coalescing animation controls">
          <label>
            Stride (floats){' '}
            <input type="range" min={1} max={32} value={stride} aria-label="Stride between lanes in floats" onChange={(e) => setStride(Number(e.target.value))} />
            <span className="val">{stride}</span>
          </label>
          <label>
            Start offset (floats){' '}
            <input type="range" min={0} max={7} value={off} aria-label="Start offset in floats" onChange={(e) => setOff(Number(e.target.value))} />
            <span className="val">{off}</span>
          </label>
        </Controls>
        <div className="fig-scroll">
          <svg
            ref={svgRef}
            className="mnd-svg"
            viewBox="0 0 720 300"
            role="img"
            aria-label="Thirty-two warp lanes above a grid of 32-byte memory sectors. Sectors touched by the lanes issued so far are highlighted magenta with the number of lanes that hit each one."
          />
        </div>
        <Readout ref={anim.readout} live />
    </Widget>
  )
}
