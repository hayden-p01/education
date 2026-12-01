import { useEffect, useRef, useState } from 'react'
import { Controls, Readout, Widget, svg, useAnimation } from '../../../components'
import { el } from './util'

const M = 6
const N = 7
const BM = 4
const BN = 4
const S = 7
const TX = 150
const TY = 84
const TC = 46
const MX = 470
const MY = 62
const MC = 30

export function TilePointers() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [pid, setPid] = useState('1,1')

  const anim = useAnimation({
    steps: 5,
    intervalMs: 1700,
    hold: 2,
    initial: 3,
    onFrame: (step) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const pp = pid.split(',')
      const pm = +pp[0]
      const pn = +pp[1]
      const r0 = pm * BM
      const c0 = pn * BN
      const rm: number[] = []
      const rn: number[] = []
      for (let i = 0; i < BM; i++) rm.push(r0 + i)
      for (let j = 0; j < BN; j++) rn.push(c0 + j)
      let valid = 0
      sv.appendChild(el('text', { class: 't t-b', x: 8, y: 18 }, 'tile in the kernel (BM = BN = 4)'))
      sv.appendChild(el('text', { class: 't t-b', x: MX, y: 18 }, 'matrix 6 × 7, stride 7 (addr = r × 7 + c)'))
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const inM = i < M && j < N
          sv.appendChild(el('rect', { class: inM ? 'c-in' : 'c-off', x: MX + j * MC, y: MY + i * MC, width: MC - 1, height: MC - 1, style: inM ? '' : 'stroke-dasharray:3 2', 'fill-opacity': inM ? 1 : 0.45 }))
          if (inM) sv.appendChild(el('text', { class: 't t-s mid', x: MX + j * MC + MC / 2, y: MY + i * MC + 19, style: 'font-size:9px' }, String(i * S + j)))
        }
      for (let i = 0; i < BM; i++)
        for (let j = 0; j < BN; j++) {
          const r = rm[i]
          const c = rn[j]
          const ok = r < M && c < N
          if (ok) valid++
          const showMask = step >= 5
          const cls = showMask && !ok ? 'c-off' : ok ? 'c-warp' : 's-heat'
          sv.appendChild(el('rect', { class: cls, x: MX + c * MC, y: MY + r * MC, width: MC - 1, height: MC - 1, style: 'stroke-width:1.5;' + (showMask && !ok ? 'stroke-dasharray:3 2' : ''), 'fill-opacity': 0.9 }))
          if (ok) sv.appendChild(el('text', { class: 't t-s mid', x: MX + c * MC + MC / 2, y: MY + r * MC + 19, style: 'font-size:9px' }, String(r * S + c)))
          else if (step >= 4) sv.appendChild(el('text', { class: 't t-s mid t-heat', x: MX + c * MC + MC / 2, y: MY + r * MC + 19, style: 'font-size:8px' }, step >= 5 ? '✗' : '?'))
        }
      for (let i = 0; i < BM; i++)
        for (let j = 0; j < BN; j++) {
          const r2 = rm[i]
          const c2 = rn[j]
          const ok2 = r2 < M && c2 < N
          let cls2 = 'c-in'
          if (step >= 5) cls2 = ok2 ? 's-ok' : 'c-off'
          else if (step >= 4) cls2 = 's-acc'
          sv.appendChild(el('rect', { class: cls2, x: TX + j * TC, y: TY + i * TC, width: TC - 3, height: TC - 3, rx: 3, style: step >= 5 && !ok2 ? 'stroke-dasharray:3 2' : '' }))
          if (step >= 4) {
            const off = r2 * S + c2
            sv.appendChild(el('text', { class: 't t-b mid' + (step >= 5 && !ok2 ? ' t-s' : ''), x: TX + j * TC + (TC - 3) / 2, y: TY + i * TC + 20, style: 'font-size:11px' }, String(off)))
            sv.appendChild(el('text', { class: 't t-s mid' + (!ok2 ? ' t-heat' : ''), x: TX + j * TC + (TC - 3) / 2, y: TY + i * TC + 35, style: 'font-size:9px' }, step >= 5 ? (ok2 ? 'load' : 'masked') : !ok2 ? 'off edge' : ''))
          }
        }
      if (step >= 1) {
        sv.appendChild(el('text', { class: 't t-s', x: 8, y: TY - 8 }, 'rm[:, None]'))
        for (let i = 0; i < BM; i++) {
          sv.appendChild(el('rect', { class: 's-heat', x: 74, y: TY + i * TC, width: 66, height: TC - 3, rx: 3 }))
          sv.appendChild(el('text', { class: 't t-b mid', x: 107, y: TY + i * TC + 27 }, step >= 3 ? rm[i] + ' × 7' : String(rm[i])))
        }
        sv.appendChild(el('text', { class: 't t-s', x: 8, y: TY + 2 * TC + 10 }, '(4, 1)'))
      }
      if (step >= 2) {
        sv.appendChild(el('text', { class: 't t-s', x: TX, y: TY - 46 }, 'rn[None, :]   shape (1, 4)'))
        for (let j = 0; j < BN; j++) {
          sv.appendChild(el('rect', { class: 's-heat', x: TX + j * TC, y: TY - 40, width: TC - 3, height: 30, rx: 3 }))
          sv.appendChild(el('text', { class: 't t-b mid', x: TX + j * TC + (TC - 3) / 2, y: TY - 20 }, String(rn[j])))
        }
      }
      sv.appendChild(el('text', { class: 't t-s', x: 8, y: 318 }, `program (pid_m, pid_n) = (${pm}, ${pn})   owns rows ${r0}..${r0 + 3}, cols ${c0}..${c0 + 3}`))
      const msgs = [
        `Program <b>(${pm}, ${pn})</b> owns the 4 × 4 block of the output starting at row ${r0}, column ${c0}. The magenta outline on the matrix shows where that block lands, including cells that fall off the edge (dashed).`,
        `<code>rm = pid_m * BM + tl.arange(0, BM)</code> gives the row indices <b>${rm.join(', ')}</b>. Writing <code>rm[:, None]</code> turns it into a column of shape (4, 1).`,
        `<code>rn = pid_n * BN + tl.arange(0, BN)</code> gives the column indices <b>${rn.join(', ')}</b>. <code>rn[None, :]</code> is a row of shape (1, 4).`,
        `<code>rm[:, None] * stride_m</code> scales the column by the row stride 7: each row index becomes a row start address (${rm.map((x) => x * 7).join(', ')}).`,
        `Adding the (4, 1) column and the (1, 4) row <b>broadcasts</b> to a (4, 4) tile: cell (i, j) = rm[i] × 7 + rn[j]. This is a tile of 16 addresses. ` +
          (valid < 16
            ? '<span class="hot">Cells beyond the edge still get an address, and it can alias a different valid element</span> (for example column 7 of row r is the address of column 0 of row r + 1).'
            : 'All 16 addresses are inside the matrix for this program.'),
        `<code>mask = (rm[:, None] &lt; M) &amp; (rn[None, :] &lt; N)</code> is another broadcast, a (4, 4) tile of booleans. <b>${valid} of 16</b> cells are true. <code>tl.load(ptrs, mask=mask, other=0.0)</code> reads only those and fills the rest with 0.0.`,
      ]
      return `<b>Step ${step} of 5.</b> ${msgs[step]}`
    },
  })
  const { redraw } = anim
  useEffect(() => redraw(), [pid, redraw])

  return (
    <Widget title={<>Animation: <code>rm[:, None] * stride + rn[None, :]</code> step by step</>} ref={anim.ref}>
        <Controls anim={anim} label="Tile pointer animation controls" showBack>
          <label>
            Program{' '}
            <select value={pid} onChange={(e) => setPid(e.target.value)}>
              <option value="0,0">pid (0, 0)</option>
              <option value="0,1">pid (0, 1)</option>
              <option value="1,0">pid (1, 0)</option>
              <option value="1,1">pid (1, 1)</option>
            </select>
          </label>
        </Controls>
        <div className="fig-scroll">
          <svg
            ref={svgRef}
            className="mnd-svg"
            viewBox="0 0 740 340"
            role="img"
            aria-label="On the left, a 4 by 4 tile built step by step from a column of row indices and a row of column indices. On the right, the 6 by 7 matrix with its linear addresses, the tile footprint highlighted, and tile cells beyond the matrix edge shown as masked."
          />
        </div>
        <Readout ref={anim.readout} live />
    </Widget>
  )
}
