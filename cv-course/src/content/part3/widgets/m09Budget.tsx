import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../components'
import { prefillFlops, visualTokens, type Strategy } from './m09tokens'

const ASPECTS = { '4:3': 4 / 3, '16:9': 16 / 9, '1:1': 1 } as const
type Aspect = keyof typeof ASPECTS

const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n)))

export function TokenBudget() {
  const [side, setSide] = useState(2016) // long side in pixels
  const [aspect, setAspect] = useState<Aspect>('4:3')
  const [patch, setPatch] = useState(14)
  const [strategy, setStrategy] = useState<Strategy>('tiles')
  const [merge, setMerge] = useState(2)
  const [tile, setTile] = useState(448)
  const [maxPx, setMaxPx] = useState(1003520)
  const [ctx, setCtx] = useState(32768)
  const [P, setP] = useState(7)
  const anim = useSweep({ from: 224, to: 4032, steps: 24, value: side, setValue: (v) => setSide(Math.round(v)), intervalMs: 160 })

  const ar = ASPECTS[aspect]
  const W = Math.round(side)
  const H = Math.max(1, Math.round(side / ar))
  const r = visualTokens({ W, H, patch, merge, strategy, side: tile, maxTiles: 12, maxPixels: maxPx })
  const share = (100 * r.tokens) / ctx
  const flops = prefillFlops(P * 1e9, r.tokens)
  const ms = (flops / 100e12) * 1000

  // schematic: image rectangle with the tile or patch layout
  const k = Math.min(480 / W, 170 / H)
  const iw = W * k, ih = H * k
  const ox = 10, oy = 10
  const cells: { x: number; y: number; w: number; h: number }[] = []
  if (strategy === 'tiles') for (let j = 0; j < r.gridRows; j++) for (let i = 0; i < r.gridCols; i++) cells.push({ x: ox + (i * iw) / r.gridCols, y: oy + (j * ih) / r.gridRows, w: iw / r.gridCols, h: ih / r.gridRows })
  const nativeW = (r.procW / W) * iw, nativeH = (r.procH / H) * ih

  return (
    <Widget title="Visual token budget" id="m09-budget">
      <Controls anim={anim} label="Resolution sweep">
        <Slider label="long side" min={224} max={4032} step={16} value={side} onChange={setSide} unit="px" />
        <Select label="aspect" value={aspect} options={['4:3', '16:9', '1:1'] as Aspect[]} onChange={setAspect} />
      </Controls>
      <div className="controls">
        <Select label="tiling" value={strategy} options={[{ value: 'resize', label: 'single resize' }, { value: 'tiles', label: 'tiles + thumbnail' }, { value: 'native', label: 'native, pixel cap' }] as { value: Strategy; label: string }[]} onChange={setStrategy} />
        <Select label="patch p" value={patch} options={[14, 16]} onChange={setPatch} />
        <Select label="merge m" value={merge} options={[{ value: 1, label: '1 (none)' }, { value: 2, label: '2x2' }, { value: 3, label: '3x3' }]} onChange={setMerge} />
        {strategy !== 'native' && <Select label={strategy === 'resize' ? 'resize side' : 'tile side'} value={tile} options={[224, 336, 448, 672]} onChange={setTile} />}
        {strategy === 'native' && <Select label="max pixels" value={maxPx} options={[{ value: 262144, label: '0.26 MP' }, { value: 1003520, label: '1.0 MP' }, { value: 4194304, label: '4.2 MP' }]} onChange={setMaxPx} />}
        <Select label="context" value={ctx} options={[4096, 8192, 32768, 131072]} onChange={setCtx} />
        <Select label="LLM size P" value={P} options={[{ value: 1, label: '1B' }, { value: 7, label: '7B' }, { value: 32, label: '32B' }, { value: 72, label: '72B' }]} onChange={setP} />
      </div>
      <svg viewBox="0 0 500 244" role="img" aria-label={`Image ${W} by ${H} pixels with its tiling layout and a bar showing ${share.toFixed(1)} percent of the context used by visual tokens`} style={{ width: '100%', maxWidth: 560, height: 'auto' }}>
        <rect className="s-box" x={ox} y={oy} width={iw} height={ih} rx={3} />
        {strategy === 'tiles' && cells.map((c, i) => <rect key={i} className="s-acc" x={c.x} y={c.y} width={c.w} height={c.h} fill="none" />)}
        {strategy === 'tiles' && r.thumbnail && <rect className="s-heat" x={ox + 4} y={oy + 4} width={Math.min(26, iw / 4)} height={Math.min(26, iw / 4) * (ih / iw)} />}
        {strategy === 'resize' && <rect className="s-acc" x={ox} y={oy} width={iw} height={ih} fill="none" strokeDasharray="4 3" />}
        {strategy === 'native' && <rect className="s-acc" x={ox} y={oy} width={nativeW} height={nativeH} fill="none" />}
        <text className="t t-s" x={ox} y={198}>{strategy === 'tiles' ? `${r.gridCols}x${r.gridRows} tiles${r.thumbnail ? ' + thumbnail (magenta)' : ''}` : strategy === 'resize' ? `squashed to ${r.procW}x${r.procH}` : `native ${r.procW}x${r.procH}`}</text>
        <rect className="s-mute" x={ox} y={226} width={480} height={10} rx={3} />
        <rect className="s-accf" x={ox} y={226} width={Math.min(480, (480 * share) / 100)} height={10} rx={3} />
        <text className="t t-s" x={ox} y={218}>{`context used: ${share.toFixed(1)}%`}</text>
      </svg>
      <Readout live>
        <div>{`image ${W} x ${H} (${((W * H) / 1e6).toFixed(1)} MP), p = ${patch}, merge ${merge}x${merge}`}</div>
        <div><b>{`visual tokens N = ${Math.round(r.tokens).toLocaleString()}`}</b>{r.tiles > 1 ? ` (${r.tokensPerTile} per tile x ${r.tiles + (r.thumbnail ? 1 : 0)})` : ''}</div>
        <div>{`share of ${ctx.toLocaleString()}-token context: ${share.toFixed(1)}%`}</div>
        <div>{`prefill 2 P N = ${(flops / 1e12).toFixed(1)} TFLOP for P = ${P}B (about ${ms.toFixed(0)} ms at an assumed 100 TFLOP/s sustained)`}</div>
        <div>{`illustrative formulas, not a specific model's exact numbers; encoder cost and text tokens excluded (${fmt(r.tokens)} tokens)`}</div>
      </Readout>
    </Widget>
  )
}
