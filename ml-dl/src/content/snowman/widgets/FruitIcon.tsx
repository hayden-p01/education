import { useId } from 'react'
import type { MysteryId } from '../logic/fruit'

/** How yellow a banana is, as a mix of theme tokens: green to yellow. */
const bananaFill = (yellow: number) => `color-mix(in oklab, var(--fruit-yellow) ${Math.round(yellow * 10)}%, var(--fruit-green))`

const APPLE = 'M0 -6C3 -10 11 -9 11 0C11 7 6 11 3 10C1 9.4 -1 9.4 -3 10C-6 11 -11 7 -11 0C-11 -9 -3 -10 0 -6Z'

/**
 * An apple has yellow skin with a red blush. The less yellow it is, the further the blush reaches from the left,
 * so it never turns a flat orange. Yellowness 0 is all red, 10 all yellow.
 */
function Apple({ yellow }: { yellow: number }) {
  const id = useId()
  const red = 100 - yellow * 10
  const soft = Math.min(9, red, 100 - red)
  return (
    <g className="fruit">
      <linearGradient id={id} x1="0" y1="0.65" x2="1" y2="0.35">
        <stop offset={`${red - soft}%`} style={{ stopColor: 'var(--fruit-red)' }} />
        <stop offset={`${red + soft}%`} style={{ stopColor: 'var(--fruit-yellow)' }} />
      </linearGradient>
      <path className="fruit-body" style={{ fill: `url("#${id}")` }} d={APPLE} />
      <path className="fruit-stem" d="M0 -6C0 -9 1 -11 3 -13" />
      <path className="fruit-leaf" d="M1 -10C3 -14 8 -13 9 -12C7 -9 3 -8 1 -10Z" />
    </g>
  )
}

/** A drawn fruit centered on (0, 0), about 26 units across. */
export function FruitIcon({ kind, yellow }: { kind: MysteryId; yellow: number }) {
  if (kind === 'apple') return <Apple yellow={yellow} />
  if (kind === 'banana')
    return (
      <g className="fruit">
        <path className="fruit-body" style={{ fill: bananaFill(yellow) }} d="M-13 -5C-7 3 4 4 11 -6L13 -8L14 -6C13 5 4 10 -3 9C-9 8 -13 3 -14 -3Z" />
        <path className="fruit-stem" d="M11.5 -7L14 -10" />
      </g>
    )
  if (kind === 'lemon')
    return (
      <g className="fruit">
        <path className="fruit-body fruit-lemon" d="M-13 0C-11 -2 -9 -9 0 -9C9 -9 11 -2 13 0C11 2 9 9 0 9C-9 9 -11 2 -13 0Z" />
        <path className="fruit-shine" d="M-6 -4C-4 -6 0 -6.5 3 -5.5" />
      </g>
    )
  return (
    <g className="fruit" transform="rotate(-20)">
      <rect className="fruit-body fruit-cucumber" x="-17" y="-6" width="34" height="12" rx="6" />
      <path className="fruit-shine" d="M-10 -2h2M-3 1h2M4 -2h2M10 1h2" />
    </g>
  )
}
