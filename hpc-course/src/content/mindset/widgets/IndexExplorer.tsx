import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Readout, Widget } from '../../../components'
import { fmt, useReadoutHtml } from './util'

type Cfg = {
  M: number
  N: number
  mode: '1d' | '2d'
  BX: number
  BY: number
  map: 'good' | 'bad'
  total: number
  fr: number
  fc: number
  gx: number
  gy: number
  cs: number
}
type Sel = { r: number; c: number }
type Info = { r: number; c: number; i?: number; exists: boolean; valid: boolean; bx: number; by: number; tx: number; ty: number; tid: number; warp: number; lane: number }

const PADL = 28
const PADT = 20

function makeCfg(mat: string, launch: string, map: 'good' | 'bad'): Cfg {
  const m = mat.split('x')
  const M = +m[0]
  const N = +m[1]
  const l = launch.split(':')
  let mode: '1d' | '2d'
  let BX: number
  let BY: number
  if (l[0] === '1d') {
    mode = '1d'
    BX = +l[1]
    BY = 1
  } else {
    const d = l[1].split('x')
    mode = '2d'
    BX = +d[0]
    BY = +d[1]
  }
  let total = 0
  let fr: number
  let fc: number
  let gx: number
  let gy: number
  if (mode === '1d') {
    total = Math.ceil((M * N) / BX) * BX
    fc = N
    fr = Math.ceil(total / N)
    gx = total / BX
    gy = 1
  } else if (map === 'good') {
    gx = Math.ceil(N / BX)
    gy = Math.ceil(M / BY)
    fc = gx * BX
    fr = gy * BY
  } else {
    gx = Math.ceil(M / BX)
    gy = Math.ceil(N / BY)
    fr = gx * BX
    fc = gy * BY
  }
  const cs = Math.max(6, Math.min(16, Math.floor(700 / fc)))
  return { M, N, mode, BX, BY, map, total, fr, fc, gx, gy, cs }
}
const defaultSel = (ix: Cfg): Sel => ({ r: Math.min(3, ix.fr - 1), c: Math.min(10, ix.fc - 1) })

function info(ix: Cfg, r: number, c: number): Info {
  const o: Info = { r, c, exists: true, valid: true, bx: 0, by: 0, tx: 0, ty: 0, tid: 0, warp: 0, lane: 0 }
  if (ix.mode === '1d') {
    const i = r * ix.N + c
    o.i = i
    o.exists = i < ix.total
    o.valid = i < ix.M * ix.N
    o.bx = Math.floor(i / ix.BX)
    o.by = 0
    o.tx = i % ix.BX
    o.ty = 0
    o.tid = o.tx
  } else {
    const a = ix.map === 'good' ? c : r
    const b = ix.map === 'good' ? r : c
    o.exists = true
    o.valid = r < ix.M && c < ix.N
    o.bx = Math.floor(a / ix.BX)
    o.tx = a % ix.BX
    o.by = Math.floor(b / ix.BY)
    o.ty = b % ix.BY
    o.tid = o.ty * ix.BX + o.tx
  }
  o.warp = Math.floor(o.tid / 32)
  o.lane = o.tid % 32
  return o
}
function warpCells(ix: Cfg, o: Info): [number, number][] {
  const cells: [number, number][] = []
  for (let lane = 0; lane < 32; lane++) {
    const tid = o.warp * 32 + lane
    if (tid >= ix.BX * ix.BY) break
    const tx = tid % ix.BX
    const ty = Math.floor(tid / ix.BX)
    let r: number
    let c: number
    if (ix.mode === '1d') {
      const i = o.bx * ix.BX + tx
      r = Math.floor(i / ix.N)
      c = i % ix.N
      if (i >= ix.total) continue
    } else if (ix.map === 'good') {
      c = o.bx * ix.BX + tx
      r = o.by * ix.BY + ty
    } else {
      r = o.bx * ix.BX + tx
      c = o.by * ix.BY + ty
    }
    cells.push([r, c])
  }
  return cells
}
function blockCells(ix: Cfg, o: Info): [number, number][] {
  const cells: [number, number][] = []
  if (ix.mode === '1d') {
    for (let tx = 0; tx < ix.BX; tx++) {
      const i = o.bx * ix.BX + tx
      if (i < ix.total) cells.push([Math.floor(i / ix.N), i % ix.N])
    }
  }
  return cells
}
function blockRect(ix: Cfg, bx: number, by: number) {
  if (ix.map === 'good') return { r0: by * ix.BY, c0: bx * ix.BX, h: ix.BY, w: ix.BX }
  return { r0: bx * ix.BX, c0: by * ix.BY, h: ix.BX, w: ix.BY }
}
function sectorsOf(ix: Cfg, cells: [number, number][]) {
  const set = new Set<number>()
  let valid = 0
  for (const [r, c] of cells) {
    const ok = ix.mode === '1d' ? r * ix.N + c < ix.M * ix.N : r < ix.M && c < ix.N
    if (!ok) continue
    valid++
    set.add(Math.floor((r * ix.N + c) / 8))
  }
  return { sectors: set.size, valid }
}

