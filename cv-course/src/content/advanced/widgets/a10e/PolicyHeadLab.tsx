import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, gaussian, rng, useSweep } from '../../../../components'
import { MODE, OBSTACLE, fractionInObstacle, histogram, mixtureMean, sampleFlow } from './flow'
import '../../styles/a10e.css'

const W = 480
const H = 200
const X0 = 20
const X1 = 460
const LO = -1.6
const HI = 1.6
const NB = 40
const px = (a: number) => X0 + ((X1 - X0) * (a - LO)) / (HI - LO)
const NOISE = Array.from({ length: 400 }, ((r) => () => gaussian(r))(rng(7)))

type Head = 'mse' | 'flow'

export function PolicyHeadLab() {
  const [head, setHead] = useState<Head>('flow')
  const [steps, setSteps] = useState(8)
  const [pLeft, setPLeft] = useState(0.5)
  const anim = useSweep({ from: 1, to: 16, steps: 15, value: steps, setValue: setSteps })
  const mean = mixtureMean(pLeft)
  const xs = useMemo(() => (head === 'mse' ? NOISE.map(() => mean) : sampleFlow(NOISE, steps, pLeft)), [head, steps, pLeft, mean])
  const hist = useMemo(() => histogram(xs, LO, HI, NB), [xs])
  const hmax = Math.max(1, ...hist)
  const bw = (X1 - X0) / NB
  const inObst = fractionInObstacle(xs)
  const right = xs.filter((x) => x > 0).length / xs.length
  return (
    <Widget title="Regression versus flow policy on bimodal demonstrations" id="policy-head-lab">
      <div className="a10e">
        <Controls anim={anim} label="Denoising steps sweep controls">
          <Select label="action head" value={head} options={[{ value: 'flow', label: 'flow policy' }, { value: 'mse', label: 'MSE regression' }]} onChange={setHead} />
          <Slider label="denoising steps" min={1} max={16} step={1} value={steps} onChange={setSteps} disabled={head === 'mse'} />
          <Slider label="share going left" min={0.1} max={0.9} step={0.05} value={pLeft} onChange={setPLeft} />
        </Controls>
        <svg className="e-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Histogram of sampled one dimensional actions with an obstacle in the middle and the regression mean marked">
          <rect className="e-obst" x={px(-OBSTACLE)} y={20} width={px(OBSTACLE) - px(-OBSTACLE)} height={130} />
          <text className="e-t" x={px(0)} y={14} textAnchor="middle">obstacle</text>
          {hist.map((c, i) => (
            <rect key={i} className="e-bar" x={X0 + i * bw + 0.5} y={150 - (120 * c) / hmax} width={bw - 1} height={(120 * c) / hmax} />
          ))}
          <line className="e-axis" x1={X0} x2={X1} y1={150} y2={150} />
          <line className="e-mean" x1={px(mean)} x2={px(mean)} y1={24} y2={150} />
          <text className="e-t" x={px(-MODE)} y={170} textAnchor="middle">left</text>
          <text className="e-t" x={px(MODE)} y={170} textAnchor="middle">right</text>
          <text className="e-t" x={px(mean)} y={186} textAnchor="middle">MSE mean</text>
        </svg>
        <p className="e-cap">
          Horizontal axis: a one dimensional action, the sideways offset of the gripper. Demonstrations go around the obstacle on the left or the right. The solid amber line is what an MSE regression head predicts. The flow policy starts 400 noise samples at t = 1 and integrates the exact velocity field to t = 0 with the chosen number of Euler steps.
        </p>
        <Readout live>
          head = {head === 'mse' ? 'MSE regression' : `flow policy, ${steps} step${steps === 1 ? '' : 's'}`}; mean demonstration action = {mean.toFixed(2)}
          <br />
          samples inside the obstacle: {(100 * inObst).toFixed(0)} percent; samples going right: {(100 * right).toFixed(0)} percent
        </Readout>
      </div>
    </Widget>
  )
}
