import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { SpyPlot } from './SpyPlot'
import { baSpy, chainSpy, gridSpy, scalarDim, scalarNnz } from './sparse'

type Mode = 'ba' | 'chain' | 'grid'

export function SparsityViewer() {
  const [mode, setMode] = useState<Mode>('ba')
  const [cams, setCams] = useState(4)
  const [pts, setPts] = useState(12)
  const [poses, setPoses] = useState(16)
  const [loop, setLoop] = useState(false)
  const [k, setK] = useState(5)

  const sweepBa = useSweep({ from: 4, to: 30, steps: 13, value: pts, setValue: (v) => setPts(Math.round(v)) })
  const sweepChain = useSweep({ from: 4, to: 40, steps: 12, value: poses, setValue: (v) => setPoses(Math.round(v)) })
  const sweepGrid = useSweep({ from: 3, to: 10, steps: 7, value: k, setValue: (v) => setK(Math.round(v)) })
  const anim = mode === 'ba' ? sweepBa : mode === 'chain' ? sweepChain : sweepGrid

  const spy = useMemo(() => (mode === 'ba' ? baSpy(cams, pts, 'all') : mode === 'chain' ? chainSpy(poses, loop) : gridSpy(k)), [mode, cams, pts, poses, loop, k])
  const dim = scalarDim(spy)
  const nnz = scalarNnz(spy)
  const pct = (100 * nnz) / (dim * dim)
  const unit = mode === 'grid' ? 'entries' : 'scalar entries'
  const what = mode === 'ba' ? `${cams} cameras, ${pts} points` : mode === 'chain' ? `${poses} poses${loop ? ', with a loop closure' : ''}` : `${k} by ${k} grid`
  const size = 300

  return (
    <Widget title="Sparsity pattern viewer" id="a7-spy">
      <Controls anim={anim}>
        <Select
          label="Problem"
          value={mode}
          options={[
            { value: 'ba', label: 'Bundle adjustment, JᵀJ' },
            { value: 'chain', label: 'Pose graph chain' },
            { value: 'grid', label: 'Grid Laplacian' },
          ]}
          onChange={setMode}
        />
        {mode === 'ba' && (
          <>
            <Slider label="Cameras" min={2} max={8} step={1} value={cams} onChange={setCams} />
            <Slider label="Points" min={4} max={30} step={1} value={pts} onChange={setPts} />
          </>
        )}
        {mode === 'chain' && (
          <>
            <Slider label="Poses" min={4} max={40} step={1} value={poses} onChange={setPoses} />
            <Toggle label="Loop closure" checked={loop} onChange={setLoop} />
          </>
        )}
        {mode === 'grid' && <Slider label="Grid side" min={3} max={10} step={1} value={k} onChange={setK} />}
      </Controls>
      <svg className="a7-svg" viewBox="0 0 440 320" role="img" aria-label={`Spy plot of the ${what}: ${spy.n} by ${spy.n} blocks, ${pct.toFixed(1)} percent of the entries are non-zero.`}>
        <SpyPlot spy={spy} x0={70} y0={10} size={size} />
        <text className="t t-s a7-lab" x={64} y={26} textAnchor="end">
          row
        </text>
        <text className="t t-s a7-lab" x={370} y={316} textAnchor="end">
          column
        </text>
      </svg>
      <Readout live>
        <div>
          {what}: {dim} × {dim} {unit} ({spy.n} × {spy.n} blocks)
        </div>
        <div>
          non-zero: {nnz.toLocaleString('en-US')} of {(dim * dim).toLocaleString('en-US')} = {pct.toFixed(pct < 10 ? 1 : 0)}%
        </div>
        <div>
          {mode === 'ba' ? 'cyan: camera blocks, lime: point blocks, magenta: camera-point coupling' : mode === 'chain' ? 'cyan: a pose, magenta: a link between two poses' : 'cyan: a node, magenta: a link between neighbours'}
        </div>
      </Readout>
    </Widget>
  )
}
