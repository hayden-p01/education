import type { Fruit } from '../../logic/fruit'
import { FruitIcon } from '../FruitIcon'

/** A drawn fruit on its own, bigger when it is longer. Decorative: the caller names it in text. */
export function FruitPic({ fruit }: { fruit: Fruit }) {
  const scale = 0.55 + (fruit.length - 6) * 0.074
  return (
    <svg className="l01-pic" viewBox="-24 -18 48 36" aria-hidden="true">
      <g transform={`scale(${scale.toFixed(2)})`}>
        <FruitIcon kind={fruit.kind} yellow={fruit.yellow} />
      </g>
    </svg>
  )
}
