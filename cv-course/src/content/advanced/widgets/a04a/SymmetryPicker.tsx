import { useState, type ReactNode } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { verdict, type Scene } from './symmetry'
import './widgets.css'

const SCENES: { value: Scene; label: string }[] = [
  { value: 'food', label: 'Food plate, photographed from above' },
  { value: 'shelf', label: 'Shelf with upright products' },
  { value: 'fall', label: 'Person on a camera at room height' },
]
const SZ = 150

function SceneArt({ scene }: { scene: Scene }): ReactNode {
  if (scene === 'food') {
    return (
      <g>
        <circle className="sy-plate" cx={75} cy={75} r={64} />
        <circle className="sy-rim" cx={75} cy={75} r={52} />
        <ellipse className="sy-item sy-a" cx={58} cy={60} rx={22} ry={14} />
        <circle className="sy-item sy-b" cx={96} cy={86} r={12} />
        <rect className="sy-item sy-c" x={52} y={92} width={24} height={9} rx={4} />
        <circle className="sy-yolk" cx={96} cy={86} r={4} />
      </g>
    )
  }
  if (scene === 'shelf') {
    return (
      <g>
        <line className="sy-shelf" x1={14} x2={136} y1={104} y2={104} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect className="sy-can" x={24 + i * 38} y={52} width={26} height={52} rx={4} />
            <rect className="sy-tag" x={28 + i * 38} y={66} width={18} height={12} />
            <rect className="sy-cap" x={24 + i * 38} y={52} width={26} height={7} rx={3} />
          </g>
        ))}
        <rect className="sy-price" x={22} y={110} width={32} height={10} />
      </g>
    )
  }
  return (
    <g>
      <circle className="sy-head" cx={75} cy={30} r={10} />
      <line className="sy-body" x1={75} x2={75} y1={40} y2={86} />
      <line className="sy-body" x1={75} x2={52} y1={52} y2={74} />
      <line className="sy-body" x1={75} x2={98} y1={52} y2={74} />
      <line className="sy-body" x1={75} x2={62} y1={86} y2={124} />
      <line className="sy-body" x1={75} x2={90} y1={86} y2={124} />
      <rect className="sy-nose" x={80} y={26} width={7} height={4} />
    </g>
  )
}

export function SymmetryPicker() {
  const [scene, setScene] = useState<Scene>('fall')
  const [theta, setTheta] = useState(0)
  const [flip, setFlip] = useState(false)
  const anim = useSweep({ from: 0, to: 360, steps: 24, value: theta, setValue: setTheta })
  const v = verdict(scene, theta, flip)
  const tf = `translate(${75} ${75}) rotate(${theta}) scale(${flip ? -1 : 1} 1) translate(-75 -75)`
  return (
    <Widget title="Which symmetry is right?" id="symmetry-picker">
      <div className="syp">
        <Controls anim={anim} label="Rotation sweep controls">
          <Select label="Scene" value={scene} options={SCENES} onChange={setScene} />
          <Slider label="rotate by" min={0} max={360} step={15} value={theta} onChange={setTheta} unit="deg" />
          <Toggle label="mirror left-right" checked={flip} onChange={setFlip} />
        </Controls>
        <svg viewBox={`0 0 ${2 * SZ + 50} ${SZ + 30}`} role="img" aria-label="The original scene and the same scene rotated and mirrored">
          <text className="syp-t" x={0} y={11}>original</text>
          <g transform="translate(0 18)"><rect className="sy-frame" width={SZ} height={SZ} /><SceneArt scene={scene} /></g>
          <text className="syp-t" x={SZ + 50} y={11}>transformed</text>
          <g transform={`translate(${SZ + 50} 18)`}>
            <rect className="sy-frame" width={SZ} height={SZ} />
            <g transform={tf}><SceneArt scene={scene} /></g>
          </g>
          <text className="syp-t" x={SZ + 8} y={18 + SZ / 2 + 4}>{'->'}</text>
        </svg>
        <Readout live>
          label after the transform: {v.label}
          <br />
          {v.changed ? 'the label changed, so invariance would be wrong' : 'the label is unchanged'}; {v.occurs ? 'this view occurs in real data' : 'this view does not occur in real data'}
          <br />
          {v.advice}
        </Readout>
      </div>
    </Widget>
  )
}
