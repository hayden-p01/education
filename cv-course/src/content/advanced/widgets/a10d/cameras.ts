/** Top-down camera ring around an object at the origin. Angles are azimuths in degrees. */
export const wrap = (a: number): number => ((((a + 180) % 360) + 360) % 360) - 180

export type CameraRelation = {
  nearest: number
  /** signed relative yaw from the nearest input to the target, degrees */
  relYaw: number
  /** angular distance to the nearest input, degrees */
  delta: number
  /** baseline between target and nearest input in units of the orbit radius: 2 sin(delta / 2) */
  baseline: number
  /** rule-of-thumb share of the target view the model must invent: min(1, delta / 90) */
  invent: number
}

export const inputAzimuths = (spread: number): number[] => [-spread, 0, spread]

export function relation(target: number, spread: number): CameraRelation {
  const ins = inputAzimuths(spread)
  let best = 0
  let bd = Infinity
  ins.forEach((a, i) => {
    const d = Math.abs(wrap(target - a))
    if (d < bd) {
      bd = d
      best = i
    }
  })
  const delta = bd
  return {
    nearest: best,
    relYaw: wrap(target - ins[best]),
    delta,
    baseline: 2 * Math.sin((delta * Math.PI) / 360),
    invent: Math.min(1, delta / 90),
  }
}
