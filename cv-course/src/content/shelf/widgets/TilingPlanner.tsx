import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../components'
import { REF_W, scaleBoxes, shelfBoxes, tilingStats, planTiles } from './tiling'
import type { BoxStatus } from './tiling'

const BASE = shelfBoxes()
const CLS: Record<BoxStatus, string> = { whole: 's-box', duplicate: 's-ok', cut: 's-acc', lost: 's-heat' }

export default function TilingPlanner() {
  const [width, setWidth] = useState(4032)
  const [tile, setTile] = useState(1280)
  const [overlap, setOverlap] = useState(0)
  const [model, setModel] = useState(640)
  const anim = useSweep({ from: 0, to: 640, steps: 20, value: overlap, setValue: setOverlap })

  const W = width
  const H = Math.round((width * 3) / 4)
  const ov = Math.min(overlap, Math.floor(tile * 0.75))
  const boxes = useMemo(() => scaleBoxes(BASE, W / REF_W), [W])
  const stats = useMemo(() => tilingStats(W, H, tile, ov, model, boxes), [W, H, tile, ov, model, boxes])
  const tiles = useMemo(() => planTiles(W, H, tile, ov), [W, H, tile, ov])
  const s = 640 / W
  const maxFacing = Math.max(...boxes.map((b) => Math.max(b.x2 - b.x1, b.y2 - b.y1)))

  return (
    <Widget title="Tiling planner" id="tiling-planner">
      <Controls anim={anim} label="Overlap sweep controls">
        <Slider label="Photo width" min={2016} max={8064} step={64} value={width} onChange={setWidth} unit="px" />
        <Slider label="Tile size" min={640} max={2560} step={128} value={tile} onChange={setTile} unit="px" />
        <Slider label="Overlap" min={0} max={640} step={32} value={overlap} onChange={setOverlap} unit="px" />
        <Select label="Model input" value={model} options={[640, 960, 1280]} onChange={setModel} />
      </Controls>
      <svg viewBox={`0 0 640 ${(640 * H) / W}`} role="img" aria-label={`Schematic shelf photo ${W} by ${H} pixels cut into ${stats.tiles} tiles. ${stats.counts.lost} facings are not whole in any tile.`} style={{ width: '100%', height: 'auto' }}>
        <rect className="s-panel" x={0} y={0} width={640} height={(640 * H) / W} />
        {boxes.map((b, i) => (
          <rect key={i} className={CLS[stats.statuses[i]]} x={b.x1 * s} y={b.y1 * s} width={(b.x2 - b.x1) * s} height={(b.y2 - b.y1) * s} rx={1} />
        ))}
        {tiles.map((t, i) => (
          <rect key={i} className="s-pend" x={t.x1 * s} y={t.y1 * s} width={(t.x2 - t.x1) * s} height={(t.y2 - t.y1) * s} />
        ))}
      </svg>
      <div className="sh-legend">
        <span><i />whole in exactly one tile</span>
        <span><i className="o" />whole in two or more (merge by NMS)</span>
        <span><i className="a" />whole in one, cut by another tile (drop the fragment)</span>
        <span><i className="h" />not whole anywhere (lost)</span>
      </div>
      <Readout live>
        <div>
          photo {W} x {H} px, tile {stats.tilePx} px, overlap {ov} px: <b>{stats.tiles} tiles</b> ({stats.cols} x {stats.rows})
        </div>
        <div>
          downscale per tile at {model} px input: <b>{stats.downscale.toFixed(2)}x</b> (one full-photo pass: {(Math.max(W, H) / model).toFixed(2)}x)
        </div>
        <div>
          compute: <b>{stats.compute}x</b> a single {model} px pass
        </div>
        <div>
          smallest facing: <b>{stats.minWidthModel.toFixed(1)} px</b> wide in the model (single pass: {stats.singlePassMinWidth.toFixed(1)} px)
        </div>
        <div>
          {boxes.length} facings: {stats.counts.whole} whole, {stats.counts.duplicate} duplicated, {stats.counts.cut} cut by a seam,{' '}
          <span className={stats.counts.lost ? 'hot' : 'tag-ok'}>{stats.counts.lost} lost</span>
        </div>
        <div>
          largest facing {maxFacing.toFixed(0)} px: {ov >= maxFacing ? 'overlap covers it' : `overlap needs at least ${Math.ceil(maxFacing)} px`}
        </div>
      </Readout>
    </Widget>
  )
}
