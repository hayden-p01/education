import { Fig, useUid } from '../../../../components'

const boxes: { x: number; y: number; name: string; shape: string; cls: string }[] = [
  { x: 8, y: 66, name: 'X', shape: '(T, d)', cls: 'd3-fb' },
  { x: 140, y: 12, name: 'Q = XW_Q', shape: '(T, d_k)', cls: 'd3-fb d3-fb-a' },
  { x: 140, y: 66, name: 'K = XW_K', shape: '(T, d_k)', cls: 'd3-fb d3-fb-a' },
  { x: 140, y: 120, name: 'V = XW_V', shape: '(T, d_v)', cls: 'd3-fb d3-fb-h' },
  { x: 268, y: 39, name: 'P', shape: '(T, T)', cls: 'd3-fb d3-fb-a' },
  { x: 388, y: 79, name: 'P V', shape: '(T, d_v)', cls: 'd3-fb d3-fb-h' },
]

/** The shapes in single-head attention, left to right. */
export function AttentionShapes() {
  const uid = useUid()
  const arrow = (x1: number, y1: number, x2: number, y2: number) => <line className="d3-arrow" x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={`url(#${uid}ah)`} />
  return (
    <Fig caption="One attention head. Tokens are the rows of X. Q and K meet in a dot product per pair of tokens, which gives the (T, T) matrix P after the scale and a row-wise softmax. The rows of P then mix the rows of V.">
      <svg className="d3-fig" viewBox="0 0 480 170" role="img" aria-label="Flow of shapes in attention. X of shape T by d goes through three matrices to Q and K of shape T by d_k and V of shape T by d_v. Q and K give P of shape T by T. P times V has shape T by d_v.">
        <defs>
          <marker id={`${uid}ah`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="d3-ah" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {arrow(88, 83, 138, 29)}
        {arrow(88, 83, 138, 83)}
        {arrow(88, 83, 138, 137)}
        {arrow(220, 29, 266, 56)}
        {arrow(220, 83, 266, 74)}
        {arrow(348, 56, 386, 90)}
        {arrow(220, 137, 386, 108)}
        {boxes.map((b) => (
          <g key={b.name}>
            <rect className={b.cls} x={b.x} y={b.y} width={b.name === 'P' ? 80 : 80} height={34} rx={5} />
            <text className="d3-fl" x={b.x + 40} y={b.y + 15} textAnchor="middle">
              {b.name}
            </text>
            <text className="d3-tick" x={b.x + 40} y={b.y + 29} textAnchor="middle">
              {b.shape}
            </text>
          </g>
        ))}
      </svg>
    </Fig>
  )
}
