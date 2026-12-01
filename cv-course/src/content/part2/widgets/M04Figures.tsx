import { Fig, useUid } from '../../../components'
import './m45.css'

function Arrow({ id, x1, y1, x2, y2, heat, dash }: { id: string; x1: number; y1: number; x2: number; y2: number; heat?: boolean; dash?: boolean }) {
  return <line className={(heat ? 's-lineheat' : 's-line') + (dash ? ' s-dash' : '')} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={`url(#${id}${heat ? 'h' : 'a'})`} />
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <marker id={`${id}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
        <path className="ah" d="M0,1 L9,5 L0,9 z" />
      </marker>
      <marker id={`${id}h`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
        <path className="ah-heat" d="M0,1 L9,5 L0,9 z" />
      </marker>
    </defs>
  )
}

export function ResidualFigure() {
  const id = useUid()
  const box = (x: number, y: number, w: number, label: string, cls = 's-box') => (
    <g key={label + x + y}>
      <rect className={cls} x={x} y={y} width={w} height={30} rx={4} />
      <text className="t mid" x={x + w / 2} y={y + 19}>
        {label}
      </text>
    </g>
  )
  return (
    <Fig
      wide
      caption={
        <>
          <strong>Plain block (left) versus residual block (right).</strong> In the residual block the input x is added back after the two convolutions, so the block only has to learn the correction F(x).
          The magenta path shows the backward pass: the gradient reaches x through the shortcut untouched (the "1" in 1 + dF/dx), so it cannot vanish however deep the stack is.
          When the shape changes (stride 2 or more channels) the shortcut is a 1x1 conv instead of the identity.
        </>
      }
    >
      <svg viewBox="0 0 640 322" role="img" aria-label="Two blocks side by side. Left, a plain block: x through conv, BN, ReLU, conv, BN, then ReLU. Right, a residual block with the same layers and a shortcut that skips them and is added before the final ReLU. A magenta arrow along the shortcut shows the gradient path.">
        <Defs id={id} />
        <text className="t t-b" x={110} y={18} style={{ textAnchor: 'middle' }}>
          plain block: y = F(x)
        </text>
        <text className="t t-b" x={440} y={18} style={{ textAnchor: 'middle' }}>
          residual block: y = x + F(x)
        </text>
        {/* plain */}
        {box(60, 34, 100, 'x', 's-panel')}
        {box(40, 92, 140, '3x3 conv, BN')}
        {box(40, 150, 140, 'ReLU')}
        {box(40, 208, 140, '3x3 conv, BN')}
        {box(40, 266, 140, 'ReLU = y')}
        <Arrow id={id} x1={110} y1={64} x2={110} y2={91} />
        <Arrow id={id} x1={110} y1={122} x2={110} y2={149} />
        <Arrow id={id} x1={110} y1={180} x2={110} y2={207} />
        <Arrow id={id} x1={110} y1={238} x2={110} y2={265} />
        {/* residual */}
        {box(390, 34, 100, 'x', 's-panel')}
        {box(370, 92, 140, '3x3 conv, BN')}
        {box(370, 150, 140, 'ReLU')}
        {box(370, 208, 140, '3x3 conv, BN')}
        <circle className="s-acc" cx={440} cy={260} r={13} />
        <text className="t mid" x={440} y={265}>
          +
        </text>
        {box(390, 288, 100, 'ReLU = y')}
        <Arrow id={id} x1={440} y1={64} x2={440} y2={91} />
        <Arrow id={id} x1={440} y1={122} x2={440} y2={149} />
        <Arrow id={id} x1={440} y1={180} x2={440} y2={207} />
        <Arrow id={id} x1={440} y1={238} x2={440} y2={246} />
        <Arrow id={id} x1={440} y1={273} x2={440} y2={287} />
        {/* identity shortcut and gradient path */}
        <path className="s-lineacc" d="M 490 49 L 540 49 L 540 260 L 454 260" fill="none" style={{ filter: 'none' }} />
        <text className="t t-s t-acc" x={500} y={42}>
          identity shortcut
        </text>
        <Arrow id={id} x1={562} y1={240} x2={562} y2={70} heat />
        <text className="t t-s t-heat" x={572} y={150}>
          gradient
        </text>
        <text className="t t-s t-heat" x={572} y={164}>
          flows
        </text>
        <text className="t t-s t-heat" x={572} y={178}>
          straight
        </text>
      </svg>
    </Fig>
  )
}

export function FpnFigure() {
  const id = useUid()
  const rows = [
    { c: 'C2', p: 'P2', s: 4, w: 150, y: 190 },
    { c: 'C3', p: 'P3', s: 8, w: 132, y: 132 },
    { c: 'C4', p: 'P4', s: 16, w: 114, y: 74 },
    { c: 'C5', p: 'P5', s: 32, w: 98, y: 16 },
  ]
  const cx1 = 110
  const cx2 = 360
  return (
    <Fig
      wide
      caption={
        <>
          <strong>Feature pyramid network.</strong> The backbone (left) halves the resolution at each stage, so deep stages know what an object is but not where it is exactly.
          FPN (right) upsamples the deep map by 2, adds a 1x1-projected copy of the shallower stage (the lateral link), and smooths the sum with a 3x3 conv. Every level P2 to P5 now has strong semantics
          at its own stride, and a detection head sits on each.
        </>
      }
    >
      <svg viewBox="0 0 640 240" role="img" aria-label="A bottom-up backbone with stages C2 to C5 at strides 4, 8, 16, 32 on the left, and a top-down path P5 to P2 on the right. Lateral arrows join each C stage to the matching P level and a head is attached to each P level.">
        <Defs id={id} />
        <text className="t t-s" x={cx1} y={236} style={{ textAnchor: 'middle' }}>
          bottom-up (backbone)
        </text>
        <text className="t t-s" x={cx2} y={236} style={{ textAnchor: 'middle' }}>
          top-down + lateral (FPN)
        </text>
        {rows.map((r, i) => (
          <g key={r.c}>
            <rect className="s-box" x={cx1 - r.w / 2} y={r.y} width={r.w} height={30} rx={4} />
            <text className="t mid" x={cx1} y={r.y + 19}>
              {r.c} stride {r.s}
            </text>
            <rect className="s-acc" x={cx2 - r.w / 2} y={r.y} width={r.w} height={30} rx={4} />
            <text className="t mid" x={cx2} y={r.y + 19}>
              {r.p}
            </text>
            <Arrow id={id} x1={cx1 + r.w / 2 + 2} y1={r.y + 15} x2={cx2 - r.w / 2 - 3} y2={r.y + 15} />
            <text className="t t-s" x={(cx1 + cx2) / 2 - 20} y={r.y + 11}>
              1x1 conv
            </text>
            <rect className="s-heat" x={520} y={r.y + 3} width={80} height={24} rx={4} />
            <text className="t t-s mid" x={560} y={r.y + 19}>
              head {r.p}
            </text>
            <Arrow id={id} x1={cx2 + r.w / 2 + 2} y1={r.y + 15} x2={519} y2={r.y + 15} heat />
            {i < 3 && <Arrow id={id} x1={cx1} y1={r.y - 1} x2={cx1} y2={rows[i + 1].y + 32} />}
            {i < 3 && <Arrow id={id} x1={cx2} y1={rows[i + 1].y + 31} x2={cx2} y2={r.y - 1} heat />}
          </g>
        ))}
        <text className="t t-s t-heat" x={cx2 + 14} y={118}>
          2x up + add
        </text>
      </svg>
    </Fig>
  )
}

const SIM = (i: number, j: number) => (i === j ? 0.82 + 0.06 * Math.sin(i * 2.3) : 0.08 + 0.3 * Math.abs(Math.sin(i * 7.1 + j * 3.3)))

export function ContrastiveFigure() {
  const n = 6
  const cell = 32
  const panel = (x0: number, kind: 'nce' | 'sig') => (
    <g>
      {Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => {
          const s = SIM(i, j)
          const diag = i === j
          return (
            <g key={`${i}-${j}`}>
              <rect
                className={diag ? 's-ok' : 's-box'}
                style={{ fillOpacity: kind === 'nce' ? 0.25 + 0.75 * s : 1 }}
                x={x0 + j * cell}
                y={46 + i * cell}
                width={cell}
                height={cell}
              />
              <text className="t t-s mid" x={x0 + j * cell + cell / 2} y={46 + i * cell + 20} style={{ fill: diag ? 'var(--ok)' : undefined }}>
                {kind === 'nce' ? s.toFixed(2).slice(1) : diag ? '+' : '−'}
              </text>
            </g>
          )
        }),
      )}
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <text className="t t-s end" x={x0 - 6} y={46 + i * cell + 20}>
            i{i + 1}
          </text>
          <text className="t t-s mid" x={x0 + i * cell + cell / 2} y={40}>
            t{i + 1}
          </text>
        </g>
      ))}
      {kind === 'nce' && (
        <>
          <rect className="s-lineacc s-none" x={x0 - 1} y={46 + 2 * cell - 1} width={n * cell + 2} height={cell + 2} style={{ filter: 'none' }} />
          <rect className="s-lineheat s-none s-dash" x={x0 + 4 * cell - 1} y={45} width={cell + 2} height={n * cell + 2} style={{ filter: 'none' }} />
        </>
      )}
    </g>
  )
  return (
    <Fig
      wide
      caption={
        <>
          <strong>One batch of 6 image-text pairs.</strong> Left (CLIP, InfoNCE): the shading is the cosine similarity. A softmax runs across each row (cyan, image to text) and each column
          (magenta dashed, text to image), and the target is the diagonal. Right (SigLIP): no softmax at all. Each of the 36 cells is its own yes/no problem with a sigmoid,
          6 positives on the diagonal and 30 negatives, so the loss needs no batch-wide normalization.
        </>
      }
    >
      <svg viewBox="0 0 640 270" role="img" aria-label="Two 6 by 6 similarity matrices of a batch of image and text embeddings. The left one is shaded by similarity with the diagonal marked as target and one row and one column outlined as softmax groups. The right one marks the six diagonal cells as positives and the other thirty as negatives.">
        <text className="t t-b" x={60 + 3 * cell} y={18} style={{ textAnchor: 'middle' }}>
          CLIP: softmax per row and column
        </text>
        <text className="t t-b" x={390 + 3 * cell} y={18} style={{ textAnchor: 'middle' }}>
          SigLIP: sigmoid per cell
        </text>
        {panel(60, 'nce')}
        {panel(390, 'sig')}
        <text className="t t-s" x={60} y={262}>
          logits = s · (image · textᵀ), s learned
        </text>
        <text className="t t-s" x={390} y={262}>
          logits = s · (image · textᵀ) + b
        </text>
      </svg>
    </Fig>
  )
}
