import { Fig, useUid } from '../../../../components'

/** The tiny network as a graph, with the forward values above the arrows and the backward g below them. */
export function GraphFig() {
  const uid = useUid()
  // node centres on a 480-wide strip, two rows would be too small, so one row of five boxes
  const xs = [48, 144, 240, 336, 432]
  const names = ['x', 'z', 'h', 'y', 'L']
  const fwd = ['(1, 2)', '(2, −1)', '(2, 0)', '1.5', '0.125']
  const bwd = ['(¼, ¼)', '(¼, 0)', '(¼, −½)', '½', '1']
  const ops = ['W1, b1', 'ReLU', 'W2, b2', 'loss']
  return (
    <Fig caption="The tiny network as a graph. Each box holds a value, the number above it is computed in the forward pass and the number below is the gradient g = ∂L/∂(box) computed in the backward pass. Each arrow is one operation, and the backward pass applies one vector-Jacobian product per arrow, right to left.">
      <svg className="m15b-fig" viewBox="0 0 480 190" role="img" aria-label="Graph x to z to h to y to L with forward values 1,2 then 2,-1 then 2,0 then 1.5 then 0.125 and backward gradients one quarter one quarter, one quarter 0, one quarter minus one half, one half, 1.">
        <defs>
          <marker id={`${uid}f`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m15b-ah-f" d="M0,0 L10,5 L0,10 z" />
          </marker>
          <marker id={`${uid}b`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m15b-ah-b" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {xs.map((x, i) => (
          <g key={names[i]}>
            <rect className="m15b-node" x={x - 40} y={72} width={80} height={44} rx={6} />
            <text className="m15b-name" x={x} y={99} textAnchor="middle">
              {names[i]}
            </text>
            <text className="m15b-fwd" x={x} y={64} textAnchor="middle">
              {fwd[i]}
            </text>
            <text className="m15b-bwd" x={x} y={138} textAnchor="middle">
              {bwd[i]}
            </text>
          </g>
        ))}
        {ops.map((o, i) => (
          <g key={o}>
            <line className="m15b-edge-f" x1={xs[i] + 42} y1={86} x2={xs[i + 1] - 42} y2={86} markerEnd={`url(#${uid}f)`} />
            <line className="m15b-edge-b" x1={xs[i + 1] - 42} y1={104} x2={xs[i] + 42} y2={104} markerEnd={`url(#${uid}b)`} />
            <text className="m15b-op" x={(xs[i] + xs[i + 1]) / 2} y={30} textAnchor="middle">
              {o}
            </text>
          </g>
        ))}
        <text className="m15b-head" x={8} y={172}>
          forward values above the boxes, backward gradients below
        </text>
      </svg>
    </Fig>
  )
}

/** Two orders of multiplying the same chain, with the shape of every partial product. */
export function OrderFig() {
  const rev = ['1×w', '1×w', '1×n']
  const fwd = ['w×n', 'w×n', '1×n']
  const block = (labels: string[], y: number, tall: boolean[]) =>
    labels.map((l, i) => (
      <g key={i}>
        <rect className={tall[i] ? 'm15b-blk m15b-blk-mat' : 'm15b-blk'} x={150 + i * 110} y={y} width={80} height={tall[i] ? 44 : 16} rx={3} />
        <text className="m15b-blk-t" x={190 + i * 110} y={tall[i] ? y + 27 : y + 13} textAnchor="middle">
          {l}
        </text>
      </g>
    ))
  return (
    <Fig caption="The same chain J = J4 J3 J2 J1 with n inputs and one output, multiplied in two orders. Each box is a partial product, its shape written inside. From the left (reverse mode) every partial product is a thin row. From the right (forward mode) every partial product except the last is a full w by n matrix.">
      <svg className="m15b-fig" viewBox="0 0 480 180" role="img" aria-label="Reverse order: three partial products of shapes 1 by w, 1 by w and 1 by n. Forward order: three partial products of shapes w by n, w by n and 1 by n.">
        <text className="m15b-head" x={8} y={22}>
          from the left
        </text>
        <text className="m15b-head" x={8} y={40}>
          (reverse)
        </text>
        {block(rev, 28, [false, false, false])}
        <text className="m15b-head" x={8} y={104}>
          from the right
        </text>
        <text className="m15b-head" x={8} y={122}>
          (forward)
        </text>
        {block(fwd, 90, [true, true, false])}
        <text className="m15b-head" x={8} y={172}>
          partial products, in the order they are computed
        </text>
      </svg>
    </Fig>
  )
}
