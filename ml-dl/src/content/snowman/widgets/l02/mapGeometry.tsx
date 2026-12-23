// Where things sit on the lesson 02 map, in the units of its drawing.
import { along, type Pair, type Values } from '../../logic/measure'
import { LEFT, SIZE, TOP } from '../geometry'

export const BOX = { y: 32, w: 430, h: 432 }

export const spot = (pair: Pair, v: Values): [number, number] => [LEFT + along(pair[0], v[pair[0]]) * SIZE, TOP + SIZE - along(pair[1], v[pair[1]]) * SIZE]

/** A place on the map as fractions across and up, each 0 to 1. */
export type Place = [number, number]
export const placeXY = ([u, v]: Place): [number, number] => [LEFT + u * SIZE, TOP + SIZE - v * SIZE]
/** The same place as percentages of the whole drawing, for HTML laid over it. */
export const placeStyle = (p: Place) => {
  const [x, y] = placeXY(p)
  return { left: `${(x / BOX.w) * 100}%`, top: `${((y - BOX.y) / BOX.h) * 100}%` }
}

export function placeAt(rect: { left: number; top: number; width: number }, clientX: number, clientY: number): Place {
  const k = BOX.w / (rect.width || BOX.w)
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  return [clamp(((clientX - rect.left) * k - LEFT) / SIZE), clamp((TOP + SIZE - BOX.y - (clientY - rect.top) * k) / SIZE)]
}
