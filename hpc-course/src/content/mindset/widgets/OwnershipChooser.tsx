import { useMemo, useRef, useState } from 'react'
import { Readout, Widget } from '../../../components'
import { fmt, useReadoutHtml } from './util'

const CAP = 8448 // 132 SMs x 64 warps

function describe(M: number, N: number, o: 't' | 'w' | 'b'): string {
  const tpo = o === 't' ? 1 : o === 'w' ? 32 : 256
  const threads = M * tpo
  const warps = Math.ceil(threads / 32)
  const per = N / tpo
  const fill = warps / CAP
  const h: string[] = []
  h.push(
    `Owners: <b>${fmt(M)}</b> rows, <b>${tpo}</b> thread${tpo > 1 ? 's' : ''} per row. Total threads <b>${fmt(threads)}</b> = <b>${fmt(warps)}</b> warps, ` +
      (fill >= 1
        ? `<b>${fill.toFixed(1)}×</b> the resident capacity (several waves, good)`
        : `<span class="hot">${(fill * 100).toFixed(fill < 0.1 ? 1 : 0)}%</span> of the ~8,400 resident warp slots`) +
      '.',
  )
  if (fill < 0.5) h.push('<span class="hot">Underfilled:</span> not enough warps to hide memory latency. Choose a bigger owner or a smaller tile per owner.')
  if (per < 1) h.push(`<span class="hot">Idle lanes:</span> N = ${fmt(N)} is smaller than ${tpo} threads, so ${fmt(tpo - N)} threads per row have no column.`)
  else
    h.push(
      `Work per thread: <b>${per >= 10 ? Math.round(per) : per.toFixed(1)}</b> columns${per > 512 ? ' <span class="hot">(a long serial loop per thread)</span>' : ''}.`,
    )
  if (o === 't')
    h.push(`Memory: lane <i>i</i> reads row <i>i</i>, so neighbouring lanes are N × 4 = ${fmt(N * 4)} bytes apart. <span class="hot">Uncoalesced:</span> 32 sectors per load instead of 4.`)
  else h.push('Memory: lanes read adjacent columns, so each load instruction is coalesced (4 sectors per 128 bytes).')
  h.push(
    'Cooperation: ' +
      (o === 't'
        ? 'none needed, but there is no way to share work inside a row.'
        : o === 'w'
          ? 'shuffles only, no shared memory, no barrier.'
          : 'shuffles plus one shared array and <code>__syncthreads</code> (two barriers per all-reduce).'),
  )
  return h.join('<br>')
}

export function OwnershipChooser() {
  const [M, setM] = useState(1024)
  const [N, setN] = useState(1024)
  const [o, setO] = useState<'t' | 'w' | 'b'>('w')
  const out = useRef<HTMLDivElement>(null)
  const html = useMemo(() => describe(M, N, o), [M, N, o])
  useReadoutHtml(out, html)
  return (
    <Widget title="Try it: choose an owner for a row-wise operation">
      <p className="mnd-note">
        Suppose you must compute something per row of an M × N matrix (a softmax, a norm, a row sum). Pick the shape and the owner. The readout checks the choice against a GPU that holds about 8,400 resident warps at once (132 SMs × 64 warps, an H100-class figure).
      </p>
      <div className="mnd-controls">
        <label>
          Rows M{' '}
          <select value={M} onChange={(e) => setM(Number(e.target.value))}>
            <option value={64}>64</option>
            <option value={1024}>1,024</option>
            <option value={32768}>32,768</option>
          </select>
        </label>
        <label>
          Columns N{' '}
          <select value={N} onChange={(e) => setN(Number(e.target.value))}>
            <option value={128}>128</option>
            <option value={1024}>1,024</option>
            <option value={32768}>32,768</option>
          </select>
        </label>
        <label>
          Owner of one row{' '}
          <select value={o} onChange={(e) => setO(e.target.value as 't' | 'w' | 'b')}>
            <option value="t">one thread</option>
            <option value="w">one warp (32 threads)</option>
            <option value="b">one block (256 threads)</option>
          </select>
        </label>
      </div>
      <Readout ref={out} live />
    </Widget>
  )
}
