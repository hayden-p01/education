import { Fig } from '../../../../components'

/** Two box diagrams of a linear layer: a dense update of W, and the frozen W plus the thin B A path. */
export function LoraFig() {
  return (
    <Fig caption="Left: updating W directly means training d × d numbers. Right: W stays frozen (grey) and only the thin matrices B (d × r) and A (r × d) are trained, 2dr numbers. Their product BA is still d × d, but it has rank at most r.">
      <svg className="m13-fig" viewBox="0 0 480 230" role="img" aria-label="Left: a large square labeled W plus delta W with d squared trainable numbers. Right: a large grey square W frozen, plus a tall thin rectangle B and a wide flat rectangle A, with 2 d r trainable numbers.">
        <rect className="m13-box-train" x={20} y={40} width={130} height={130} />
        <text className="m13-lab m13-lab-box" x={85} y={110} textAnchor="middle">
          ΔW
        </text>
        <text className="m13-tick" x={85} y={28} textAnchor="middle">
          d × d, trained
        </text>
        <text className="m13-tick" x={85} y={196} textAnchor="middle">
          d² numbers
        </text>
        <rect className="m13-box-frozen" x={190} y={40} width={110} height={110} />
        <text className="m13-lab m13-lab-box" x={245} y={100} textAnchor="middle">
          W
        </text>
        <text className="m13-tick" x={245} y={28} textAnchor="middle">
          frozen
        </text>
        <text className="m13-lab m13-lab-box" x={313} y={100} textAnchor="middle">
          +
        </text>
        <rect className="m13-box-train" x={328} y={40} width={22} height={110} />
        <text className="m13-lab m13-lab-box" x={339} y={174} textAnchor="middle">
          B
        </text>
        <rect className="m13-box-train" x={360} y={40 + 44} width={100} height={22} />
        <text className="m13-lab m13-lab-box" x={410} y={128} textAnchor="middle">
          A
        </text>
        <text className="m13-tick" x={400} y={28} textAnchor="middle">
          r in the middle
        </text>
        <text className="m13-tick" x={380} y={196} textAnchor="middle">
          2dr numbers
        </text>
      </svg>
    </Fig>
  )
}
