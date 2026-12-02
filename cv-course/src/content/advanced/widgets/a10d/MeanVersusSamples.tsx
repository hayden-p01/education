import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { meanVsSamples } from './meanSamples'

const W = 480
const X0 = 30
const X1 = 450
const sx = (v: number) => X0 + (X1 - X0) * ((v + 0.25) / 1.5)
const bx = (db: number) => 120 + (330 * Math.min(db, 40)) / 40

export function MeanVersusSamples() {
  const [N, setN] = useState(4)
  const anim = useSweep({ from: 1, to: 16, steps: 15, value: N, setValue: (v) => setN(Math.round(v)) })
  const k = Math.round(N)
  const r = useMemo(() => meanVsSamples(k), [k])
  const bars: [string, number, string][] = [
    ['mean', r.psnrMean, 'ms-b-mean'],
    ['one sample', r.psnrSample, 'ms-b-sample'],
    [`best of ${k}`, r.psnrBest, 'ms-b-best'],
  ]
  return (
    <Widget title="Mean versus samples" id="mean-versus-samples">
      <div className="a10d">
        <Controls anim={anim} label="Number of samples controls">
          <Slider label="samples N" min={1} max={16} step={1} value={k} onChange={setN} />
        </Controls>
        <svg viewBox={`0 0 ${W} 250`} role="img" aria-label="A hidden pixel value that is either near 0 or near 1. The mean prediction sits at 0.5 between the modes. Samples land on the modes. Below, PSNR bars for the mean, one sample and the best of N samples.">
          <line className="ms-axis" x1={X0} x2={X1} y1={70} y2={70} />
          {[0, 0.5, 1].map((v) => (
            <text key={v} className="ms-t" x={sx(v)} y={92} textAnchor="middle">{v}</text>
          ))}
          <rect className="ms-mode" x={sx(-0.1)} y={40} width={sx(0.1) - sx(-0.1)} height={30} />
          <rect className="ms-mode" x={sx(0.9)} y={40} width={sx(1.1) - sx(0.9)} height={30} />
          {r.samples.map((v, i) => (
            <circle key={i} className="ms-sample" cx={sx(v)} cy={26 + (i % 4) * 4} r={3} />
          ))}
          <line className="ms-mean" x1={sx(0.5)} x2={sx(0.5)} y1={30} y2={70} />
          <path className="ms-truth" d={`M ${sx(r.truth)} 76 l -5 -9 h 10 z`} />
          <text className="ms-t" x={sx(0.5)} y={16} textAnchor="middle">mean</text>
          {bars.map(([label, db, cls], i) => (
            <g key={label}>
              <text className="ms-t" x={8} y={144 + i * 34}>{label}</text>
              <rect className={cls} x={120} y={130 + i * 34} width={Math.max(2, bx(db) - 120)} height={18} rx={3} />
              <text className="ms-t" x={Math.min(bx(db) + 6, 400)} y={144 + i * 34}>{db.toFixed(1)} dB</text>
            </g>
          ))}
          <text className="ms-t" x={X0} y={240}>triangle: this scene's true value</text>
        </svg>
        <Readout live>
          N = {k}: PSNR of the mean = {r.psnrMean.toFixed(1)} dB, one sample = {r.psnrSample.toFixed(1)} dB, best of {k} = {r.psnrBest.toFixed(1)} dB
          <br />
          squared error of a sample / of the mean = {(r.mseSample / r.mseMean).toFixed(2)}
        </Readout>
      </div>
    </Widget>
  )
}
