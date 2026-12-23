import { FRUIT } from '../../logic/fruit'
import { mistakes, wrongness, type Dials } from '../../logic/train'

/** The wrongness bar and, beside it, the plain count of wrong fruit. */
export function Meter({ dials }: { dials: Dials }) {
  const w = wrongness(dials)
  return (
    <div className="l04-meter">
      <p className="l04-numbers">
        <span>
          Wrongness <b data-testid="wrongness">{w.toFixed(2)}</b>
        </span>
        <span>
          <b data-testid="mistakes">{mistakes(dials)}</b> of {FRUIT.length} fruit wrong
        </span>
      </p>
      <div className="l04-bar" aria-hidden="true">
        <span style={{ width: `${Math.min(1, w / 2) * 100}%` }} />
      </div>
    </div>
  )
}
