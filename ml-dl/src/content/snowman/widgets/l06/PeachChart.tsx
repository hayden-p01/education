// The lesson 06 chart: softness across, sweetness up, with the area that is called "just right".
import { useId, useMemo, type ReactNode } from 'react'
import { PEACHES, type Peach, type Spot } from '../../logic/fence'
import { area, LEFT, place, SIZE, TOP } from '../grid'

/** Yellow-pink skin, a red blush on one side and the crease, so it does not pass for an orange. About 24 units across. */
function PeachShape() {
  const id = useId()
  return (
    <g>
      <radialGradient id={id} cx="0.82" cy="0.55" r="0.75">
        <stop offset="35%" style={{ stopColor: 'var(--fruit-blush)' }} />
        <stop offset="80%" style={{ stopColor: 'var(--fruit-peach)' }} />
      </radialGradient>
      <path className="l06-good" style={{ fill: `url("#${id}")` }} d="M0 -8C4 -12 12 -9 12 0C12 7 6 11 0 13C-6 11 -12 7 -12 0C-12 -9 -4 -12 0 -8Z" />
      <path className="l06-crease" d="M0 -8C-5 -4 -5 5 0 12" />
      <path className="l06-leaf" d="M1 -9C2 -14 7 -16 11 -14C9 -9 4 -7 1 -9Z" />
    </g>
  )
}

function PeachMark({ peach, wrong }: { peach: Peach; wrong: boolean }) {
  const [x, y] = place(peach.soft, peach.sweet)
  return (
    <g transform={`translate(${x} ${y})`}>
      {wrong && <circle className="wrong-ring" r="14" data-wrong="" />}
      {peach.good ? (
        <PeachShape />
      ) : (
        <path className="l06-bad" d="M-6 -6L6 6M6 -6L-6 6" />
      )}
    </g>
  )
}

export function PeachChart({ label, inside, wrong, ownStep, children }: { label: string; inside: (p: Spot) => boolean; wrong: readonly Peach[]; ownStep?: boolean; children?: ReactNode }) {
  const d = useMemo(() => area((soft, sweet) => inside({ soft, sweet })), [inside])
  const mid = TOP + SIZE / 2
  const clip = useId()
  return (
    <>
      <p className="l06-key">
        <span>
          <svg viewBox="-14 -17 28 32" width="21" height="24" aria-hidden="true">
            <PeachShape />
          </svg>
          just right
        </span>
        <span>
          <svg viewBox="-9 -9 18 18" width="16" height="16" aria-hidden="true">
            <path className="l06-bad" d="M-6 -6L6 6M6 -6L-6 6" />
          </svg>
          not right
        </span>
        <span>
          <span className={ownStep ? 'l06-swatch is-own' : 'l06-swatch'} aria-hidden="true" />
          {ownStep ? 'this step reports' : 'called just right'}
        </span>
      </p>
      <svg className="l06-chart" viewBox={`0 0 ${LEFT + SIZE + 8} ${TOP + SIZE + 30}`} role="img" aria-label={label}>
        <defs>
          <clipPath id={clip}>
            <rect x={LEFT} y={TOP} width={SIZE} height={SIZE} />
          </clipPath>
        </defs>
        <rect className="plot-bg l06-plot" x={LEFT} y={TOP} width={SIZE} height={SIZE} />
        <path className="l06-inside" d={d} />
        <g clipPath={`url("#${clip}")`}>{children}</g>
        {PEACHES.map((p) => (
          <PeachMark key={`${p.soft}-${p.sweet}`} peach={p} wrong={wrong.includes(p)} />
        ))}
        <text className="l06-axis" x={LEFT} y={TOP + SIZE + 22}>
          rock hard
        </text>
        <text className="l06-axis" x={LEFT + SIZE / 2} y={TOP + SIZE + 22} textAnchor="middle">
          softness →
        </text>
        <text className="l06-axis" x={LEFT + SIZE} y={TOP + SIZE + 22} textAnchor="end">
          mushy
        </text>
        <text className="l06-axis" transform={`translate(20 ${mid}) rotate(-90)`} textAnchor="middle">
          sweetness →
        </text>
        <text className="l06-axis" transform={`translate(20 ${TOP + SIZE}) rotate(-90)`}>
          sour
        </text>
        <text className="l06-axis" transform={`translate(20 ${TOP}) rotate(-90)`} textAnchor="end">
          sweet
        </text>
      </svg>
    </>
  )
}
