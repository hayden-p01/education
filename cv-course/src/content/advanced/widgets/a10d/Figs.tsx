import { Fig, useUid } from '../../../../components'

/** A ray is a line: moving the origin along it does not change the Plucker coordinates. */
export function PluckerFig() {
  const uid = useUid()
  return (
    <Fig caption="One ray, two ways to write it. The line is fixed. Sliding the origin o along it to o' changes o but not the moment o x d, whose length is the distance from the world origin W to the line.">
      <div className="a10d">
        <svg viewBox="0 0 480 200" role="img" aria-label="A slanted line with direction d. Two points o and o prime on it. A perpendicular from the world origin W to the line.">
          <defs>
            <marker id={`${uid}a`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" className="pl-arrow" />
            </marker>
          </defs>
          <line className="pl-line" x1={90} y1={170} x2={420} y2={40} />
          <line className="pl-perp" x1={180} y1={60} x2={205} y2={125} />
          <circle className="pl-w" cx={180} cy={60} r={5} />
          <text className="pl-t" x={164} y={52}>W</text>
          <circle className="pl-o" cx={270} cy={99} r={5} />
          <text className="pl-t" x={262} y={121}>o</text>
          <circle className="pl-o" cx={350} cy={68} r={5} />
          <text className="pl-t" x={344} y={90}>o'</text>
          <line className="pl-d" x1={270} y1={99} x2={316} y2={81} markerEnd={`url(#${uid}a)`} />
          <text className="pl-t pl-th" x={306} y={68}>d</text>
          <text className="pl-t" x={96} y={100}>|o x d|</text>
        </svg>
      </div>
    </Fig>
  )
}
