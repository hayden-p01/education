import { Fig, useUid } from '../../../../components'

/** The big picture: input space with row space and null space, output space with column space and left null space. */
export function BigPictureFig() {
  const uid = useUid()
  return (
    <Fig caption="The two spaces of an m by n matrix of rank r. Each is split into a perpendicular pair. A carries the row space one-to-one onto the column space and sends the whole null space to the single point 0. Nothing maps onto the left null space.">
      <svg viewBox="0 0 480 270" role="img" aria-label="Left, the input space R n split into the row space of dimension r and the null space of dimension n minus r at a right angle. Right, the output space R m split into the column space of dimension r and the left null space of dimension m minus r at a right angle. An arrow labelled A joins the row space to the column space, and the null space is sent to the origin of the output space.">
        <defs>
          <marker id={`${uid}ar`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m05b-ah-fg" d="M0,0 L10,5 L0,10 z" /></marker>
        </defs>
        <rect x={10} y={24} width={190} height={230} rx={8} className="m05b-box" />
        <rect x={280} y={24} width={190} height={230} rx={8} className="m05b-box" />
        <text x={105} y={18} textAnchor="middle" className="m05b-lab">input space, n dims</text>
        <text x={375} y={18} textAnchor="middle" className="m05b-lab">output space, m dims</text>
        <line x1={40} y1={190} x2={170} y2={90} className="m05b-line-acc" />
        <line x1={60} y1={80} x2={150} y2={210} className="m05b-line-heat" />
        <polyline points="97,134 108,146 119,136" className="m05b-corner" />
        <text x={42} y={118} className="m05b-lab m05b-lab-acc">row space</text>
        <text x={42} y={134} className="m05b-lab m05b-lab-acc">dim r</text>
        <text x={116} y={228} className="m05b-lab m05b-lab-heat">null space</text>
        <text x={116} y={244} className="m05b-lab m05b-lab-heat">dim n − r</text>
        <line x1={310} y1={190} x2={440} y2={90} className="m05b-line-acc" />
        <line x1={330} y1={80} x2={420} y2={210} className="m05b-line-heat" />
        <polyline points="367,134 378,146 389,136" className="m05b-corner" />
        <text x={314} y={118} className="m05b-lab m05b-lab-acc">column space</text>
        <text x={314} y={134} className="m05b-lab m05b-lab-acc">dim r</text>
        <text x={376} y={228} className="m05b-lab m05b-lab-heat">left null</text>
        <text x={376} y={244} className="m05b-lab m05b-lab-heat">dim m − r</text>
        <line x1={150} y1={106} x2={286} y2={92} className="m05b-flow" markerEnd={`url(#${uid}ar)`} />
        <text x={226} y={86} textAnchor="middle" className="m05b-lab">A, one to one</text>
        <line x1={120} y1={196} x2={286} y2={168} className="m05b-flow m05b-flow-dash" markerEnd={`url(#${uid}ar)`} />
        <text x={236} y={198} textAnchor="middle" className="m05b-lab">A, all to 0</text>
        <circle cx={367} cy={160} r={4} className="m05b-origin" />
      </svg>
    </Fig>
  )
}
