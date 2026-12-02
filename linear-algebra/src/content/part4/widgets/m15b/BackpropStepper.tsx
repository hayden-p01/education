import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useAnimation } from '../../../../components'
import { LESSON_NET, backward, forward, type Net, type V2 } from './m15bMath'

const STEPS = 8
const BIASES = {
  dead2: { label: 'unit 2 dead (lesson default)', b1: [-1, 0] as V2 },
  both: { label: 'both units active', b1: [-1, 2] as V2 },
  none: { label: 'both units dead', b1: [-4, 0] as V2 },
} as const
type BiasKey = keyof typeof BIASES

const f2 = (x: number) => fmt(x, 2)
const vec = (v: V2) => `(${f2(v[0])}, ${f2(v[1])})`
const mat = (m: readonly number[]) => `[${f2(m[0])} ${f2(m[1])}; ${f2(m[2])} ${f2(m[3])}]`

// Row layout (viewBox 480 wide). Node rows are 32 tall, operation rows 26 tall.
const NODES = ['x', 'z', 'h', 'y', 'L']
const NODE_Y = [44, 102, 160, 218, 276]
const OP_Y = [73, 131, 189, 247]
const FWD_OP = ['W1 x + b1', 'ReLU', 'W2 h + b2', '½(y − t)²']
const BWD_OP = ['g_x = W1ᵀ g_z', 'g_z = g_h ⊙ 1[z>0]', 'g_h = W2ᵀ g_y', 'g_y = y − t']
// frame at which each node value appears (forward) and each node gradient appears (backward)
const FWD_AT = [0, 1, 2, 3, 4]
const BWD_AT = [8, 7, 6, 5, 5]
// the row highlighted in each frame: node index (op rows sit between nodes)
const ACTIVE_NODE = [0, 1, 2, 3, 4, 3, 2, 1, 0]

/** Step through the forward pass, then the backward pass, of the lesson's tiny network. */
export function BackpropStepper() {
  const [x1, setX1] = useState(LESSON_NET.x[0])
  const [x2, setX2] = useState(LESSON_NET.x[1])
  const [t, setT] = useState(LESSON_NET.t)
  const [bias, setBias] = useState<BiasKey>('dead2')
  const anim = useAnimation({ steps: STEPS, intervalMs: 900, hold: 2, initial: 0, autoplay: false, onFrame: () => undefined })
  const k = anim.t

  const net: Net = useMemo(() => ({ ...LESSON_NET, x: [x1, x2], b1: BIASES[bias].b1, t }), [x1, x2, t, bias])
  const f = useMemo(() => forward(net), [net])
  const g = useMemo(() => backward(net, f), [net, f])

  const fwdText = [vec(net.x), vec(f.z), vec(f.h), f2(f.y), f2(f.L)]
  const bwdText = [vec(g.gx), vec(g.gz), vec(g.gh), f2(g.gy), '1']
  const act = ACTIVE_NODE[k]
  const deadMsg = f.z[0] <= 0 && f.z[1] <= 0 ? 'both units are dead' : f.z[1] <= 0 ? 'unit 2 is dead' : f.z[0] <= 0 ? 'unit 1 is dead' : 'both units are active'

  const info = [
    `Step 0. Inputs x = ${vec(net.x)}, shape (2, 1). Press Step to run the forward pass.`,
    `Step 1, forward. z = W1 x + b1: (2,2)(2,1) + (2,1) gives (2,1).\nz = ${vec(f.z)}`,
    `Step 2, forward. h = ReLU(z) keeps positive entries, zeroes the rest.\nh = ${vec(f.h)}   (${deadMsg})`,
    `Step 3, forward. y = W2 h + b2: (1,2)(2,1) + (1,1) gives (1,1).\ny = ${f2(f.y)}`,
    `Step 4, forward. L = ½(y − t)² with t = ${f2(t)}.\nL = ${f2(f.L)}. The forward pass is done; z, h, y are stored.`,
    `Step 5, backward. The loss node: g_y = y − t = ${f2(f.y)} − ${f2(t)}.\ng_y = ${f2(g.gy)}`,
    `Step 6, backward. Linear node 2.\n∂L/∂W2 = g_y hᵀ, (1,1)(1,2) gives (1,2): (${f2(g.dW2[0])}, ${f2(g.dW2[1])})\n∂L/∂b2 = g_y = ${f2(g.db2)}\ng_h = W2ᵀ g_y, (2,1)(1,1) gives (2,1): ${vec(g.gh)}`,
    `Step 7, backward. ReLU node: a mask, 1 where z > 0, else 0.\nmask = (${f.z[0] > 0 ? 1 : 0}, ${f.z[1] > 0 ? 1 : 0}),  g_z = ${vec(g.gz)}`,
    `Step 8, backward. Linear node 1.\n∂L/∂W1 = g_z xᵀ, (2,1)(1,2) gives (2,2): ${mat(g.dW1)}\n∂L/∂b1 = g_z = ${vec(g.db1)}\ng_x = W1ᵀ g_z = ${vec(g.gx)}`,
  ][k]

  const label = `Backprop on the tiny network, step ${k} of ${STEPS}. L is ${f2(f.L)}.`
  return (
    <Widget title="Backprop stepper: the tiny network" id="m15b-stepper" ref={anim.ref}>
      <Controls anim={anim} label="Step through forward then backward">
        <Slider label="Input x1" min={-2} max={2} step={0.5} value={x1} onChange={setX1} />
        <Slider label="Input x2" min={-2} max={2} step={0.5} value={x2} onChange={setX2} />
        <Slider label="Target t" min={-1} max={3} step={0.5} value={t} onChange={setT} />
        <Select<BiasKey>
          label="Bias b1"
          value={bias}
          options={(Object.keys(BIASES) as BiasKey[]).map((v) => ({ value: v, label: BIASES[v].label }))}
          onChange={setBias}
        />
      </Controls>
      <svg className="m15b-svg" viewBox="0 0 480 300" role="img" aria-label={label}>
        <text className="m15b-head" x={40} y={16}>
          forward value
        </text>
        <text className="m15b-head" x={260} y={16}>
          backward g = ∂L/∂·
        </text>
        {NODES.map((n, i) => (
          <g key={n}>
            <rect className={i === act ? 'm15b-row m15b-row-on' : 'm15b-row'} x={4} y={NODE_Y[i] - 20} width={472} height={32} rx={5} />
            <text className="m15b-name" x={12} y={NODE_Y[i]}>
              {n}
            </text>
            {k >= FWD_AT[i] && (
              <text className="m15b-fwd" x={40} y={NODE_Y[i]}>
                {fwdText[i]}
              </text>
            )}
            {k >= BWD_AT[i] && (
              <text className="m15b-bwd" x={260} y={NODE_Y[i]}>
                {bwdText[i]}
              </text>
            )}
          </g>
        ))}
        {OP_Y.map((y, i) => {
          const fwdOn = k === i + 1
          const bwdOn = k === 8 - i
          return (
            <g key={i}>
              <text className={fwdOn ? 'm15b-op m15b-op-fwd' : 'm15b-op'} x={40} y={y}>
                ↓ {FWD_OP[i]}
              </text>
              <text className={bwdOn ? 'm15b-op m15b-op-bwd' : 'm15b-op'} x={260} y={y}>
                ↑ {BWD_OP[i]}
              </text>
            </g>
          )
        })}
      </svg>
      <Readout live>
        <div className="m15b-pre">{info}</div>
      </Readout>
    </Widget>
  )
}
