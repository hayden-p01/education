import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { BASELINE, attnBytes16, attnPairs, tokens } from './tokens'

const RES = [
  { value: '480', label: '480p (832 x 480)', W: 832, H: 480 },
  { value: '720', label: '720p (1280 x 720)', W: 1280, H: 720 },
  { value: '1080', label: '1080p (1920 x 1080)', W: 1920, H: 1080 },
]
const W = 460
const H = 150
const REF = [
  { name: 'image 512 px, 8x, patch 2', v: 32 * 32 },
  { name: 'baseline: 5 s, 720p', v: tokens(BASELINE) },
]
const gx = (log: number) => 130 + (log / 7) * (W - 140)

/** Token count and attention cost of a latent video transformer. */
export function TokenBudget() {
  const [seconds, setSeconds] = useState(5)
  const [res, setRes] = useState('720')
  const [cs, setCs] = useState(8)
  const [ct, setCt] = useState(4)
  const [p, setP] = useState(2)
  const anim = useSweep({ from: 1, to: 10, steps: 9, value: seconds, setValue: setSeconds })
  const r = RES.find((x) => x.value === res)!
  const N = tokens({ seconds: Math.round(seconds), fps: 24, H: r.H, W: r.W, cs, ct, p })
  const bars = [...REF, { name: 'your setting', v: N }]
  const base = tokens(BASELINE)
  return (
    <Widget title="Token budget" id="token-budget">
      <Controls anim={anim} label="Clip length sweep">
        <Slider label="clip length" min={1} max={10} step={1} value={seconds} onChange={setSeconds} unit="s" />
        <Select label="Resolution" value={res} options={RES.map((x) => ({ value: x.value, label: x.label }))} onChange={setRes} />
        <Select label="VAE spatial" value={cs} options={[{ value: 8, label: '8x per side' }, { value: 16, label: '16x per side' }]} onChange={setCs} />
        <Select label="VAE temporal" value={ct} options={[{ value: 1, label: '1x (no time compression)' }, { value: 4, label: '4x' }, { value: 8, label: '8x' }]} onChange={setCt} />
        <Select label="Patch" value={p} options={[{ value: 1, label: '1 x 1' }, { value: 2, label: '2 x 2' }, { value: 4, label: '4 x 4' }]} onChange={setP} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Token counts on a log scale: your setting has ${N} tokens.`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto' }}>
        <rect className="s-panel" x={0} y={0} width={W} height={H} rx={6} />
        {[2, 3, 4, 5, 6].map((e) => (
          <g key={e}>
            <line className="s-grid" x1={gx(e)} y1={10} x2={gx(e)} y2={H - 26} />
            <text className="t t-s mid" x={gx(e)} y={H - 10} textAnchor="middle">{`1e${e}`}</text>
          </g>
        ))}
        {bars.map((b, i) => (
          <g key={b.name}>
            <rect className={i === 2 ? 's-heatf' : 's-accf'} x={130} y={16 + i * 36} width={Math.max(2, gx(Math.log10(Math.max(1, b.v))) - 130)} height={20} rx={3} opacity={0.7} />
            <text className="t t-s" x={6} y={30 + i * 36}>{i === 0 ? 'one image' : i === 1 ? 'baseline' : 'yours'}</text>
          </g>
        ))}
        <text className="t t-s" x={W - 10} y={H - 28} textAnchor="end">tokens, log scale</text>
      </svg>
      <Readout live>
        tokens N = ({Math.round(seconds) * 24} frames / {ct}) x ({r.H} / {cs * p}) x ({r.W} / {cs * p}) = {N.toLocaleString('en-US')}<br />
        attention pairs per head per layer N^2 = {attnPairs(N).toExponential(2)}   one fp16 matrix = {(attnBytes16(N) / 1e9).toFixed(1)} GB<br />
        versus baseline (108,000 tokens): {(N / base).toFixed(2)}x tokens, {((N / base) ** 2).toFixed(2)}x attention cost
      </Readout>
    </Widget>
  )
}