function describe(ix: Cfg, sel: Sel): string {
  const o = info(ix, sel.r, sel.c)
  if (!o.exists) return ''
  const cells = warpCells(ix, o)
  const sc = sectorsOf(ix, cells)
  const nthreads = ix.BX * ix.BY
  const nw = Math.ceil(nthreads / 32)
  const h: string[] = []
  if (ix.mode === '1d') {
    h.push(`launch: <b>&lt;&lt;&lt;${fmt(ix.gx)}, ${ix.BX}&gt;&gt;&gt;</b> over ${fmt(ix.M * ix.N)} elements, ${fmt(ix.total)} threads`)
    h.push(`blockIdx.x = <b>${o.bx}</b>, threadIdx.x = <b>${o.tx}</b> → i = ${o.bx} × ${ix.BX} + ${o.tx} = <b>${o.i}</b>`)
    h.push(`row = i / N = ${Math.floor((o.i ?? 0) / ix.N)}, col = i % N = ${(o.i ?? 0) % ix.N}`)
  } else {
    h.push(`launch: <b>grid(${ix.gx}, ${ix.gy}), block(${ix.BX}, ${ix.BY})</b> = ${fmt(ix.gx * ix.gy * nthreads)} threads for ${fmt(ix.M * ix.N)} elements`)
    h.push(`blockIdx = (<b>${o.bx}, ${o.by}</b>), threadIdx = (<b>${o.tx}, ${o.ty}</b>)`)
    if (ix.map === 'good') h.push(`col = ${o.bx} × ${ix.BX} + ${o.tx} = <b>${o.c}</b>, row = ${o.by} × ${ix.BY} + ${o.ty} = <b>${o.r}</b>`)
    else h.push(`row = blockIdx.x × ${ix.BX} + threadIdx.x = <b>${o.r}</b>, col = blockIdx.y × ${ix.BY} + threadIdx.y = <b>${o.c}</b> (x walks rows)`)
  }
  h.push(`linear tid = <b>${o.tid}</b> → warp <b>${o.warp}</b> of ${nw} in the block, lane <b>${o.lane}</b>`)
  if (o.valid) h.push(`touches element offset <b>${o.r * ix.N + o.c}</b> (row × N + col = ${o.r} × ${ix.N} + ${o.c}), byte offset ${(o.r * ix.N + o.c) * 4}`)
  else h.push(`<span class="hot">guard fails</span>: this thread is outside the ${ix.M} × ${ix.N} matrix and does nothing`)
  h.push(
    `this warp's ${sc.valid} active lanes touch <b>${sc.sectors}</b> distinct 32-byte sector${sc.sectors === 1 ? '' : 's'}` +
      (sc.valid > 0
        ? ` (${Math.round(((sc.valid * 4) / (sc.sectors * 32)) * 100)}% of fetched bytes used${sc.sectors > Math.ceil(sc.valid / 8) + 1 ? '; <span class="hot">uncoalesced</span>' : ''})`
        : ''),
  )
  return h.join('<br>')
}

