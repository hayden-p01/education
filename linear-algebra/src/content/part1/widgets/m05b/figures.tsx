import { Fig, useUid } from '../../../../components'

/**
 * The big picture: input space split into row space (a) and null space (e), output space split into
 * column space (c) and left null space (b). Same four colours as the explorer and the notebooks.
 */
export function BigPictureFig() {
  const uid = useUid()
  return (
    <Fig caption="Two spaces, each split into a perpendicular pair. A carries the row space one to one onto the column space, sends the null space to the single point 0, and never reaches the left null space.">
      <svg viewBox="0 0 480 270" role="img" aria-label="Left, the input space R n split into the row space of dimension r, which the map sees, and the null space of dimension n minus r, which it forgets, at a right angle. Right, the output space R m split into the column space of dimension r, which the map can make, and the left null space of dimension m minus r, which it can never make, at a right angle. An arrow joins the row space to the column space, and a dashed arrow sends the whole null space to the origin of the output space.">
        <defs>
          <marker id={`${uid}ar`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m05b-ah-fg" d="M0,0 L10,5 L0,10 z" /></marker>
        </defs>
        <rect x={10} y={24} width={190} height={230} rx={8} className="m05b-box" />
        <rect x={280} y={24} width={190} height={230} rx={8} className="m05b-box" />
        <text x={105} y={18} textAnchor="middle" className="m05b-lab">input space, n dims</text>
        <text x={375} y={18} textAnchor="middle" className="m05b-lab">output space, m dims</text>
        <line x1={24} y1={142} x2={190} y2={142} className="m05b-line m05b-st-a" />
        <line x1={105} y1={40} x2={105} y2={240} className="m05b-line m05b-st-e" />
        <polyline points="117,142 117,130 105,130" className="m05b-corner" />
        <text x={22} y={124} className="m05b-lab m05b-tx-a">row space</text>
        <text x={22} y={164} className="m05b-lab m05b-tx-a">sees, dim r</text>
        <text x={112} y={58} className="m05b-lab m05b-tx-e">null space</text>
        <text x={112} y={76} className="m05b-lab m05b-tx-e">forgets</text>
        <text x={112} y={94} className="m05b-lab m05b-tx-e">dim n − r</text>
        <line x1={292} y1={142} x2={458} y2={142} className="m05b-line m05b-st-c" />
        <line x1={345} y1={40} x2={345} y2={240} className="m05b-line m05b-st-b" />
        <polyline points="333,142 333,130 345,130" className="m05b-corner" />
        <text x={352} y={124} className="m05b-lab m05b-tx-c">column space</text>
        <text x={352} y={164} className="m05b-lab m05b-tx-c">can make, dim r</text>
        <text x={352} y={58} className="m05b-lab m05b-tx-b">left null space</text>
        <text x={352} y={76} className="m05b-lab m05b-tx-b">can never make</text>
        <text x={352} y={94} className="m05b-lab m05b-tx-b">dim m − r</text>
        <line x1={194} y1={142} x2={289} y2={142} className="m05b-flow" markerEnd={`url(#${uid}ar)`} />
        <text x={240} y={132} textAnchor="middle" className="m05b-lab">one to one</text>
        <path d="M105,232 Q235,252 341,148" className="m05b-flow m05b-flow-dash" markerEnd={`url(#${uid}ar)`} />
        <text x={240} y={204} textAnchor="middle" className="m05b-lab">all to 0</text>
        <circle cx={345} cy={142} r={4.5} className="m05b-fl-e" />
      </svg>
    </Fig>
  )
}
