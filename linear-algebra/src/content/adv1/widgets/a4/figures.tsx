import { Fig, useUid } from '../../../../components'

/** Shapes of the objects in the two-stage scheme: one row of boxes with sizes written under them. */
export function PipelineFig() {
  const id = useUid()
  const boxes: { x: number; w: number; h: number; t: string; sub: string; cls: string }[] = [
    { x: 8, w: 92, h: 70, t: 'A', sub: 'm × n', cls: 's-box' },
    { x: 124, w: 30, h: 70, t: 'Y', sub: 'm × ℓ', cls: 's-accf' },
    { x: 178, w: 30, h: 70, t: 'Q', sub: 'm × ℓ', cls: 's-accf' },
    { x: 262, w: 92, h: 24, t: 'B', sub: 'ℓ × n', cls: 's-okf' },
    { x: 378, w: 92, h: 24, t: 'Σ', sub: 'small SVD', cls: 's-okf' },
  ]
  return (
    <Fig caption={<>Stage A (cyan) makes a tall thin Q from A and a random Ω. Stage B (green) works only with the short wide B = QᵀA, whose SVD is cheap because ℓ is small.</>}>
      <svg viewBox="0 0 480 150" role="img" aria-label="Shapes in randomized SVD: A is m by n, Y and Q are m by l, B is l by n" style={{ width: '100%', maxWidth: 480 }}>
        <defs>
          <marker id={`${id}-ah`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" className="ah" />
          </marker>
        </defs>
        {boxes.map((b) => (
          <g key={b.t}>
            <rect className={b.cls} x={b.x} y={8} width={b.w} height={b.h} rx={4} />
            <text className="t t-b mid" x={b.x + b.w / 2} y={8 + b.h / 2 + 5}>{b.t}</text>
            <text className="t t-s mid" x={b.x + b.w / 2} y={104}>{b.sub}</text>
          </g>
        ))}
        <path className="s-line" d="M104 43 L120 43" markerEnd={`url(#${id}-ah)`} />
        <path className="s-line" d="M158 43 L174 43" markerEnd={`url(#${id}-ah)`} />
        <path className="s-line" d="M212 43 L258 43" markerEnd={`url(#${id}-ah)`} />
        <path className="s-line" d="M358 20 L374 20" markerEnd={`url(#${id}-ah)`} />
        <text className="t t-s mid" x={112} y={128}>× Ω</text>
        <text className="t t-s mid" x={166} y={128}>QR</text>
        <text className="t t-s mid" x={235} y={128}>QᵀA</text>
        <text className="t t-s mid" x={366} y={128}>SVD</text>
      </svg>
    </Fig>
  )
}