export function IndexExplorer() {
  const [mat, setMat] = useState('12x50')
  const [launch, setLaunch] = useState('2d:32x8')
  const [map, setMap] = useState<'good' | 'bad'>('good')
  const ix = useMemo(() => makeCfg(mat, launch, map), [mat, launch, map])
  const [sel, setSel] = useState<Sel>(() => defaultSel(makeCfg('12x50', '2d:32x8', 'good')))
  const svgRef = useRef<SVGSVGElement>(null)
  const out = useRef<HTMLDivElement>(null)

  const cx = (c: number) => PADL + c * ix.cs
  const cy = (r: number) => PADT + r * ix.cs
  const W = PADL + ix.fc * ix.cs + 8
  const H = PADT + ix.fr * ix.cs + 8

  // Selection is clamped to the current footprint (a config change resets it in the handlers).
  const cur = info(ix, sel.r, sel.c).exists && sel.r < ix.fr && sel.c < ix.fc ? sel : defaultSel(ix)
  useReadoutHtml(out, useMemo(() => describe(ix, cur), [ix, cur]))

  const staticCells = useMemo(() => {
    const els: React.ReactNode[] = []
    for (let r = 0; r < ix.fr; r++)
      for (let c = 0; c < ix.fc; c++) {
        const o = info(ix, r, c)
        els.push(<rect key={`${r}-${c}`} className={o.exists && o.valid ? 'c-in' : 'c-off'} x={cx(c)} y={cy(r)} width={ix.cs} height={ix.cs} />)
      }
    for (let c = 0; c < ix.fc; c += 8)
      els.push(<text key={`xc${c}`} className="t t-s" x={cx(c)} y={PADT - 6} style={{ fontSize: 9 }}>{c}</text>)
    for (let r = 0; r < ix.fr; r += 4)
      els.push(<text key={`yr${r}`} className="t t-s end" x={PADL - 4} y={cy(r) + ix.cs - 2} style={{ fontSize: 9 }}>{r}</text>)
    if (ix.mode === '2d')
      for (let by = 0; by < ix.gy; by++)
        for (let bx = 0; bx < ix.gx; bx++) {
          const rc = blockRect(ix, bx, by)
          els.push(<rect key={`b${bx}-${by}`} className="c-blkfaint" x={cx(rc.c0)} y={cy(rc.r0)} width={rc.w * ix.cs} height={rc.h * ix.cs} />)
        }
    return els
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ix])

  const dyn = useMemo(() => {
    const o = info(ix, cur.r, cur.c)
    if (!o.exists) return null
    const cells = warpCells(ix, o)
    const els: React.ReactNode[] = []
    if (ix.mode === '2d') {
      const rc = blockRect(ix, o.bx, o.by)
      els.push(<rect key="blk" className="c-blk" x={cx(rc.c0)} y={cy(rc.r0)} width={rc.w * ix.cs} height={rc.h * ix.cs} />)
    } else {
      blockCells(ix, o).forEach(([r, c], k) => els.push(<rect key={`bc${k}`} className="c-blk" x={cx(c)} y={cy(r)} width={ix.cs} height={ix.cs} style={{ strokeWidth: 1 }} />))
    }
    cells.forEach(([r, c], k) => els.push(<rect key={`w${k}`} className="c-warp" x={cx(c)} y={cy(r)} width={ix.cs} height={ix.cs} style={{ strokeWidth: 1 }} />))
    els.push(<rect key="sel" className="c-sel" x={cx(cur.c)} y={cy(cur.r)} width={ix.cs} height={ix.cs} />)
    return els
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ix, cur])

  const reconfig = (m: string, l: string, mp: 'good' | 'bad') => {
    setMat(m)
    setLaunch(l)
    setMap(mp)
    setSel(defaultSel(makeCfg(m, l, mp)))
  }

  const pick = (ev: PointerEvent<SVGSVGElement>) => {
    const sv = svgRef.current
    if (!sv) return
    const rect = sv.getBoundingClientRect()
    const vx = (ev.clientX - rect.left) * (W / rect.width)
    const vy = (ev.clientY - rect.top) * (H / rect.height)
    const c = Math.floor((vx - PADL) / ix.cs)
    const r = Math.floor((vy - PADT) / ix.cs)
    if (r < 0 || c < 0 || r >= ix.fr || c >= ix.fc) return
    if (!info(ix, r, c).exists) return
    if (r === cur.r && c === cur.c) return
    setSel({ r, c })
  }
  const onKey = (ev: KeyboardEvent<SVGSVGElement>) => {
    let dr = 0
    let dc = 0
    if (ev.key === 'ArrowUp') dr = -1
    else if (ev.key === 'ArrowDown') dr = 1
    else if (ev.key === 'ArrowLeft') dc = -1
    else if (ev.key === 'ArrowRight') dc = 1
    else return
    ev.preventDefault()
    const r = cur.r + dr
    const c = cur.c + dc
    if (r < 0 || c < 0 || r >= ix.fr || c >= ix.fc || !info(ix, r, c).exists) return
    setSel({ r, c })
  }

  return (
    <Widget title="Interactive: lay a launch over a matrix">
      <div className="mnd-controls">
        <label>
          Matrix (M × N){' '}
          <select value={mat} onChange={(e) => reconfig(e.target.value, launch, map)}>
            <option value="8x40">8 × 40</option>
            <option value="12x50">12 × 50</option>
            <option value="16x64">16 × 64</option>
          </select>
        </label>
        <label>
          Launch{' '}
          <select value={launch} onChange={(e) => reconfig(mat, e.target.value, map)}>
            <option value="1d:128">1D, blockDim 128</option>
            <option value="1d:256">1D, blockDim 256</option>
            <option value="2d:32x8">2D, blockDim (32, 8)</option>
            <option value="2d:16x16">2D, blockDim (16, 16)</option>
            <option value="2d:8x32">2D, blockDim (8, 32)</option>
            <option value="2d:64x4">2D, blockDim (64, 4)</option>
          </select>
        </label>
        <label className={ix.mode === '1d' ? 'hide' : undefined}>
          Mapping{' '}
          <select value={map} onChange={(e) => reconfig(mat, launch, e.target.value as 'good' | 'bad')}>
            <option value="good">x walks columns (good)</option>
            <option value="bad">x walks rows (bad)</option>
          </select>
        </label>
      </div>
      <p className="mnd-note">Click or hover a cell, or focus the picture and use the arrow keys. Gray cells are threads the launch creates that fail the bounds check.</p>
      <div className="fig-scroll">
        <svg
          ref={svgRef}
          className="mnd-cells"
          viewBox={`0 0 ${W} ${H}`}
          tabIndex={0}
          role="img"
          aria-label="Grid of matrix cells. The selected thread is solid cyan, the other threads of its warp are pale cyan, and its block is outlined in magenta. Gray cells lie outside the matrix but inside the launch footprint. Use arrow keys to move the selection."
          onPointerMove={pick}
          onClick={(e) => pick(e as unknown as PointerEvent<SVGSVGElement>)}
          onKeyDown={onKey}
        >
          {staticCells}
          <g>{dyn}</g>
        </svg>
      </div>
      <p className="mnd-legend">
        <span><i className="mnd-sp a" />selected thread</span>
        <span><i className="mnd-sp b" />same warp</span>
        <span><i className="mnd-sp blk" />same block</span>
        <span><i className="mnd-sp s" />outside matrix (guard fails)</span>
      </p>
      <Readout ref={out} live />
    </Widget>
  )
}
